const express = require("express");
const MedicineCatalog = require("../models/MedicineCatalog");
const { authenticate, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/add", authenticate, requireRole("admin"), async (req, res) => {
  try {
    const medicine = new MedicineCatalog(req.body);
    await medicine.save();
    res.json({ success: true, medicine });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({ message: "Medicine already exists in catalog" });
    }
    res.status(500).json({ message: "Failed to add medicine" });
  }
});

router.get("/search", authenticate, async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();
    if (!q) {
      return res.json([]);
    }

    const medicines = await MedicineCatalog.find({
      name: { $regex: q, $options: "i" }
    }).sort({ name: 1, dosage: 1 });

    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: "Failed to search medicines" });
  }
});

router.get("/", authenticate, async (_req, res) => {
  try {
    const medicines = await MedicineCatalog.find().sort({ name: 1, dosage: 1 });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch medicines" });
  }
});

module.exports = router;
