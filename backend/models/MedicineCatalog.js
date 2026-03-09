const mongoose = require("mongoose");

const medicineCatalogSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  dosage: {
    type: String,
    default: ""
  },
  type: {
    type: String,
    default: ""
  },
  manufacturer: {
    type: String,
    default: ""
  }
});

medicineCatalogSchema.index({ name: 1, dosage: 1 }, { unique: true });

module.exports = mongoose.model("MedicineCatalog", medicineCatalogSchema);
