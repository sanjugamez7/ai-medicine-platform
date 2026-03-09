const User = require("../models/User");
const Prescription = require("../models/Prescription");
const Order = require("../models/Order");
const { notifyUser } = require("../utils/notificationService");

exports.getPharmacies = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { role: "pharmacy" };

    if (status) {
      query.status = status;
    }

    const pharmacies = await User.find(query);
    res.json(pharmacies);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getPendingPharmacies = async (req, res) => {
  try {
    const pharmacies = await User.find({
      role: "pharmacy",
      status: "pending"
    });

    res.json(pharmacies);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.approvePharmacy = async (req, res) => {
  try {
    const { id } = req.params;

    const pharmacy = await User.findByIdAndUpdate(
      id,
      { status: "active" },
      { new: true }
    );

    res.json({ message: "Pharmacy approved", pharmacy });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.rejectPharmacy = async (req, res) => {
  try {
    const { id } = req.params;

    const pharmacy = await User.findByIdAndUpdate(
      id,
      { status: "rejected" },
      { new: true }
    );

    res.json({ message: "Pharmacy rejected", pharmacy });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getStats = async (_req, res) => {
  try {
    const [
      prescriptions,
      aiVerifiedPrescriptions,
      manualReviewPrescriptions,
      activePharmacies,
      orders,
      completedOrders
    ] = await Promise.all([
      Prescription.countDocuments(),
      Prescription.countDocuments({ status: "ai_verified" }),
      Prescription.countDocuments({ status: { $in: ["manual_review", "sent_to_pharmacies"] } }),
      User.countDocuments({ role: "pharmacy", status: "active" }),
      Order.countDocuments(),
      Order.countDocuments({ status: "delivered" })
    ]);

    res.json({
      prescriptions,
      aiVerifiedPrescriptions,
      manualReviewPrescriptions,
      activePharmacies,
      orders,
      completedOrders
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getPrescriptions = async (_req, res) => {
  try {
    const prescriptions = await Prescription.find()
      .sort({ createdAt: -1 })
      .populate("userId", "name email");
    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getOrders = async (_req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("userId", "name email")
      .populate("pharmacyId", "name email")
      .populate("prescriptionId", "status file");
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.reviewPrescription = async (req, res) => {
  try {
    const { prescriptionId, medicines, action } = req.body;
    const prescription = await Prescription.findById(prescriptionId);
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    if (Array.isArray(medicines) && medicines.length > 0) {
      prescription.medicines = medicines.map((item) => ({
        name: item.name || "",
        dosage: item.dosage || "",
        frequency: item.frequency || "",
        quantity: Number(item.quantity || 0)
      }));
      prescription.detectedMedicines = prescription.medicines.map((item) => item.name).filter(Boolean);
    }

    if (action === "approve") {
      prescription.status = "ai_verified";
      prescription.sentToPharmacies = [];
      await notifyUser(req, prescription.userId, "Your prescription was approved by admin.");
    } else if (action === "send_to_pharmacies") {
      const activePharmacies = await User.find(
        { role: "pharmacy", status: "active" },
        { _id: 1 }
      );
      prescription.sentToPharmacies = activePharmacies.map((pharmacy) => pharmacy._id);
      prescription.status = prescription.sentToPharmacies.length > 0 ? "sent_to_pharmacies" : "manual_review";
      await notifyUser(req, prescription.userId, "Your prescription was sent to pharmacies by admin.");
      for (const pharmacyId of prescription.sentToPharmacies || []) {
        await notifyUser(req, pharmacyId, "A new prescription is available for manual review.");
      }
    }

    await prescription.save();
    const io = req.app.get("io");
    if (io) {
      const payload = {
        prescriptionId: String(prescription._id),
        status: prescription.status
      };
      io.to(`prescription:${prescription._id}`).emit("prescription-update", payload);
      io.emit("prescription-update", payload);
    }

    res.json({ message: "Prescription reviewed", prescription });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.updatePharmacyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!["pending", "active", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const pharmacy = await User.findByIdAndUpdate(id, { status }, { new: true });
    if (!pharmacy) {
      return res.status(404).json({ message: "Pharmacy not found" });
    }

    res.json({ message: "Pharmacy status updated", pharmacy });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
