const express = require("express");
const router = express.Router();
const { authenticate, requireRole } = require("../middleware/authMiddleware");

const {
  getStats,
  getPrescriptions,
  getOrders,
  getPharmacies,
  getPendingPharmacies,
  approvePharmacy,
  rejectPharmacy,
  reviewPrescription,
  updatePharmacyStatus
} = require("../controllers/adminController");

router.use(authenticate, requireRole("admin"));

router.get("/stats", getStats);
router.get("/prescriptions", getPrescriptions);
router.get("/orders", getOrders);
router.get("/pharmacies", getPharmacies);
router.get("/pending-pharmacies", getPendingPharmacies);
router.put("/approve/:id", approvePharmacy);
router.put("/reject/:id", rejectPharmacy);
router.patch("/pharmacy-status/:id", updatePharmacyStatus);
router.post("/review-prescription", reviewPrescription);

module.exports = router;
