const mongoose = require("mongoose");

const pharmacyResponseSchema = new mongoose.Schema({
  prescriptionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Prescription",
    required: true
  },
  pharmacyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  availableMedicines: [
    {
      type: String,
      required: true
    }
  ],
  unavailableMedicines: [
    {
      type: String
    }
  ],
  billItems: [
    {
      name: {
        type: String,
        required: true
      },
      dosage: {
        type: String,
        default: ""
      },
      quantity: {
        type: Number,
        default: 1
      },
      unitPrice: {
        type: Number,
        default: 0
      },
      linePrice: {
        type: Number,
        default: 0
      }
    }
  ],
  price: {
    type: Number,
    default: 0
  },
  deliveryTime: {
    type: String,
    default: ""
  },
  notes: {
    type: String,
    default: ""
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

pharmacyResponseSchema.index({ prescriptionId: 1, pharmacyId: 1 }, { unique: true });

module.exports = mongoose.model("PharmacyResponse", pharmacyResponseSchema);
