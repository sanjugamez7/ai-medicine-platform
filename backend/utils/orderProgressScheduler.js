const mongoose = require("mongoose");
const Order = require("../models/Order");

const OUT_FOR_DELIVERY_TO_DELIVERED_MS = 60 * 1000;

function toObjectId(value) {
  if (!value) {
    return null;
  }
  if (value instanceof mongoose.Types.ObjectId) {
    return value;
  }
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return null;
  }
  return new mongoose.Types.ObjectId(value);
}

function getOutForDeliveryTimestamp(order) {
  if (!order?.outForDeliveryAt) {
    return null;
  }
  const timestamp = new Date(order.outForDeliveryAt).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

async function processAutoProgress(io, options = {}) {
  const query = { status: "out_for_delivery" };
  if (Array.isArray(options.orderIds) && options.orderIds.length > 0) {
    const orderIds = options.orderIds.map(toObjectId).filter(Boolean);
    if (orderIds.length === 0) {
      return 0;
    }
    query._id = { $in: orderIds };
  }

  const orders = await Order.find(query);

  const now = Date.now();
  let updatedCount = 0;
  for (const order of orders) {
    const outForDeliveryTimestamp = getOutForDeliveryTimestamp(order);
    if (!outForDeliveryTimestamp) {
      order.outForDeliveryAt = new Date(now);
      await order.save();
      continue;
    }

    const elapsed = Math.max(0, now - outForDeliveryTimestamp);
    if (elapsed < OUT_FOR_DELIVERY_TO_DELIVERED_MS) {
      continue;
    }

    order.status = "delivered";
    order.autoProgress = false;
    order.autoProgressStartedAt = null;
    order.outForDeliveryAt = null;
    await order.save();
    updatedCount += 1;

    const payload = {
      orderId: String(order._id),
      status: order.status
    };
    if (io) {
      io.to(`order:${order._id}`).emit("order-update", payload);
      io.emit("order-update", payload);
    }
  }

  return updatedCount;
}

function startOrderProgressScheduler(io) {
  processAutoProgress(io).catch((error) => {
    console.error("Initial order auto-progress failed:", error.message);
  });

  return setInterval(() => {
    processAutoProgress(io).catch((error) => {
      console.error("Order auto-progress failed:", error.message);
    });
  }, 5000);
}

module.exports = {
  startOrderProgressScheduler,
  processAutoProgress
};
