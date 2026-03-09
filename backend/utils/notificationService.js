const Notification = require("../models/Notification");

async function notifyUserWithIo(io, userId, message, options = {}) {
  if (!userId || !message) {
    return null;
  }

  const notification = await Notification.create({
    userId,
    message,
    type: options.type || "info",
    actionLabel: options.actionLabel || "",
    actionPath: options.actionPath || "",
    meta: options.meta || null
  });

  if (io) {
    io.to(`user:${String(userId)}`).emit("notification", {
      id: String(notification._id),
      userId: String(userId),
      message: notification.message,
      type: notification.type,
      actionLabel: notification.actionLabel,
      actionPath: notification.actionPath,
      meta: notification.meta,
      read: notification.read,
      createdAt: notification.createdAt
    });
  }

  return notification;
}

async function notifyUser(req, userId, message, options = {}) {
  const io = req.app.get("io");
  return notifyUserWithIo(io, userId, message, options);
}

module.exports = {
  notifyUser,
  notifyUserWithIo
};
