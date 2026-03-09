const express = require("express");
const { authenticate, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();
const {
  matchPharmacies,
  upsertInventory,
  getManualPrescriptions,
  respondManualPrescription,
  reportFakePrescription,
  getPrescriptionOffers,
  getPharmacyOrders,
  addMedicine,
  getMedicines,
  updateMedicine,
  deleteMedicine,
  calculatePrice
} = require("../controllers/pharmacyController");

router.get("/match/:prescriptionId", authenticate, matchPharmacies);
router.post("/inventory", authenticate, requireRole("pharmacy", "admin"), upsertInventory);
router.get("/manual-prescriptions", authenticate, requireRole("pharmacy", "admin"), getManualPrescriptions);
router.post("/respond", authenticate, requireRole("pharmacy", "admin"), respondManualPrescription);
router.post("/report-fake", authenticate, requireRole("pharmacy", "admin"), reportFakePrescription);
router.get("/offers/:prescriptionId", authenticate, getPrescriptionOffers);
router.get("/orders", authenticate, requireRole("pharmacy", "admin"), getPharmacyOrders);
router.post("/medicine", authenticate, requireRole("pharmacy", "admin"), addMedicine);
router.get("/medicines", authenticate, requireRole("pharmacy", "admin"), getMedicines);
router.patch("/medicine/:id", authenticate, requireRole("pharmacy", "admin"), updateMedicine);
router.delete("/medicine/:id", authenticate, requireRole("pharmacy", "admin"), deleteMedicine);
router.post("/calculate-price", authenticate, requireRole("pharmacy", "admin"), calculatePrice);

module.exports = router;
