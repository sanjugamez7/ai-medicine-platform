# AI Prescription Analyzer Service

## Setup

```bash
cd D:\Project\ai-medicine-platform\ai_service
C:\Users\sanja\AppData\Local\Programs\Python\Python312\python.exe -m pip install -r requirements.txt
```

## Run

```bash
set PYTHONIOENCODING=utf-8 && C:\Users\sanja\AppData\Local\Programs\Python\Python312\python.exe -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API

- `GET /health`
- `POST /analyze-prescription` with multipart form field `file` (image formats only in current version)

## Flow Implemented

1. Receive prescription image upload
2. OCR text extraction with EasyOCR
3. Candidate medicine token extraction
4. Fuzzy match with local medicine database (RapidFuzz)
5. Return matched medicines and available pharmacies
