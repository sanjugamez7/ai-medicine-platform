const mongoose = require("mongoose");

const prescriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  file: {
    type: String,
    required: true
  },
  fileUrl: {
    type: String
  },
  filePublicId: {
    type: String
  },
  notes: {
    type: String
  },
  status: {
    type: String,
    enum: [
      "uploaded",
      "ai_processing",
      "ai_verified",
      "manual_review",
      "sent_to_pharmacies",
      "pharmacy_responded",
      "completed"
    ],
    default: "uploaded"
  },
  detectedMedicines: [
    {
      type: String
    }
  ],
  medicines: [
    {
      name: String,
      dosage: String,
      frequency: String,
      quantity: Number
    }
  ],
  confidenceScores: [
    {
      medicine: String,
      confidence: Number
    }
  ],
  aiAnalysis: {
    ocrText: {
      type: String
    },
    isPrescription: {
      type: Boolean,
      default: true
    },
    documentType: {
      type: String,
      default: "prescription"
    },
    rejectionReason: {
      type: String,
      default: ""
    },
    processingMs: {
      type: Number,
      default: 0
    },
    prefilter: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    matchedMedicines: [
      {
        name: String,
        score: Number
      }
    ],
    pharmacyMatches: [
      {
        medicine: String,
        confidence: Number,
        pharmacies: [
          {
            pharmacy: String,
            city: String,
            stock: String
          }
        ]
      }
    ]
  },
  aiProcessedAt: {
    type: Date
  },
  sentToPharmacies: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  ],
  fakeReports: [
    {
      pharmacyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      reason: {
        type: String,
        default: ""
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Prescription", prescriptionSchema);
