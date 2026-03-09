from __future__ import annotations

import copy
import hashlib
import json
import re
import threading
import tempfile
import time
from pathlib import Path
from typing import Any

from fastapi import FastAPI, File, HTTPException, UploadFile
from PIL import Image, ImageEnhance, ImageOps
from rapidfuzz import fuzz, process

try:
    import easyocr
except ImportError as exc:  # pragma: no cover
    raise RuntimeError(
        "easyocr is not installed. Run: pip install fastapi uvicorn easyocr pillow python-multipart rapidfuzz"
    ) from exc

APP_DIR = Path(__file__).resolve().parent
DB_PATH = APP_DIR / "medicine_database.json"
SUPPORTED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff", ".webp"}
MIN_TOKEN_LENGTH = 4
MIN_ALPHA_CHARACTERS = 4
FAST_SCAN_MAX_WIDTH = 960
FULL_OCR_MIN_WIDTH = 1100
FAST_PASS_MIN_SCORE = 93
ANALYSIS_CACHE_TTL_SECONDS = 15 * 60
ANALYSIS_CACHE_MAX_ITEMS = 256
STRONG_NON_PRESCRIPTION_KEYWORDS = {
    "notice",
    "invoice",
    "certificate",
    "admission",
    "semester",
    "principal",
    "mahavidyalaya",
    "college",
    "school",
    "university",
}
NON_PRESCRIPTION_KEYWORDS = STRONG_NON_PRESCRIPTION_KEYWORDS | {
    "bill",
    "receipt",
    "marksheet",
    "application",
    "circular",
    "memo",
    "hallticket",
    "idcard",
}
PRESCRIPTION_SIGNAL_KEYWORDS = {
    "rx",
    "tab",
    "tablet",
    "capsule",
    "caps",
    "syrup",
    "drops",
    "od",
    "bd",
    "tid",
    "qid",
    "mg",
    "ml",
    "mcg",
    "diagnosis",
    "patient",
    "doctor",
}

app = FastAPI(title="AI Prescription Analyzer Service", version="1.0.0")
ocr_reader = easyocr.Reader(["en"], gpu=False)
analysis_cache: dict[str, dict[str, Any]] = {}
analysis_cache_lock = threading.Lock()


def load_database() -> dict[str, Any]:
    if not DB_PATH.exists():
        raise FileNotFoundError(f"Medicine database not found at: {DB_PATH}")

    with DB_PATH.open("r", encoding="utf-8") as file:
        return json.load(file)


def is_medicine_candidate_token(token: str) -> bool:
    value = token.strip()
    if len(value) < MIN_TOKEN_LENGTH:
        return False

    alpha_chars = sum(1 for char in value if char.isalpha())
    if alpha_chars < MIN_ALPHA_CHARACTERS:
        return False

    return True


def normalize_tokens(text: str) -> list[str]:
    # Keep medicine-like words and drop OCR fragments such as short tokens (for example "ace").
    cleaned = re.sub(r"[^a-zA-Z0-9\s\-+/]", " ", text.lower())
    return [token.strip() for token in cleaned.split() if is_medicine_candidate_token(token)]


def extract_medicine_candidates(ocr_text: str) -> list[str]:
    tokens = normalize_tokens(ocr_text)
    unique_tokens = list(dict.fromkeys(tokens))
    return unique_tokens


def compute_sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _cleanup_cache_locked(now_ts: float) -> None:
    stale_keys = [
        key
        for key, value in analysis_cache.items()
        if now_ts - float(value.get("stored_at", 0)) > ANALYSIS_CACHE_TTL_SECONDS
    ]
    for key in stale_keys:
        analysis_cache.pop(key, None)

    if len(analysis_cache) <= ANALYSIS_CACHE_MAX_ITEMS:
        return

    sorted_items = sorted(
        analysis_cache.items(),
        key=lambda item: float(item[1].get("stored_at", 0)),
    )
    to_remove = len(analysis_cache) - ANALYSIS_CACHE_MAX_ITEMS
    for key, _ in sorted_items[:to_remove]:
        analysis_cache.pop(key, None)


def get_cached_analysis(file_hash: str) -> dict[str, Any] | None:
    now_ts = time.time()
    with analysis_cache_lock:
        _cleanup_cache_locked(now_ts)
        cached = analysis_cache.get(file_hash)
        if not cached:
            return None
        if now_ts - float(cached.get("stored_at", 0)) > ANALYSIS_CACHE_TTL_SECONDS:
            analysis_cache.pop(file_hash, None)
            return None
        return copy.deepcopy(cached.get("response", {}))


def put_cached_analysis(file_hash: str, response: dict[str, Any]) -> None:
    now_ts = time.time()
    with analysis_cache_lock:
        analysis_cache[file_hash] = {
            "stored_at": now_ts,
            "response": copy.deepcopy(response),
        }
        _cleanup_cache_locked(now_ts)


def preprocess_image_for_fast_scan(input_path: Path, output_path: Path) -> None:
    with Image.open(input_path) as image:
        grayscale = image.convert("L")
        normalized = ImageOps.autocontrast(grayscale)
        width, height = normalized.size
        if width > FAST_SCAN_MAX_WIDTH:
            scale = FAST_SCAN_MAX_WIDTH / max(width, 1)
            normalized = normalized.resize(
                (int(width * scale), int(height * scale)),
                Image.Resampling.LANCZOS,
            )
        normalized.save(output_path, format="PNG")


def analyze_document_likelihood(ocr_lines: list[str]) -> dict[str, Any]:
    cleaned_lines = [line.strip() for line in ocr_lines if str(line).strip()]
    combined = " ".join(cleaned_lines).lower()
    if not combined:
        return {
            "is_prescription": False,
            "reason": "No readable text detected.",
            "non_prescription_hits": [],
            "prescription_hits": [],
            "avg_words_per_line": 0.0,
            "long_line_count": 0,
        }

    non_hits = sorted({keyword for keyword in NON_PRESCRIPTION_KEYWORDS if keyword in combined})
    rx_hits = sorted({keyword for keyword in PRESCRIPTION_SIGNAL_KEYWORDS if keyword in combined})
    word_counts = [len(re.findall(r"[a-zA-Z0-9]+", line)) for line in cleaned_lines]
    avg_words = (sum(word_counts) / len(word_counts)) if word_counts else 0.0
    long_line_count = sum(1 for count in word_counts if count >= 10)
    strong_non_hits = [keyword for keyword in non_hits if keyword in STRONG_NON_PRESCRIPTION_KEYWORDS]

    looks_like_notice = "notice" in non_hits and long_line_count >= 2
    likely_non_prescription = (
        (len(strong_non_hits) >= 2 and len(rx_hits) == 0)
        or looks_like_notice
        or (len(non_hits) >= 3 and len(rx_hits) <= 1 and avg_words >= 7.5)
    )

    if likely_non_prescription:
        if looks_like_notice:
            reason = "Detected notice-style content without prescription signals."
        elif len(strong_non_hits) >= 2 and len(rx_hits) == 0:
            reason = "Detected strong non-prescription keywords and no prescription signals."
        else:
            reason = "Document text pattern is paragraph-style and not prescription-like."
    else:
        reason = "Document passed fast prescription gate."

    return {
        "is_prescription": not likely_non_prescription,
        "reason": reason,
        "non_prescription_hits": non_hits,
        "prescription_hits": rx_hits,
        "avg_words_per_line": round(avg_words, 2),
        "long_line_count": long_line_count,
    }


def run_fast_document_gate(input_path: Path) -> dict[str, Any]:
    with tempfile.NamedTemporaryFile(delete=False, suffix=".png") as temp_file:
        quick_scan_path = Path(temp_file.name)

    try:
        preprocess_image_for_fast_scan(input_path, quick_scan_path)
        quick_lines = ocr_reader.readtext(
            str(quick_scan_path),
            detail=0,
            paragraph=False,
            decoder="greedy",
            beamWidth=1,
        )
        gate = analyze_document_likelihood(quick_lines)
        gate["ocr_text"] = " ".join(quick_lines).strip()
        gate["ocr_lines"] = quick_lines
        return gate
    except Exception:
        return {
            "is_prescription": True,
            "reason": "Fast gate skipped due to OCR preprocessing error.",
            "non_prescription_hits": [],
            "prescription_hits": [],
            "avg_words_per_line": 0.0,
            "long_line_count": 0,
            "ocr_text": "",
            "ocr_lines": [],
        }
    finally:
        quick_scan_path.unlink(missing_ok=True)


def preprocess_image_for_ocr(input_path: Path, output_path: Path) -> None:
    # Keep preprocessing fast while improving legibility for OCR.
    with Image.open(input_path) as image:
        grayscale = image.convert("L")
        normalized = ImageOps.autocontrast(grayscale)
        enhanced = ImageEnhance.Contrast(normalized).enhance(1.25)

        width, height = enhanced.size
        if width < FULL_OCR_MIN_WIDTH:
            scale = FULL_OCR_MIN_WIDTH / max(width, 1)
            new_size = (int(width * scale), int(height * scale))
            enhanced = enhanced.resize(new_size, Image.Resampling.LANCZOS)

        enhanced.save(output_path, format="PNG")


def should_skip_full_ocr(gate_result: dict[str, Any], matched: list[dict[str, Any]]) -> bool:
    if not matched:
        return False
    if len(gate_result.get("prescription_hits", [])) == 0:
        return False
    min_score = min(int(item.get("score", 0)) for item in matched)
    return min_score >= FAST_PASS_MIN_SCORE


def match_medicines(candidates: list[str], medicine_names: list[str], threshold: int = 80) -> list[dict[str, Any]]:
    matches: dict[str, dict[str, Any]] = {}

    for candidate in candidates:
        # `fuzz.ratio` avoids the aggressive substring boosts from WRatio that can
        # produce false positives from short OCR fragments.
        result = process.extractOne(candidate, medicine_names, scorer=fuzz.ratio)
        if not result:
            continue

        matched_name, score, _ = result
        if len(candidate) * 2 < len(matched_name):
            continue
        if score < threshold:
            continue

        if matched_name not in matches or score > matches[matched_name]["score"]:
            matches[matched_name] = {"candidate": candidate, "score": score}

    return [
        {"name": medicine, "matched_from": data["candidate"], "score": int(round(data["score"]))}
        for medicine, data in sorted(matches.items())
    ]


def extract_dosage(text: str) -> str:
    match = re.search(r"\b(\d+(?:\.\d+)?\s?(?:mg|ml|g|mcg))\b", text, flags=re.IGNORECASE)
    return match.group(1).lower() if match else ""


def extract_frequency(text: str) -> str:
    lowered = text.lower()
    patterns = [
        (r"\bonce\s+daily\b|\bod\b", "once daily"),
        (r"\btwice\s+daily\b|\bbd\b|\bbid\b", "twice daily"),
        (r"\bthree\s+times\s+daily\b|\btid\b", "three times daily"),
        (r"\bfour\s+times\s+daily\b|\bqid\b", "four times daily"),
        (r"\bat\s+night\b|\bhs\b", "at night"),
        (r"\bevery\s+(\d+)\s+hours?\b", None),
    ]
    for pattern, normalized in patterns:
        match = re.search(pattern, lowered)
        if match:
            if normalized:
                return normalized
            return f"every {match.group(1)} hours"
    return ""


def extract_quantity(text: str) -> int:
    quantity_patterns = [
        r"\b(?:x|qty|quantity)\s*[:\-]?\s*(\d{1,3})\b",
        r"\b(\d{1,3})\s*(?:tabs?|tablets?|caps?|capsules?|syrup|ml)\b",
    ]
    for pattern in quantity_patterns:
        match = re.search(pattern, text, flags=re.IGNORECASE)
        if match:
            try:
                return int(match.group(1))
            except ValueError:
                continue
    return 0


def extract_structured_medicines(
    ocr_lines: list[str], matched: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    structured: list[dict[str, Any]] = []
    line_lookup = [line.strip() for line in ocr_lines if line.strip()]

    for item in matched:
        medicine_name = item["name"]
        candidate = item["matched_from"].lower()
        target_line = ""

        for line in line_lookup:
            lowered = line.lower()
            if candidate in lowered or medicine_name.lower() in lowered:
                target_line = line
                break

        source_text = target_line or medicine_name
        structured.append(
            {
                "name": medicine_name,
                "dosage": extract_dosage(source_text),
                "frequency": extract_frequency(source_text),
                "quantity": extract_quantity(source_text),
            }
        )

    return structured


def pharmacies_for_medicine(medicine_name: str, medicine_map: dict[str, Any]) -> list[dict[str, Any]]:
    medicine_entry = medicine_map.get(medicine_name, {})
    return medicine_entry.get("available_at", [])


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/analyze-prescription")
async def analyze_prescription(file: UploadFile = File(...)) -> dict[str, Any]:
    started_at = time.perf_counter()
    extension = Path(file.filename or "").suffix.lower()
    if extension not in SUPPORTED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only image prescriptions are supported for OCR in this version (.jpg, .jpeg, .png, .bmp, .tif, .tiff, .webp).",
        )

    database = load_database()
    medicine_map: dict[str, Any] = database.get("medicines", {})
    medicine_names = list(medicine_map.keys())

    if not medicine_names:
        raise HTTPException(status_code=500, detail="Medicine database is empty.")

    file_bytes = await file.read()
    file_hash = compute_sha256(file_bytes)
    cached_response = get_cached_analysis(file_hash)
    if cached_response:
        cached_response["processing_ms"] = int((time.perf_counter() - started_at) * 1000)
        cached_response["cached"] = True
        return cached_response

    suffix = extension or ".png"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
        temp_file.write(file_bytes)
        temp_path = Path(temp_file.name)
    with tempfile.NamedTemporaryFile(delete=False, suffix=".png") as processed_file:
        processed_path = Path(processed_file.name)

    try:
        gate_result = run_fast_document_gate(temp_path)
        if not gate_result["is_prescription"]:
            elapsed_ms = int((time.perf_counter() - started_at) * 1000)
            raw_text = gate_result.get("ocr_text", "")
            response_payload = {
                "raw_text": raw_text,
                "medicines": [],
                "extracted_medicines": [],
                # Backward-compatible fields for existing backend consumers.
                "ocr_text": raw_text,
                "extracted_candidates": [],
                "matched_medicines": [],
                "pharmacy_matches": [],
                "is_prescription": False,
                "document_type": "non_prescription",
                "rejection_reason": gate_result.get("reason", "Not a prescription document."),
                "prefilter": {
                    "non_prescription_hits": gate_result.get("non_prescription_hits", []),
                    "prescription_hits": gate_result.get("prescription_hits", []),
                    "avg_words_per_line": gate_result.get("avg_words_per_line", 0.0),
                    "long_line_count": gate_result.get("long_line_count", 0),
                },
                "processing_ms": elapsed_ms,
                "cached": False,
            }
            put_cached_analysis(file_hash, response_payload)
            return response_payload

        quick_lines = gate_result.get("ocr_lines", [])
        quick_text = gate_result.get("ocr_text", "")
        quick_candidates = extract_medicine_candidates(quick_text)
        quick_matched = match_medicines(quick_candidates, medicine_names)
        use_fast_pass = should_skip_full_ocr(gate_result, quick_matched)

        if use_fast_pass:
            ocr_output = [line for line in quick_lines if str(line).strip()]
            full_text = quick_text
            candidates = quick_candidates
            matched = quick_matched
        else:
            try:
                preprocess_image_for_ocr(temp_path, processed_path)
                ocr_input_path = processed_path
            except Exception:
                ocr_input_path = temp_path

            ocr_output = ocr_reader.readtext(
                str(ocr_input_path),
                detail=0,
                paragraph=False,
                decoder="greedy",
                beamWidth=1,
            )
            full_text = " ".join(ocr_output).strip()
            candidates = extract_medicine_candidates(full_text)
            matched = match_medicines(candidates, medicine_names)
        structured_medicines = extract_structured_medicines(ocr_output, matched)

        pharmacy_matches = []
        medicines = []
        for medicine in matched:
            availability = pharmacies_for_medicine(medicine["name"], medicine_map)
            medicines.append(
                {
                    "detected": medicine["matched_from"],
                    "matched_medicine": medicine["name"],
                    "confidence": medicine["score"],
                }
            )
            pharmacy_matches.append(
                {
                    "medicine": medicine["name"],
                    "confidence": medicine["score"],
                    "pharmacies": availability,
                }
            )

        elapsed_ms = int((time.perf_counter() - started_at) * 1000)
        response_payload = {
            "raw_text": full_text,
            "medicines": medicines,
            "extracted_medicines": structured_medicines,
            # Backward-compatible fields for existing backend consumers.
            "ocr_text": full_text,
            "extracted_candidates": candidates,
            "matched_medicines": matched,
            "pharmacy_matches": pharmacy_matches,
            "is_prescription": True,
            "document_type": "prescription",
            "rejection_reason": "",
            "prefilter": {
                "non_prescription_hits": gate_result.get("non_prescription_hits", []),
                "prescription_hits": gate_result.get("prescription_hits", []),
                "avg_words_per_line": gate_result.get("avg_words_per_line", 0.0),
                "long_line_count": gate_result.get("long_line_count", 0),
            },
            "processing_ms": elapsed_ms,
            "cached": False,
            "fast_pass_used": use_fast_pass,
        }
        put_cached_analysis(file_hash, response_payload)
        return response_payload
    finally:
        temp_path.unlink(missing_ok=True)
        processed_path.unlink(missing_ok=True)
