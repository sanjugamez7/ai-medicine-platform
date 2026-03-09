import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { socket } from "../lib/socket";

function isNoisyOrderUpdate(item) {
  const message = String(item?.message || "");
  const lower = message.toLowerCase();
  return (
    (message.startsWith("Order ") && message.includes(" update:")) ||
    lower.startsWith("your order status is now:")
  );
}

function isAllowedPatientNotification(item) {
  const type = String(item?.type || "");
  const allowedTypes = new Set([
    "prescription_uploaded",
    "pharmacy_offer",
    "waiting_confirmation",
    "order_confirmed",
    "out_for_delivery",
    "prescription_flagged_fake",
  ]);
  if (allowedTypes.has(type)) return true;
  const message = String(item?.message || "")
    .replace(/\bsuccessfully\./gi, ".")
    .replace(/\bsuccessfully\b/gi, "")
    .toLowerCase();
  return (
    message.includes("prescription uploaded") ||
    message.includes("a pharmacy has sent an offer for your prescription") ||
    message.includes("waiting for confirmation from pharmacy") ||
    message.includes("has been confirmed by pharmacy") ||
    message.includes("out for delivery") ||
    message.includes("flagged your prescription for admin verification")
  );
}

const bellStyles = `
  .nb-btn {
    position: relative;
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.08);
    color: rgba(255,255,255,0.65);
    border-radius: 9px;
    padding: 7px 16px;
    font-size: 13px; font-weight: 600;
    cursor: pointer;
    font-family: 'Outfit', sans-serif;
    transition: all 0.2s;
    display: flex; align-items: center; gap: 8px;
  }
  .nb-btn:hover {
    background: rgba(255,255,255,0.13);
    color: #fff;
  }
  .nb-btn.has-unread {
    background: linear-gradient(135deg, #00C9A7, #009f88);
    border-color: transparent;
    color: #fff;
    box-shadow: 0 3px 12px rgba(0,201,167,0.35);
  }
  .nb-btn.has-unread:hover {
    box-shadow: 0 5px 18px rgba(0,201,167,0.45);
    transform: translateY(-1px);
  }
  .nb-dot {
    width: 19px; height: 19px;
    background: #fff;
    color: #0A1628;
    border-radius: 999px;
    font-size: 10px; font-weight: 800;
    display: flex; align-items: center; justify-content: center;
    line-height: 1;
    box-shadow: 0 1px 4px rgba(0,0,0,0.15);
  }
`;

function NotificationBell() {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = async () => {
    const token = localStorage.getItem("token");
    const role = String(localStorage.getItem("role") || "").toLowerCase();
    const isPatient = role === "patient";
    if (!token) { setUnreadCount(0); return; }
    try {
      const res = await axios.get("http://localhost:5000/api/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const notifications = (res.data || []).filter((item) => {
        if (isNoisyOrderUpdate(item)) return false;
        if (isPatient) return isAllowedPatientNotification(item);
        return true;
      });
      setUnreadCount(notifications.filter((item) => item?.read !== true).length);
    } catch {
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    if (!document.getElementById("nb-css")) {
      const el = document.createElement("style");
      el.id = "nb-css";
      el.textContent = bellStyles;
      document.head.appendChild(el);
    }

    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    if (!userId || !token) { setUnreadCount(0); return; }

    socket.emit("join-user", userId);
    fetchUnreadCount();

    const onFocus = () => fetchUnreadCount();
    window.addEventListener("focus", onFocus);

    const onNotification = (payload) => {
      if (String(payload?.userId) === String(userId)) fetchUnreadCount();
    };
    socket.on("notification", onNotification);
    return () => {
      window.removeEventListener("focus", onFocus);
      socket.off("notification", onNotification);
    };
  }, []);

  return (
    <button
      className={`nb-btn${unreadCount > 0 ? " has-unread" : ""}`}
      onClick={() => navigate("/notifications")}
    >
      🔔
      {unreadCount > 0 ? (
        <span className="nb-dot">{unreadCount > 9 ? "9+" : unreadCount}</span>
      ) : (
        <span>Notifications</span>
      )}
    </button>
  );
}

export default NotificationBell;
