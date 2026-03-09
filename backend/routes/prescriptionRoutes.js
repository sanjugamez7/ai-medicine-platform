const express = require("express");
const router = express.Router();
const axios = require("axios");
const FormData = require("form-data");
const upload = require("../middleware/upload");
const { authenticate, requireRole } = require("../middleware/authMiddleware");
const { notifyUser } = require("../utils/notificationService");
const { uploadBufferToCloudinary } = require("../utils/cloudinaryUpload");

const Prescription = require("../models/Prescription");
const User = require("../models/User");

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000/analyze-prescription";
const CONFIDENCE_THRESHOLD = Number(process.env.CONFIDENCE_THRESHOLD || 80);
const AI_TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS || 12000);

function inferFrequency(text) {
  const value = String(text || "").toLowerCase();
  if (/\bonce\s+daily\b|\bod\b/.test(value)) return "once daily";
  if (/\btwice\s+daily\b|\bbd\b|\bbid\b/.test(value)) return "twice daily";
  if (/\bthree\s+times\s+daily\b|\btid\b/.test(value)) return "three times daily";
  if (/\bfour\s+times\s+daily\b|\bqid\b/.test(value)) return "four times daily";
  return "";
}

function extractFromRawText(rawText, medicineName) {
  const line = String(rawText || "")
    .split(/\n|\.|,/)
    .find((part) => part.toLowerCase().includes(String(medicineName || "").toLowerCase()));
  const source = line || medicineName || "";
  const dosageMatch = source.match(/\b(\d+(?:\.\d+)?\s?(?:mg|ml|g|mcg))\b/i);
  const quantityMatch = source.match(/\b(\d{1,3})\s*(?:tabs?|tablets?|caps?|capsules?|ml)\b/i);

  return {
    dosage: dosageMatch ? dosageMatch[1].toLowerCase() : "",
    frequency: inferFrequency(source),
    quantity: quantityMatch ? Number(quantityMatch[1]) : 0
  };
}

function buildStructuredMedicines(aiResponse, matchedMedicines) {
  const structured = Array.isArray(aiResponse?.extracted_medicines) ? aiResponse.extracted_medicines : [];
  if (structured.length > 0) {
    return structured.map((item) => ({
      name: item.name || "",
      dosage: item.dosage || "",
      frequency: item.frequency || "",
      quantity: Number(item.quantity || 0)
    }));
  }

  const rawText = aiResponse?.raw_text || "";
  return matchedMedicines.map((item) => {
    const inferred = extractFromRawText(rawText, item.name);
    return {
      name: item.name,
      dosage: inferred.dosage,
      frequency: inferred.frequency,
      quantity: inferred.quantity
    };
  });
}

async function analyzeWithAI(fileBuffer, originalName = "prescription.png", mimeType = "image/png") {
  const formData = new FormData();
  formData.append("file", fileBuffer, {
    filename: originalName,
    contentType: mimeType
  });

  const response = await axios.post(AI_SERVICE_URL, formData, {
    headers: formData.getHeaders(),
    timeout: AI_TIMEOUT_MS
  });

  return response.data;
}

router.post("/upload", authenticate, requireRole("patient"), upload.uploadPrescriptionSingle, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "File is required" });
    }
    const userId = req.user.id;

    let aiResponse = null;
    let aiError = null;
    let cloudUpload = null;

    const [cloudUploadResult, aiResult] = await Promise.allSettled([
      uploadBufferToCloudinary(req.file.buffer, {
        folder: "ai-medicine/prescriptions",
        mimeType: req.file.mimetype,
        fileName: req.file.originalname
      }),
      analyzeWithAI(req.file.buffer, req.file.originalname, req.file.mimetype)
    ]);

    if (cloudUploadResult.status !== "fulfilled") {
      throw cloudUploadResult.reason || new Error("Cloud upload failed");
    }
    cloudUpload = cloudUploadResult.value;

    if (aiResult.status === "fulfilled") {
      aiResponse = aiResult.value;
    } else {
      aiError = aiResult.reason?.response?.data || aiResult.reason?.message || "AI analysis failed";
    }

    const medicines = (aiResponse?.medicines || []).map((item) => ({
      name: item.matched_medicine,
      confidence: Number(item.confidence || 0)
    }));
    const aiAvailable = Boolean(aiResponse);
    const isPrescription = aiAvailable ? aiResponse?.is_prescription !== false : true;
    const structuredMedicines = buildStructuredMedicines(aiResponse, medicines);
    const hasMedicines = medicines.length > 0;
    const highConfidence =
      hasMedicines && medicines.every((item) => Number.isFinite(item.confidence) && item.confidence >= CONFIDENCE_THRESHOLD);

    let status = "ai_processing";
    let sentToPharmacies = [];
    let detectedMedicines = [];
    let confidenceScores = [];

    if (aiAvailable) {
      if (!isPrescription) {
        status = "manual_review";
      } else if (highConfidence) {
        status = "ai_verified";
        detectedMedicines = medicines.map((item) => item.name);
        confidenceScores = medicines.map((item) => ({
          medicine: item.name,
          confidence: item.confidence
        }));
      } else {
        status = "manual_review";
        const activePharmacies = await User.find(
          { role: "pharmacy", status: "active" },
          { _id: 1 }
        );
        sentToPharmacies = activePharmacies.map((pharmacy) => pharmacy._id);
        if (sentToPharmacies.length > 0) {
          status = "sent_to_pharmacies";
        }
      }
    } else {
      status = "manual_review";
      const activePharmacies = await User.find(
        { role: "pharmacy", status: "active" },
        { _id: 1 }
      );
      sentToPharmacies = activePharmacies.map((pharmacy) => pharmacy._id);
      if (sentToPharmacies.length > 0) {
        status = "sent_to_pharmacies";
      }
    }

    const prescription = new Prescription({
      userId,
      file: req.file.originalname,
      fileUrl: cloudUpload?.secure_url || "",
      filePublicId: cloudUpload?.public_id || "",
      notes: req.body.notes,
      status,
      detectedMedicines,
      medicines: structuredMedicines,
      confidenceScores,
      sentToPharmacies,
      aiAnalysis: aiResponse
        ? {
            ocrText: aiResponse.raw_text,
            isPrescription,
            documentType: aiResponse.document_type || "prescription",
            rejectionReason: aiResponse.rejection_reason || "",
            processingMs: Number(aiResponse.processing_ms || 0),
            prefilter: aiResponse.prefilter || null,
            matchedMedicines: medicines.map((item) => ({
              name: item.name,
              score: item.confidence
            })),
            pharmacyMatches: aiResponse.pharmacy_matches || []
          }
        : {
            ocrText: "",
            isPrescription: true,
            documentType: "unknown",
            rejectionReason: String(aiError || "AI analysis unavailable"),
            processingMs: 0,
            prefilter: null,
            matchedMedicines: [],
            pharmacyMatches: []
          },
      aiProcessedAt: aiResponse ? new Date() : undefined
    });

    await prescription.save();
    await notifyUser(req, userId, "Prescription uploaded.", {
      type: "prescription_uploaded",
      meta: {
        prescriptionId: String(prescription._id)
      }
    });

    if (prescription.status === "sent_to_pharmacies" || prescription.status === "manual_review") {
      for (const pharmacyId of prescription.sentToPharmacies || []) {
        await notifyUser(req, pharmacyId, "A new prescription was sent for your pharmacy review.", {
          type: "manual_review_request",
          actionLabel: "View",
          actionPath: "/pharmacy-dashboard",
          meta: {
            prescriptionId: String(prescription._id)
          }
        });
      }
    }

    const io = req.app.get("io");
    const payload = {
      prescriptionId: String(prescription._id),
      status: prescription.status
    };
    io.to(`prescription:${prescription._id}`).emit("prescription-update", payload);
    io.emit("prescription-update", payload);

    res.json({
      message: "Prescription uploaded successfully",
      prescriptionId: prescription._id,
      status: prescription.status,
      confidenceThreshold: CONFIDENCE_THRESHOLD,
      sentToPharmacies: prescription.sentToPharmacies,
      decision: !isPrescription
        ? "non_prescription"
        : highConfidence
          ? "ai_verified"
          : aiResponse
            ? "manual_review"
            : "ai_unavailable",
      ai: aiResponse
        ? {
          rawText: aiResponse.raw_text || "",
          isPrescription,
          documentType: aiResponse.document_type || "prescription",
          rejectionReason: aiResponse.rejection_reason || "",
          processingMs: Number(aiResponse.processing_ms || 0),
          extractedMedicines: structuredMedicines,
            medicines: medicines.map((item) => ({
              matched_medicine: item.name,
              confidence: item.confidence
            })),
            pharmacyMatches: aiResponse.pharmacy_matches || []
          }
        : {
            warning: "AI analysis not available",
            error: aiError
        }
    });
  } catch (error) {
    res.status(500).json({
      message: "Upload failed",
      error: error.message
    });
  }
});

router.get("/manual-review/pending", authenticate, requireRole("pharmacy", "admin"), async (_req, res) => {
  try {
    const prescriptions = await Prescription.find({
      status: { $in: ["manual_review", "sent_to_pharmacies"] }
    }).sort({ createdAt: -1 });

    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch manual review queue" });
  }
});

router.get("/:id", authenticate, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    if (req.user.role === "admin") {
      return res.json(prescription);
    }

    if (req.user.role === "patient") {
      if (String(prescription.userId) !== String(req.user.id)) {
        return res.status(403).json({ message: "Forbidden" });
      }
      return res.json(prescription);
    }

    if (req.user.role === "pharmacy") {
      const assigned = (prescription.sentToPharmacies || []).some((id) => String(id) === String(req.user.id));
      if (!assigned) {
        return res.status(403).json({ message: "Forbidden" });
      }
      return res.json(prescription);
    }

    return res.status(403).json({ message: "Forbidden" });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch prescription" });
  }
});

module.exports = router;
