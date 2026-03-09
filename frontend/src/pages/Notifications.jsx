import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { socket } from "../lib/socket";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Outfit:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root { --navy:#0A1628; --teal:#00C9A7; --teal-dim:rgba(0,201,167,0.13); --off-white:#F7F9FC; --slate:#8A95A8; --border:#DDE1EA; }

  .nf-wrap { min-height: 100vh; background: var(--off-white); font-family: 'Outfit', sans-serif; }

  /* Navbar */
  .nf-nav { background: var(--navy); padding: 0 32px; height: 64px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 20px rgba(10,22,40,0.25); }
  .nf-nav-brand { display: flex; align-items: center; gap: 12px; }
  .nf-nav-mark { width: 36px; height: 36px; background: linear-gradient(135deg,#00C9A7,#009f88); border-radius: 10px; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 1px rgba(0,201,167,0.4); }
  .nf-nav-mark svg { width: 19px; height: 19px; }
  .nf-nav-name { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: #fff; }
  .nf-nav-name em { font-style: normal; color: var(--teal); }
  .nf-nav-right { display: flex; align-items: center; gap: 10px; }
  .nf-nav-btn { border-radius: 9px; padding: 8px 16px; font-size: 13px; font-weight: 600; cursor: pointer; font-family: 'Outfit', sans-serif; transition: all 0.2s; border: none; }
  .nf-nav-btn.ghost { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); color: rgba(255,255,255,0.75); }
  .nf-nav-btn.ghost:hover { background: rgba(255,255,255,0.14); color:#fff; }

  /* Main */
  .nf-main { max-width: 760px; margin: 0 auto; padding: 40px 24px; }
  .nf-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 28px; flex-wrap: wrap; gap: 12px; }
  .nf-title { font-family: 'Playfair Display', serif; font-size: 30px; font-weight: 700; color: var(--navy); letter-spacing: -0.5px; margin-bottom: 5px; }
  .nf-sub { color: var(--slate); font-size: 14px; font-weight: 300; }
  .nf-mark-all {
    background: #fff; border: 1.5px solid var(--border); color: var(--slate);
    border-radius: 10px; padding: 9px 18px; font-size: 13px; font-weight: 600;
    cursor: pointer; font-family: 'Outfit', sans-serif; transition: all 0.2s; white-space: nowrap;
  }
  .nf-mark-all:hover { border-color: var(--teal); color: var(--teal); }

  /* Error */
  .nf-error { background:#FFF5F5; border:1px solid #FCC; color:#C53030; border-radius:12px; padding:12px 16px; font-size:14px; margin-bottom:20px; display:flex; align-items:center; gap:8px; }

  /* Notification item */
  .nf-item { border-radius: 16px; margin-bottom: 10px; overflow: hidden; transition: box-shadow 0.2s, transform 0.2s; border-width: 1px; border-style: solid; cursor: pointer; }
  .nf-item.unread { background: #fff; border-color: #BFDBFE; box-shadow: 0 2px 12px rgba(10,22,40,0.07); }
  .nf-item.unread:hover { box-shadow: 0 6px 24px rgba(10,22,40,0.11); transform: translateY(-1px); }
  .nf-item.read { background: #FAFBFC; border-color: var(--border); }
  .nf-item.read:hover { box-shadow: 0 3px 12px rgba(10,22,40,0.06); }

  .nf-item-header { padding: 16px 20px 12px; display: flex; align-items: flex-start; gap: 12px; }
  .nf-item-dot { width: 8px; height: 8px; min-width: 8px; border-radius: 50%; margin-top: 6px; }
  .nf-item-dot.unread { background: #2563EB; }
  .nf-item-dot.read { background: #D1D5DB; }
  .nf-item-content { flex: 1; }
  .nf-item-msg { font-size: 14px; font-weight: 600; color: var(--navy); margin-bottom: 5px; line-height: 1.5; }
  .nf-item.read .nf-item-msg { color: #374151; font-weight: 400; }
  .nf-item-time { font-size: 12px; color: var(--slate); }
  .nf-item-type { font-size: 10px; font-weight: 700; color: var(--slate); text-transform: uppercase; letter-spacing: 0.5px; margin-top: 2px; }

  .nf-item-actions { padding: 10px 20px 16px 40px; display: flex; gap: 8px; flex-wrap: wrap; }

  .nf-btn { border: none; border-radius: 9px; padding: 8px 16px; font-family: 'Outfit', sans-serif; font-size: 12.5px; font-weight: 700; cursor: pointer; transition: all 0.18s; display: inline-flex; align-items: center; gap: 5px; }
  .nf-btn-primary { background: linear-gradient(135deg, var(--navy), #1e3a6e); color: #fff; }
  .nf-btn-primary:hover { box-shadow: 0 4px 14px rgba(10,22,40,0.25); transform: translateY(-1px); }
  .nf-btn-teal { background: var(--teal); color: #fff; box-shadow: 0 2px 8px rgba(0,201,167,0.25); }
  .nf-btn-teal:hover { background: #00b096; }
  .nf-btn-danger { background: #FEE2E2; color: #991B1B; border: 1px solid #FECACA; }
  .nf-btn-danger:hover { background: #FECACA; }
  .nf-btn-ghost { background: #fff; color: var(--slate); border: 1.5px solid var(--border); }
  .nf-btn-ghost:hover { border-color: var(--navy); color: var(--navy); }

  /* Empty */
  .nf-empty { background: #fff; border: 1px solid var(--border); border-radius: 20px; padding: 64px 24px; text-align: center; }
  .nf-empty-icon { font-size: 48px; margin-bottom: 14px; }
  .nf-empty-title { font-family: 'Playfair Display', serif; font-size: 22px; font-weight: 700; color: var(--navy); margin-bottom: 8px; }
  .nf-empty-sub { color: var(--slate); font-size: 14px; font-weight: 300; line-height: 1.6; }

  /* Bill Modal */
  .nf-modal-overlay { position: fixed; inset: 0; background: rgba(9,13,38,0.55); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; backdrop-filter: blur(4px); animation: nfFadeIn 0.2s ease; }
  @keyframes nfFadeIn { from{opacity:0} to{opacity:1} }
  .nf-modal { width: 100%; max-width: 680px; background: #fff; border-radius: 20px; box-shadow: 0 24px 60px rgba(10,22,40,0.25); padding: 0; max-height: 90vh; overflow-y: auto; animation: nfSlideUp 0.25s ease; }
  @keyframes nfSlideUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
  .nf-modal-header { padding: 22px 24px 16px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; background: #fff; z-index: 1; border-radius: 20px 20px 0 0; }
  .nf-modal-title { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: var(--navy); }
  .nf-modal-close { background: none; border: none; font-size: 20px; cursor: pointer; color: var(--slate); line-height: 1; padding: 2px; }
  .nf-modal-close:hover { color: var(--navy); }
  .nf-modal-body { padding: 20px 24px; }
  .nf-modal-footer { padding: 16px 24px; border-top: 1px solid var(--border); display: flex; justify-content: flex-end; gap: 8px; }

  /* Bill Table */
  .nf-table-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 12px; margin-bottom: 12px; }
  .nf-table { width: 100%; border-collapse: collapse; }
  .nf-th { text-align: left; padding: 10px 14px; background: #F8FAFC; font-size: 11px; font-weight: 700; color: var(--slate); text-transform: uppercase; letter-spacing: 0.4px; border-bottom: 1px solid var(--border); }
  .nf-th.right { text-align: right; }
  .nf-td { padding: 10px 14px; border-bottom: 1px solid #F0F2F7; font-size: 13px; color: var(--navy); }
  .nf-td.right { text-align: right; }
  .nf-td.name { font-weight: 600; }
  .nf-table-total { display: flex; justify-content: flex-end; align-items: center; gap: 10px; }
  .nf-total-label { font-size: 13px; font-weight: 700; color: var(--slate); }
  .nf-total-value { font-family: 'Playfair Display', serif; font-size: 24px; font-weight: 700; color: var(--navy); }
  .nf-unavail { background: #FEF2F2; border: 1px solid #FECACA; border-radius: 10px; padding: 12px 14px; margin-top: 12px; }
  .nf-unavail-title { color: #991B1B; font-weight: 700; font-size: 13px; margin-bottom: 6px; }
  .nf-unavail-list { margin: 0; padding-left: 18px; color: #7F1D1D; font-size: 13px; }

  @media (max-width: 600px) { .nf-main { padding: 20px 16px; } .nf-nav { padding: 0 16px; } }
`;

/* ─ helpers (unchanged logic) ─ */
function isNoisyOrderUpdate(item) {
  const msg = String(item?.message || "");
  return (msg.startsWith("Order ") && msg.includes(" update:")) || msg.toLowerCase().startsWith("your order status is now:");
}
function isTrackAction(item) {
  return String(item?.actionLabel || "").toLowerCase().includes("track order") || String(item?.actionPath || "").startsWith("/order/");
}
function resolveAction(item, isPatient) {
  const msg = String(item?.message || "").toLowerCase();
  const reviewed = Boolean(item?.meta?.reviewed);
  if (!isPatient && String(item?.type || "") === "manual_review_request" && !reviewed) return { path: "/pharmacy-dashboard", label: "View" };
  if (!isPatient && msg.includes("pharmacy review") && !reviewed) return { path: "/pharmacy-dashboard", label: "View" };
  const p = String(item?.actionPath || ""), l = String(item?.actionLabel || "").trim();
  return p ? { path: p, label: l || "Open" } : { path: "", label: "" };
}
function formatMsg(raw) {
  return String(raw || "").replace(/\bsuccessfully\./gi, ".").replace(/\bsuccessfully\b/gi, "").replace(/\s{2,}/g, " ").replace(/\s+\./g, ".").trim();
}
function isAllowedPatient(item) {
  const t = String(item?.type || "");
  if (new Set(["prescription_uploaded","pharmacy_offer","waiting_confirmation","order_confirmed","out_for_delivery","prescription_flagged_fake"]).has(t)) return true;
  const m = formatMsg(item?.message).toLowerCase();
  return m.includes("prescription uploaded") || m.includes("a pharmacy has sent an offer") || m.includes("waiting for confirmation") || m.includes("has been confirmed by pharmacy") || m.includes("out for delivery") || m.includes("flagged your prescription for admin verification");
}
function isOfferNotif(item) { return item?.type === "pharmacy_offer" || String(item?.actionPath || "").startsWith("/prescription/"); }
function getUnavailable(offer) {
  const e = Array.isArray(offer?.unavailableMedicines) ? offer.unavailableMedicines.map((i) => String(i || "").trim()).filter(Boolean) : [];
  if (e.length) return [...new Set(e)];
  return [...new Set(String(offer?.notes || "").split(",").map((s) => s.trim()).filter(Boolean))];
}
function typeLabel(type) {
  const m = { prescription_uploaded: "Prescription", pharmacy_offer: "Offer", waiting_confirmation: "Order", order_confirmed: "Order", out_for_delivery: "Delivery", prescription_flagged_fake: "Review" };
  return m[type] || null;
}

const IconPill = () => <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/></svg>;

function Notifications() {
  const navigate = useNavigate();
  const role = String(localStorage.getItem("role") || "").toLowerCase();
  const isPatient = role === "patient";
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");
  const [billModal, setBillModal] = useState({ open: false, loading: false, error: "", offer: null });

  if (!document.getElementById("mf-nf-css")) {
    const el = document.createElement("style"); el.id = "mf-nf-css"; el.textContent = styles; document.head.appendChild(el);
  }

  const visible = useMemo(() =>
    notifications.filter((item) => {
      if (isNoisyOrderUpdate(item)) return false;
      return isPatient ? isAllowedPatient(item) : true;
    }), [notifications, isPatient]);

  const unreadCount = visible.filter((n) => !n.read).length;

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/notifications", { headers: { Authorization: `Bearer ${token}` } });
      setNotifications(res.data || []); setError("");
    } catch { setError("Failed to load notifications."); }
  };

  const markAllRead = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.patch("http://localhost:5000/api/notifications/read-all", {}, { headers: { Authorization: `Bearer ${token}` } });
      setNotifications((p) => p.map((n) => ({ ...n, read: true })));
    } catch {}
  };

  const markRead = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`http://localhost:5000/api/notifications/${id}/read`, {}, { headers: { Authorization: `Bearer ${token}` } });
      setNotifications((p) => p.map((n) => n._id === id ? { ...n, read: true } : n));
      return true;
    } catch { return false; }
  };

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (userId) socket.emit("join-user", userId);
    const init = async () => { await fetchNotifications(); await markAllRead(); };
    init();
    const onNotif = () => init();
    socket.on("notification", onNotif);
    return () => socket.off("notification", onNotif);
  }, []);

  const openDetails = async (item) => {
    const token = localStorage.getItem("token");
    const prescriptionId = item?.meta?.prescriptionId;
    const pharmacyId = item?.meta?.pharmacyId;
    if (!token || !prescriptionId) { setBillModal({ open: true, loading: false, error: "Order details not available.", offer: null }); return; }
    if (!item.read && item?._id) await markRead(item._id);
    setBillModal({ open: true, loading: true, error: "", offer: null });
    try {
      const res = await axios.get(`http://localhost:5000/api/pharmacy/offers/${prescriptionId}`, { headers: { Authorization: `Bearer ${token}` } });
      const offers = Array.isArray(res.data) ? res.data : [];
      const match = offers.find((o) => String(o.pharmacyId) === String(pharmacyId)) || offers[0] || null;
      if (!match) { setBillModal({ open: true, loading: false, error: "No offer details found yet.", offer: null }); return; }
      setBillModal({ open: true, loading: false, error: "", offer: match });
    } catch { setBillModal({ open: true, loading: false, error: "Failed to fetch order details.", offer: null }); }
  };

  const runAction = async (item, actionPath) => {
    if (!actionPath || isTrackAction({ ...item, actionPath })) return;
    if (!item.read && item?._id) await markRead(item._id);
    navigate(actionPath);
  };

  const cancelOffer = async (item) => {
    try {
      const token = localStorage.getItem("token");
      if (!token || !item?._id) return;
      await axios.delete(`http://localhost:5000/api/notifications/${item._id}/cancel-offer`, { headers: { Authorization: `Bearer ${token}` } });
      setNotifications((p) => p.filter((n) => String(n._id) !== String(item._id)));
    } catch { setError("Failed to cancel this offer."); }
  };

  const closeBill = () => setBillModal({ open: false, loading: false, error: "", offer: null });
  const formatDate = (d) => d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";

  return (
    <div className="nf-wrap">
      <nav className="nf-nav">
        <div className="nf-nav-brand">
          <div className="nf-nav-mark"><IconPill /></div>
          <span className="nf-nav-name">Medi<em>Flow</em></span>
        </div>
        <div className="nf-nav-right">
          <button className="nf-nav-btn ghost" onClick={() => navigate(-1)}>← Back</button>
        </div>
      </nav>

      <main className="nf-main">
        <div className="nf-header">
          <div>
            <h1 className="nf-title">Notifications</h1>
            <p className="nf-sub">{unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? "s" : ""}` : "You're all caught up"}</p>
          </div>
          {unreadCount > 0 && <button className="nf-mark-all" onClick={markAllRead}>✓ Mark all as read</button>}
        </div>

        {error && <div className="nf-error">⚠️ {error}</div>}

        {visible.length === 0 ? (
          <div className="nf-empty">
            <div className="nf-empty-icon">🔔</div>
            <p className="nf-empty-title">No notifications yet</p>
            <p className="nf-empty-sub">You'll be notified when your prescription is verified or a pharmacy sends an offer.</p>
          </div>
        ) : (
          visible.map((item) => {
            const action = resolveAction(item, isPatient);
            const hasAction = Boolean(action.path) && !isTrackAction({ ...item, actionPath: action.path, actionLabel: action.label });
            const isOffer = isOfferNotif(item);
            const tl = typeLabel(item.type);

            return (
              <div key={item._id} className={`nf-item ${item.read ? "read" : "unread"}`}
                onClick={() => { if (!item.read && item?._id) markRead(item._id); }}>
                <div className="nf-item-header">
                  <div className={`nf-item-dot ${item.read ? "read" : "unread"}`} />
                  <div className="nf-item-content">
                    <p className="nf-item-msg">{formatMsg(item.message)}</p>
                    <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                      <span className="nf-item-time">{formatDate(item.createdAt)}</span>
                      {tl && <span className="nf-item-type">{tl}</span>}
                    </div>
                  </div>
                </div>

                {(isPatient ? isOffer : (hasAction || isOffer)) && (
                  <div className="nf-item-actions">
                    {isPatient ? (
                      isOffer && (
                        <>
                          <button className="nf-btn nf-btn-primary" onClick={(e) => { e.stopPropagation(); runAction(item, action.path); }}>✅ Confirm</button>
                          <button className="nf-btn nf-btn-teal" onClick={(e) => { e.stopPropagation(); openDetails(item); }}>📋 View Details</button>
                          <button className="nf-btn nf-btn-danger" onClick={(e) => { e.stopPropagation(); cancelOffer(item); }}>✕ Cancel</button>
                        </>
                      )
                    ) : (
                      <>
                        {hasAction && <button className="nf-btn nf-btn-primary" onClick={(e) => { e.stopPropagation(); runAction(item, action.path); }}>{action.label || "Open"}</button>}
                        {isOffer && <button className="nf-btn nf-btn-teal" onClick={(e) => { e.stopPropagation(); openDetails(item); }}>📋 View Details</button>}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </main>

      {/* Bill Modal */}
      {billModal.open && (
        <div className="nf-modal-overlay" onClick={(e) => e.target === e.currentTarget && closeBill()}>
          <div className="nf-modal">
            <div className="nf-modal-header">
              <span className="nf-modal-title">Detailed Bill</span>
              <button className="nf-modal-close" onClick={closeBill}>✕</button>
            </div>
            <div className="nf-modal-body">
              {billModal.loading && (
                <div style={{ textAlign: "center", padding: "32px 0", color: "#8A95A8", fontFamily: "'Outfit', sans-serif" }}>
                  <div style={{ width: 32, height: 32, border: "3px solid #DDE1EA", borderTopColor: "#0A1628", borderRadius: "50%", animation: "nfSpin 0.8s linear infinite", margin: "0 auto 12px" }} />
                  Loading details…
                </div>
              )}
              {billModal.error && <div style={{ background:"#FFF5F5", border:"1px solid #FCC", color:"#C53030", borderRadius:10, padding:"12px 14px", fontSize:14 }}>⚠️ {billModal.error}</div>}
              {!billModal.loading && !billModal.error && billModal.offer && (
                <>
                  {billModal.offer.pharmacyName && (
                    <div style={{ marginBottom: 16 }}>
                      <p style={{ fontFamily:"'Playfair Display', serif", fontSize:18, fontWeight:700, color:"#0A1628", marginBottom:3 }}>{billModal.offer.pharmacyName}</p>
                      {billModal.offer.pharmacyAddress && <p style={{ fontSize:13, color:"#8A95A8" }}>{billModal.offer.pharmacyAddress}</p>}
                    </div>
                  )}
                  <div className="nf-table-wrap">
                    <table className="nf-table">
                      <thead>
                        <tr>
                          <th className="nf-th">Medicine</th>
                          <th className="nf-th">Dosage</th>
                          <th className="nf-th right">Qty</th>
                          <th className="nf-th right">Unit Price</th>
                          <th className="nf-th right">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(billModal.offer.billItems || []).length > 0
                          ? billModal.offer.billItems.map((row, i) => (
                            <tr key={i}>
                              <td className="nf-td name">{row.name}</td>
                              <td className="nf-td" style={{ color:"#475569" }}>{row.dosage || "—"}</td>
                              <td className="nf-td right" style={{ color:"#475569" }}>{row.quantity}</td>
                              <td className="nf-td right" style={{ color:"#475569" }}>₹{Number(row.unitPrice||0).toFixed(2)}</td>
                              <td className="nf-td right" style={{ fontWeight:700 }}>₹{Number(row.linePrice||0).toFixed(2)}</td>
                            </tr>
                          ))
                          : (billModal.offer.availableMedicines || []).map((name, i) => (
                            <tr key={i}><td className="nf-td name">{name}</td><td className="nf-td">—</td><td className="nf-td right">—</td><td className="nf-td right">—</td><td className="nf-td right">—</td></tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="nf-table-total">
                    <span className="nf-total-label">Total</span>
                    <span className="nf-total-value">₹{Number(billModal.offer.price||0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  </div>
                  {getUnavailable(billModal.offer).length > 0 && (
                    <div className="nf-unavail">
                      <p className="nf-unavail-title">❌ Unavailable Medicines</p>
                      <ul className="nf-unavail-list">{getUnavailable(billModal.offer).map((name, i) => <li key={i}>{name}</li>)}</ul>
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="nf-modal-footer">
              <button className="nf-btn nf-btn-ghost" style={{ padding:"9px 20px" }} onClick={closeBill}>Close</button>
            </div>
          </div>
          <style>{`@keyframes nfSpin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}
    </div>
  );
}

export default Notifications;
