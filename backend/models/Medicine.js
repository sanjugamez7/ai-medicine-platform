const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema({
  pharmacyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  name: {
    type: String,
    required: true
  },
  dosage: {
    type: String,
    default: ""
  },
  price: {
    type: Number,
    default: 0
  },
  stock: {
    type: Number,
    default: 0
  }
});

medicineSchema.index({ pharmacyId: 1, name: 1, dosage: 1 }, { unique: true });

module.exports = mongoose.model("Medicine", medicineSchema);
