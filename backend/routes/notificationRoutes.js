const express = require("express");
const mongoose = require("mongoose");
const Notification = require("../models/Notification");
const { authenticate } = require("../middleware/authMiddleware");
const { notifyUser } = require("../utils/notificationService");

const router = express.Router();

const resolveAuthUserId = (req) => {
  return req?.user?.id || req?.user?.userId || req?.user?._id || null;
};

router.get("/", authenticate, async (req, res) => {
  try {
    const userId = resolveAuthUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const notifications = await Notification.find({ userId }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch notifications" });
  }
});

router.patch("/read-all", authenticate, async (req, res) => {
  try {
    const userId = resolveAuthUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const result = await Notification.updateMany(
      { userId, read: { $ne: true } },
      { $set: { read: true } }
    );

    res.json({
      success: true,
      modifiedCount: Number(result?.modifiedCount || result?.nModified || 0)
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to mark notifications as read" });
  }
});

router.patch("/:id/read", authenticate, async (req, res) => {
  try {
    const userId = resolveAuthUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid notification id" });
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: id, userId },
      { $set: { read: true } },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.json({ success: true, notification });
  } catch (error) {
    res.status(500).json({ message: "Failed to update notification" });
  }
});

router.delete("/:id/cancel-offer", authenticate, async (req, res) => {
  try {
    const userId = resolveAuthUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid notification id" });
    }

    const notification = await Notification.findOne({ _id: id, userId });
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    const isOfferNotification =
      String(notification.type || "") === "pharmacy_offer" ||
      String(notification.actionPath || "").startsWith("/prescription/");
    if (!isOfferNotification) {
      return res.status(400).json({ message: "Only pharmacy offer notifications can be canceled" });
    }

    const pharmacyId = notification?.meta?.pharmacyId || null;
    const prescriptionId = notification?.meta?.prescriptionId || null;

    await Notification.deleteOne({ _id: notification._id, userId });

    if (pharmacyId && mongoose.Types.ObjectId.isValid(String(pharmacyId))) {
      await notifyUser(
        req,
        pharmacyId,
        "A patient canceled the pharmacy offer for this prescription.",
        {
          type: "offer_canceled_by_patient",
          meta: {
            prescriptionId: prescriptionId ? String(prescriptionId) : "",
            patientId: String(userId)
          }
        }
      );
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: "Failed to cancel notification" });
  }
});

module.exports = router;
