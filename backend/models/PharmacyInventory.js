const mongoose = require("mongoose");

const inventoryMedicineSchema = new mongoose.Schema(
  {
    medicineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicineCatalog"
    },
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
      default: 0
    },
    price: {
      type: Number,
      default: 0
    }
  },
  { _id: false }
);

const pharmacyInventorySchema = new mongoose.Schema({
  pharmacyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },
  medicines: [inventoryMedicineSchema],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("PharmacyInventory", pharmacyInventorySchema);
