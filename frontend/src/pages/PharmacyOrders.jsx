import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import NotificationBell from "../components/NotificationBell";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Outfit:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy:      #0A1628;
    --navy-mid:  #112240;
    --teal:      #00C9A7;
    --teal-dim:  rgba(0,201,167,0.15);
    --white:     #FFFFFF;
    --off-white: #F7F9FC;
    --slate:     #8A95A8;
    --border:    rgba(255,255,255,0.08);
  }

  .pho-wrap { min-height: 100vh; background: var(--off-white); font-family: 'Outfit', sans-serif; }

  /* ── Navbar ── */
  .pho-nav {
    background: var(--navy); padding: 0 32px; height: 64px;
    display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 100;
    box-shadow: 0 2px 24px rgba(10,22,40,0.28);
    border-bottom: 1px solid var(--border);
  }
  .pho-nav::after {
    content: '';
    position: absolute;
    bottom: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, var(--teal), #007AFF);
    pointer-events: none;
  }
  .pho-nav-brand { display: flex; align-items: center; gap: 12px; }
  .pho-nav-mark {
    width: 36px; height: 36px;
    background: linear-gradient(135deg, var(--teal), #009f88);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 0 1px rgba(0,201,167,0.4), 0 4px 14px rgba(0,201,167,0.22);
  }
  .pho-nav-mark svg { width: 18px; height: 18px; }
  .pho-nav-name {
    font-family: 'Playfair Display', serif;
    font-size: 20px; font-weight: 700; color: var(--white);
  }
  .pho-nav-name em { font-style: normal; color: var(--teal); }
  .pho-nav-badge {
    background: var(--teal-dim); border: 1px solid rgba(0,201,167,0.3);
    color: var(--teal); border-radius: 999px; padding: 3px 12px;
    font-size: 11px; font-weight: 700; letter-spacing: 0.4px;
    margin-left: 4px; text-transform: uppercase;
  }
  .pho-nav-right { display: flex; align-items: center; gap: 8px; }
  .pho-nav-btn {
    border-radius: 9px; padding: 7px 16px;
    font-size: 13px; font-weight: 600; cursor: pointer;
    font-family: 'Outfit', sans-serif; transition: all 0.2s; border: none;
  }
  .pho-nav-btn.outline {
    background: rgba(255,255,255,0.07); border: 1px solid var(--border);
    color: rgba(255,255,255,0.65);
  }
  .pho-nav-btn.outline:hover { background: rgba(255,255,255,0.13); color: #fff; }

  /* ── Main ── */
  .pho-main { max-width: 1160px; margin: 0 auto; padding: 36px 24px; }

  .pho-header { margin-bottom: 28px; }
  .pho-eyebrow { font-size: 11px; font-weight: 700; color: var(--teal); text-transform: uppercase; letter-spacing: 1.1px; margin-bottom: 6px; }
  .pho-header-title { font-family: 'Playfair Display', serif; font-size: 30px; font-weight: 700; color: var(--navy); letter-spacing: -0.5px; margin-bottom: 5px; }
  .pho-header-sub { color: var(--slate); font-size: 14px; font-weight: 300; }

  /* Summary chips */
  .pho-summary { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 32px; }
  .pho-chip {
    background: var(--white); border: 1.5px solid #E0E4EE;
    border-radius: 14px; padding: 16px 22px;
    box-shadow: 0 2px 12px rgba(10,22,40,0.05); min-width: 138px;
    transition: box-shadow 0.2s;
  }
  .pho-chip:hover { box-shadow: 0 6px 22px rgba(10,22,40,0.09); }
  .pho-chip-label { font-size: 11px; font-weight: 700; color: var(--slate); text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 5px; }
  .pho-chip-value { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 700; color: var(--navy); }

  /* Tabs */
  .pho-tabs {
    display: flex; gap: 4px;
    background: var(--white); border: 1.5px solid #E0E4EE;
    border-radius: 14px; padding: 5px; margin-bottom: 32px;
    width: fit-content; box-shadow: 0 2px 12px rgba(10,22,40,0.05);
    flex-wrap: wrap;
  }
  .pho-tab {
    padding: 8px 16px; border-radius: 10px; border: none;
    background: transparent; font-family: 'Outfit', sans-serif;
    font-size: 13px; font-weight: 600; color: var(--slate);
    cursor: pointer; transition: all 0.18s;
  }
  .pho-tab:hover   { background: var(--off-white); color: var(--navy); }
  .pho-tab.active  { background: var(--navy); color: #fff; box-shadow: 0 2px 10px rgba(10,22,40,0.22); }

  /* States */
  .pho-error { display: flex; align-items: center; gap: 9px; background: #FFF5F5; border: 1px solid #FCC; color: #C53030; border-radius: 10px; padding: 12px 16px; font-size: 13.5px; margin-bottom: 20px; font-weight: 500; }
  .pho-state { background: var(--white); border: 1.5px solid #E0E4EE; border-radius: 18px; padding: 56px 24px; text-align: center; color: var(--slate); font-size: 15px; box-shadow: 0 2px 12px rgba(10,22,40,0.05); }
  .pho-state-icon  { font-size: 40px; margin-bottom: 14px; }
  .pho-state-title { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: var(--navy); margin-bottom: 6px; }

  /* Cards */
  .pho-cards { display: grid; gap: 22px; }
  .pho-card {
    background: var(--white); border: 1.5px solid #E0E4EE;
    border-radius: 20px; box-shadow: 0 4px 20px rgba(10,22,40,0.07);
    overflow: hidden; transition: box-shadow 0.2s;
  }
  .pho-card:hover { box-shadow: 0 8px 32px rgba(10,22,40,0.11); }

  /* Card header */
  .pho-card-head {
    background: #F7F9FC; border-bottom: 1.5px solid #E0E4EE;
    padding: 16px 24px; display: flex; align-items: center;
    justify-content: space-between; gap: 12px; flex-wrap: wrap;
  }
  .pho-card-title { font-family: 'Playfair Display', serif; font-size: 14px; font-weight: 700; color: var(--navy); }
  .pho-card-date { font-size: 12px; color: var(--slate); margin-top: 2px; }
  .pho-card-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

  .pho-badge { border-radius: 999px; padding: 5px 14px; font-size: 12px; font-weight: 700; border: 1px solid; display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
  .pho-price-chip { background: #F0FDF9; border: 1px solid #99F6E4; color: #0D9373; border-radius: 9px; padding: 5px 12px; font-size: 13px; font-weight: 700; }

  /* Card body */
  .pho-card-body { display: grid; grid-template-columns: 1fr minmax(0,260px); }
  @media (max-width: 860px) { .pho-card-body { grid-template-columns: 1fr; } }
  .pho-col { padding: 24px; }
  .pho-col + .pho-col { border-left: 1.5px solid #E0E4EE; }
  @media (max-width: 860px) { .pho-col + .pho-col { border-left: none; border-top: 1.5px solid #E0E4EE; } }

  .pho-sub-heading { font-family: 'Playfair Display', serif; font-size: 14px; font-weight: 700; color: var(--navy); margin-bottom: 12px; display: flex; align-items: center; gap: 7px; }

  .pho-info-row   { display: flex; gap: 8px; align-items: baseline; margin-bottom: 9px; }
  .pho-info-label { font-size: 11px; font-weight: 700; color: var(--slate); text-transform: uppercase; letter-spacing: 0.5px; min-width: 90px; }
  .pho-info-value { font-size: 13px; color: var(--navy); font-weight: 500; }
  .pho-info-price { font-family: 'Playfair Display', serif; font-size: 24px; font-weight: 700; color: var(--navy); }

  .pho-hint { border-radius: 12px; padding: 11px 16px; font-size: 13px; font-weight: 600; border: 1px solid; margin-bottom: 18px; display: flex; align-items: center; gap: 8px; }

  .pho-pills { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
  .pho-pill  { background: #F0F2F7; border: 1px solid #E0E4EE; border-radius: 999px; padding: 5px 12px; font-size: 12px; color: var(--navy); font-weight: 500; }

  .pho-img { width: 100%; height: 210px; object-fit: cover; border-radius: 12px; border: 1.5px solid #E0E4EE; display: block; cursor: zoom-in; }
  .pho-img-placeholder { height: 160px; border: 1.5px dashed #C8D0E0; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 8px; color: var(--slate); font-size: 13px; background: var(--off-white); }

  /* Footer */
  .pho-card-foot { border-top: 1.5px solid #E0E4EE; padding: 18px 24px; background: #F7F9FC; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

  /* Buttons */
  .pho-btn {
    border-radius: 10px; padding: 10px 20px;
    font-size: 13px; font-weight: 700; cursor: pointer;
    font-family: 'Outfit', sans-serif; border: none; transition: all 0.2s;
    display: inline-flex; align-items: center; gap: 6px;
  }
  .pho-btn:disabled { opacity: 0.55; cursor: not-allowed; }
  .pho-btn.primary { background: linear-gradient(135deg, var(--navy), #1e3a6e); color: #fff; box-shadow: 0 4px 14px rgba(10,22,40,0.2); }
  .pho-btn.primary:hover:not(:disabled) { box-shadow: 0 6px 22px rgba(10,22,40,0.3); transform: translateY(-1px); }
  .pho-btn.teal    { background: linear-gradient(135deg, var(--teal), #009f88); color: #fff; box-shadow: 0 3px 12px rgba(0,201,167,0.3); }
  .pho-btn.teal:hover:not(:disabled)    { box-shadow: 0 5px 18px rgba(0,201,167,0.4); transform: translateY(-1px); }
  .pho-btn.danger  { background: #FFF5F5; color: #C53030; border: 1px solid #FCC; }
  .pho-btn.danger:hover:not(:disabled)  { background: #FCC; }

  /* Skeleton */
  .pho-skel { background: linear-gradient(90deg,#E0E4EE 25%,#F0F2F7 50%,#E0E4EE 75%); background-size: 200% 100%; animation: phoSkel 1.4s infinite; border-radius: 8px; }
  @keyframes phoSkel { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

  @media (max-width: 600px) { .pho-main { padding: 16px; } .pho-nav { padding: 0 16px; } }
`;

const IconPill = () => <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:18,height:18}}><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/></svg>;

const STATUS_CONFIG = {
  pending:          { icon: "⏳", label: "Pending",         bg: "#FFF7ED", text: "#9A3412", border: "#FDBA74", hint: "Waiting for your confirmation." },
  confirmed:        { icon: "✅", label: "Confirmed",        bg: "#DBEAFE", text: "#1D4ED8", border: "#93C5FD", hint: "Order confirmed. Start packing to continue." },
  preparing:        { icon: "📦", label: "Packing",          bg: "#EDE9FE", text: "#5B21B6", border: "#C4B5FD", hint: "Order is being packed." },
  ready:            { icon: "📦", label: "Packing",          bg: "#EDE9FE", text: "#5B21B6", border: "#C4B5FD", hint: "Order is being packed." },
  out_for_delivery: { icon: "🛵", label: "Out for Delivery", bg: "#ECFEFF", text: "#155E75", border: "#A5F3FC", hint: "This order will auto-complete as delivered in 1 minute." },
  delivered:        { icon: "🎉", label: "Delivered",        bg: "#DCFCE7", text: "#166534", border: "#86EFAC", hint: "Order delivered successfully." },
  cancelled:        { icon: "🚫", label: "Cancelled",        bg: "#FEE2E2", text: "#991B1B", border: "#FECACA", hint: "Order has been cancelled." },
};

const NEXT_ACTIONS = {
  pending:          [{ label: "✅ Confirm Order",    status: "confirmed",        cls: "teal"    }, { label: "❌ Reject", status: "cancelled", cls: "danger" }],
  confirmed:        [{ label: "📦 Start Packing",    status: "preparing",        cls: "primary" }],
  preparing:        [{ label: "🛵 Out for Delivery", status: "out_for_delivery", cls: "teal"    }],
  ready:            [{ label: "🛵 Out for Delivery", status: "out_for_delivery", cls: "teal"    }],
  out_for_delivery: [],
  delivered:        [],
  cancelled:        [],
};

const ALL_TABS = [
  { key: "all",              label: "All"            },
  { key: "pending",          label: "⏳ Pending"     },
  { key: "confirmed",        label: "✅ Confirmed"   },
  { key: "preparing",        label: "📦 Packing"     },
  { key: "out_for_delivery", label: "🛵 Delivery"    },
  { key: "delivered",        label: "🎉 Delivered"   },
  { key: "cancelled",        label: "🚫 Cancelled"   },
];

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || { icon: "●", label: status, bg: "#F0F2F7", text: "#475569", border: "#E0E4EE" };
  return <span className="pho-badge" style={{ background: cfg.bg, color: cfg.text, borderColor: cfg.border }}>{cfg.icon} {cfg.label}</span>;
}

function StatusHint({ status }) {
  const cfg = STATUS_CONFIG[status];
  if (!cfg?.hint) return null;
  return <div className="pho-hint" style={{ background: cfg.bg, color: cfg.text, borderColor: cfg.border }}>{cfg.icon} {cfg.hint}</div>;
}

const fmtDt   = (dt) => dt ? new Date(dt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

function PharmacyOrders() {
  const navigate = useNavigate();
  const [orders, setOrders]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError]           = useState("");
  const [activeTab, setActiveTab]   = useState("all");

  if (!document.getElementById("mf-pho-css")) {
    const el = document.createElement("style");
    el.id = "mf-pho-css";
    el.textContent = styles;
    document.head.appendChild(el);
  }

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");
      const role  = localStorage.getItem("role");
      if (!token) { setError("Please login to continue."); navigate("/login"); return; }
      if (role && role !== "pharmacy" && role !== "admin") { setError("Access denied for this account."); setOrders([]); return; }
      const res = await axios.get("http://localhost:5000/api/pharmacy/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data || []);
      setError("");
    } catch (err) {
      setOrders([]);
      setError(err?.response?.data?.message || err?.response?.data?.error || "Failed to load orders.");
      if (err?.response?.status === 401) navigate("/login");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const id = setInterval(fetchOrders, 5000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateStatus = async (orderId, status) => {
    setUpdatingId(String(orderId));
    try {
      const token = localStorage.getItem("token");
      if (!token) { alert("Please login again."); navigate("/login"); return; }
      await axios.post(
        "http://localhost:5000/api/orders/update-status",
        { orderId, status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchOrders();
    } catch (err) {
      alert(err?.response?.data?.message || err?.response?.data?.error || "Failed to update order status.");
    } finally {
      setUpdatingId("");
    }
  };

  const matchTab  = (o, key) => key === "all" || o.status === key || (key === "preparing" && o.status === "ready");
  const countOf   = (key) => orders.filter((o) => matchTab(o, key)).length;
  const filtered  = orders.filter((o) => matchTab(o, activeTab));
  const revenue   = orders.filter((o) => o.status === "delivered").reduce((s, o) => s + Number(o.totalPrice || 0), 0);
  const activeAmt = orders.filter((o) => !["delivered", "cancelled"].includes(o.status)).length;
  const fmt       = (v) => `₹${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

  return (
    <div className="pho-wrap">
      <nav className="pho-nav">
        <div className="pho-nav-brand">
          <div className="pho-nav-mark"><IconPill /></div>
          <span className="pho-nav-name">Medi<em>Flow</em></span>
          <span className="pho-nav-badge">Pharmacy</span>
        </div>
        <div className="pho-nav-right">
          <NotificationBell />
          <button className="pho-nav-btn outline" onClick={() => navigate("/pharmacy-dashboard")}>Manual Review</button>
          <button className="pho-nav-btn outline" onClick={() => navigate("/pharmacy-inventory")}>Inventory</button>
          <button className="pho-nav-btn outline" onClick={() => { localStorage.clear(); window.location.href = "/"; }}>Sign Out</button>
        </div>
      </nav>

      <main className="pho-main">
        <div className="pho-header">
          <div className="pho-eyebrow">Pharmacy Portal</div>
          <h1 className="pho-header-title">Pharmacy Orders</h1>
          <p className="pho-header-sub">Manage incoming orders and update delivery status in real-time.</p>
        </div>

        <div className="pho-summary">
          <div className="pho-chip">
            <p className="pho-chip-label">Total Orders</p>
            <p className="pho-chip-value">{loading ? "—" : orders.length}</p>
          </div>
          <div className="pho-chip">
            <p className="pho-chip-label">Active</p>
            <p className="pho-chip-value" style={{ color: "#1D4ED8" }}>{loading ? "—" : activeAmt}</p>
          </div>
          <div className="pho-chip">
            <p className="pho-chip-label">Pending</p>
            <p className="pho-chip-value" style={{ color: "#9A3412" }}>{loading ? "—" : countOf("pending")}</p>
          </div>
          <div className="pho-chip">
            <p className="pho-chip-label">Revenue</p>
            <p className="pho-chip-value" style={{ fontSize: 18 }}>{loading ? "—" : fmt(revenue)}</p>
          </div>
        </div>

        {error && <div className="pho-error">⚠️ {error}</div>}

        <div className="pho-tabs">
          {ALL_TABS.map((t) => (
            <button key={t.key} className={`pho-tab${activeTab === t.key ? " active" : ""}`} onClick={() => setActiveTab(t.key)}>
              {t.label}{countOf(t.key) > 0 ? ` (${countOf(t.key)})` : ""}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="pho-cards">
            {[1, 2, 3].map((i) => (
              <div className="pho-card" key={i} style={{ padding: 24 }}>
                <div className="pho-skel" style={{ height: 14, width: "30%", marginBottom: 10 }} />
                <div className="pho-skel" style={{ height: 10, width: "50%", marginBottom: 8 }} />
                <div className="pho-skel" style={{ height: 10, width: "40%" }} />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="pho-state">
            <div className="pho-state-icon">{activeTab === "all" ? "📭" : STATUS_CONFIG[activeTab]?.icon || "📦"}</div>
            <p className="pho-state-title">{activeTab === "all" ? "No orders yet" : `No ${STATUS_CONFIG[activeTab]?.label || activeTab} orders`}</p>
            <p>{activeTab === "all" ? "Orders will appear here once patients confirm." : "Nothing to show for this status."}</p>
          </div>
        ) : (
          <div className="pho-cards">
            {filtered.map((order) => {
              const isUpdating = updatingId === String(order.orderId);
              const actions    = NEXT_ACTIONS[order.status] || [];
              const medicines  = Array.isArray(order.medicines) ? order.medicines : [];

              return (
                <div className="pho-card" key={order.orderId}>
                  <div className="pho-card-head">
                    <div>
                      <p className="pho-card-title">Order</p>
                      <p className="pho-card-date">{fmtDt(order.createdAt)}</p>
                    </div>
                    <div className="pho-card-meta">
                      <StatusBadge status={order.status} />
                      <span className="pho-price-chip">{fmt(order.totalPrice)}</span>
                    </div>
                  </div>

                  <div className="pho-card-body">
                    <div className="pho-col">
                      <StatusHint status={order.status} />

                      <p className="pho-sub-heading">📋 Order Details</p>
                      <div className="pho-info-row">
                        <span className="pho-info-label">Patient</span>
                        <span className="pho-info-value">{order.patientName || order.userId?.name || "—"}</span>
                      </div>
                      <div className="pho-info-row">
                        <span className="pho-info-label">Prescription</span>
                        <span className="pho-info-value">{order.prescriptionFile || "Uploaded prescription"}</span>
                      </div>
                      <div className="pho-info-row">
                        <span className="pho-info-label">Total</span>
                        <span className="pho-info-price">{fmt(order.totalPrice)}</span>
                      </div>

                      {medicines.length > 0 && (
                        <>
                          <p className="pho-sub-heading" style={{ marginTop: 18 }}>💊 Medicines</p>
                          <div className="pho-pills">
                            {medicines.map((m, i) => (
                              <span className="pho-pill" key={i}>
                                {m.name || m.medicineId?.name || "—"}
                                {m.dosage ? ` · ${m.dosage}` : ""}
                                {m.quantity ? ` × ${m.quantity}` : ""}
                              </span>
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    <div className="pho-col">
                      <p className="pho-sub-heading">🖼 Prescription</p>
                      {order.prescriptionFileUrl ? (
                        <img
                          src={order.prescriptionFileUrl}
                          alt="Prescription"
                          className="pho-img"
                          onClick={() => window.open(order.prescriptionFileUrl, "_blank")}
                        />
                      ) : (
                        <div className="pho-img-placeholder">
                          <span style={{ fontSize: 28 }}>📄</span>
                          <span>No image available</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {actions.length > 0 && (
                    <div className="pho-card-foot">
                      {actions.map((action) => (
                        <button
                          key={action.status}
                          className={`pho-btn ${action.cls}`}
                          disabled={isUpdating}
                          onClick={() => updateStatus(order.orderId, action.status)}
                        >
                          {isUpdating ? "⏳ Updating…" : action.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default PharmacyOrders;
