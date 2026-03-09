const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();
const Order = require("../models/Order");
const Prescription = require("../models/Prescription");
const Notification = require("../models/Notification");
const { authenticate, requireRole } = require("../middleware/authMiddleware");
const { notifyUser } = require("../utils/notificationService");
const { processAutoProgress } = require("../utils/orderProgressScheduler");
const VALID_ORDER_STATUSES = new Set([
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "delivered",
  "cancelled"
]);

router.post("/create", authenticate, requireRole("patient"), async (req, res) => {
  try {
    const { prescriptionId, pharmacyId, totalPrice } = req.body;
    const userId = req.user.id;

    if (
      !mongoose.Types.ObjectId.isValid(prescriptionId) ||
      !mongoose.Types.ObjectId.isValid(pharmacyId) ||
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      return res.status(400).json({ error: "Invalid prescriptionId, pharmacyId, or userId" });
    }

    const order = new Order({
      prescriptionId,
      pharmacyId,
      totalPrice: Number(totalPrice || 0),
      userId
    });

    const prescription = await Prescription.findById(prescriptionId);
    if (!prescription) {
      return res.status(404).json({ error: "Prescription not found" });
    }
    if (String(prescription.userId) !== String(userId)) {
      return res.status(403).json({ error: "You can only create orders for your prescriptions" });
    }

    await order.save();

    const converted = await Notification.updateMany(
      {
        userId,
        type: "pharmacy_offer",
        "meta.prescriptionId": String(prescriptionId)
      },
      {
        $set: {
          type: "waiting_confirmation",
          message: "Order placed. Waiting for confirmation from pharmacy.",
          actionLabel: "",
          actionPath: "",
          read: false,
          meta: {
            prescriptionId: String(prescriptionId),
            pharmacyId: String(pharmacyId),
            orderId: String(order._id)
          }
        }
      }
    );

    const convertedCount = Number(converted?.modifiedCount || converted?.nModified || 0);
    if (convertedCount === 0) {
      await notifyUser(req, userId, "Order placed. Waiting for confirmation from pharmacy.", {
        type: "waiting_confirmation",
        actionLabel: "",
        actionPath: "",
        meta: {
          prescriptionId: String(prescriptionId),
          pharmacyId: String(pharmacyId),
          orderId: String(order._id)
        }
      });
    }

    await notifyUser(req, pharmacyId, "A new order has been placed for your pharmacy.", {
      type: "new_order",
      actionLabel: "Open Orders",
      actionPath: "/pharmacy-orders",
      meta: {
        orderId: String(order._id)
      }
    });
    const io = req.app.get("io");
    const payload = {
      orderId: String(order._id),
      status: order.status
    };
    io.to(`order:${order._id}`).emit("order-update", payload);
    io.emit("order-update", payload);

    res.json({
      success: true,
      orderId: order._id
    });
  } catch (error) {
    res.status(500).json({ error: "Order creation failed" });
  }
});

router.get("/my", authenticate, requireRole("patient", "admin"), async (req, res) => {
  try {
    const query = req.user.role === "admin" ? {} : { userId: req.user.id };
    let orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .populate("pharmacyId", "name address")
      .populate("prescriptionId", "file status");

    const outForDeliveryIds = orders
      .filter((order) => order.status === "out_for_delivery")
      .map((order) => String(order._id));
    if (outForDeliveryIds.length > 0) {
      try {
        const updatedCount = await processAutoProgress(req.app.get("io"), { orderIds: outForDeliveryIds });
        if (updatedCount > 0) {
          orders = await Order.find(query)
            .sort({ createdAt: -1 })
            .populate("pharmacyId", "name address")
            .populate("prescriptionId", "file status");
        }
      } catch (autoProgressError) {
        console.error("Order auto-progress check failed in /orders/my:", autoProgressError.message);
      }
    }

    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

router.get("/:orderId", authenticate, async (req, res) => {
  try {
    const { orderId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ error: "Invalid orderId" });
    }

    try {
      await processAutoProgress(req.app.get("io"), { orderIds: [orderId] });
    } catch (autoProgressError) {
      console.error("Order auto-progress check failed in /orders/:orderId:", autoProgressError.message);
    }

    const order = await Order.findById(orderId)
      .populate("pharmacyId", "name address")
      .populate("userId", "name")
      .populate("prescriptionId", "file status");

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const isOwner = String(order.userId?._id || order.userId) === String(req.user.id);
    const isPharmacy = String(order.pharmacyId?._id || order.pharmacyId) === String(req.user.id);
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isPharmacy && !isAdmin) {
      return res.status(403).json({ error: "Forbidden" });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch order" });
  }
});

router.post("/update-status", authenticate, requireRole("pharmacy", "admin"), async (req, res) => {
  try {
    const { orderId, status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ success: false, error: "Invalid orderId" });
    }

    if (!VALID_ORDER_STATUSES.has(status)) {
      return res.status(400).json({ success: false, error: "Invalid order status" });
    }

    const existing = await Order.findById(orderId);
    if (!existing) {
      return res.status(404).json({ success: false, error: "Order not found" });
    }

    const isAdmin = req.user.role === "admin";
    const isOrderPharmacy = String(existing.pharmacyId) === String(req.user.id);
    if (!isAdmin && !isOrderPharmacy) {
      return res.status(403).json({ success: false, error: "Forbidden" });
    }

    const update = {
      status,
      autoProgress: false,
      autoProgressStartedAt: null,
      outForDeliveryAt: status === "out_for_delivery" ? new Date() : null
    };

    const order = await Order.findByIdAndUpdate(orderId, update, { new: true });
    if (!order) {
      return res.status(404).json({ success: false, error: "Order not found" });
    }

    if (status === "cancelled") {
      await notifyUser(req, order.userId, "Your order was cancelled.", {
        type: "order_cancelled",
        actionLabel: "View Details",
        actionPath: `/order/${order._id}`,
        meta: {
          orderId: String(order._id)
        }
      });
    } else if (status === "confirmed") {
      await notifyUser(req, order.userId, "Your order has been confirmed by pharmacy.", {
        type: "order_confirmed",
        meta: {
          orderId: String(order._id)
        }
      });
    } else if (status === "out_for_delivery") {
      await notifyUser(req, order.userId, "Your order is out for delivery.", {
        type: "out_for_delivery",
        meta: {
          orderId: String(order._id)
        }
      });
    }
    if (req.user.role === "admin" && status === "cancelled") {
      await notifyUser(req, order.pharmacyId, "Order was cancelled by admin.", {
        type: "order_cancelled",
        actionLabel: "Open Orders",
        actionPath: "/pharmacy-orders",
        meta: {
          orderId: String(order._id)
        }
      });
    }

    const io = req.app.get("io");
    const payload = {
      orderId: String(order._id),
      status: order.status
    };
    io.to(`order:${order._id}`).emit("order-update", payload);
    io.emit("order-update", payload);

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to update order status" });
  }
});

module.exports = router;
