const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ["patient", "pharmacy", "admin"],
    required: true
  },
  address: String,
  licenseNumber: String,
  licenseFile: String,
  status: {
    type: String,
    enum: ["active", "pending", "rejected"],
    default: "active"
  },
  location: {
    lat: Number,
    lng: Number
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("User", userSchema);
