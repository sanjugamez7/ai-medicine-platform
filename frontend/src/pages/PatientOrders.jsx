import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import NotificationBell from "../components/NotificationBell";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Outfit:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root { --navy:#0A1628; --teal:#00C9A7; --teal-dim:rgba(0,201,167,0.13); --off-white:#F7F9FC; --slate:#8A95A8; --border:#DDE1EA; }

  .po-wrap { min-height: 100vh; background: var(--off-white); font-family: 'Outfit', sans-serif; }

  /* Navbar */
  .po-nav { background: var(--navy); padding: 0 32px; height: 64px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 20px rgba(10,22,40,0.25); }
  .po-nav-brand { display: flex; align-items: center; gap: 12px; }
  .po-nav-mark { width: 36px; height: 36px; background: linear-gradient(135deg,#00C9A7,#009f88); border-radius: 10px; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 1px rgba(0,201,167,0.4); }
  .po-nav-mark svg { width: 19px; height: 19px; }
  .po-nav-name { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: #fff; }
  .po-nav-name em { font-style: normal; color: var(--teal); }
  .po-nav-right { display: flex; align-items: center; gap: 10px; }
  .po-nav-btn { border-radius: 9px; padding: 8px 16px; font-size: 13px; font-weight: 600; cursor: pointer; font-family: 'Outfit', sans-serif; transition: all 0.2s; border: none; }
  .po-nav-btn.ghost { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); color: rgba(255,255,255,0.75); }
  .po-nav-btn.ghost:hover { background: rgba(255,255,255,0.14); color:#fff; }

  /* Main */
  .po-main { max-width: 1100px; margin: 0 auto; padding: 40px 24px; }
  .po-page-header { margin-bottom: 28px; }
  .po-page-title { font-family: 'Playfair Display', serif; font-size: 30px; font-weight: 700; color: var(--navy); letter-spacing: -0.5px; margin-bottom: 5px; }
  .po-page-sub { color: var(--slate); font-size: 14px; font-weight: 300; }

  /* Filter Bar */
  .po-filter-bar { display: flex; gap: 10px; align-items: center; margin-bottom: 24px; flex-wrap: wrap; }
  .po-search {
    flex: 1; min-width: 200px; max-width: 300px; border: 1.5px solid var(--border);
    border-radius: 11px; padding: 10px 14px 10px 40px;
    font-family: 'Outfit', sans-serif; font-size: 13.5px; color: var(--navy);
    background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%238A95A8' stroke-width='2' viewBox='0 0 24 24'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cpath d='m21 21-4.35-4.35'/%3E%3C/svg%3E") no-repeat 12px center;
    outline: none; transition: border-color 0.2s;
  }
  .po-search:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(0,201,167,0.12); }
  .po-filter-select { border: 1.5px solid var(--border); border-radius: 11px; padding: 10px 14px; font-family: 'Outfit', sans-serif; font-size: 13.5px; color: var(--navy); background: #fff; outline: none; cursor: pointer; }
  .po-filter-select:focus { border-color: var(--teal); }
  .po-count { font-size: 13px; color: var(--slate); font-weight: 600; margin-left: auto; }

  /* Order Card */
  .po-card { background: #fff; border: 1px solid var(--border); border-radius: 18px; margin-bottom: 14px; overflow: hidden; transition: box-shadow 0.2s, transform 0.2s; box-shadow: 0 2px 12px rgba(10,22,40,0.05); }
  .po-card:hover { box-shadow: 0 8px 28px rgba(10,22,40,0.09); transform: translateY(-1px); }
  .po-card-header { padding: 16px 24px; border-bottom: 1px solid #F0F2F7; display: flex; justify-content: space-between; align-items: center; background: #FAFBFC; flex-wrap: wrap; gap: 8px; }
  .po-card-id { font-size: 11px; font-weight: 700; color: var(--slate); letter-spacing: 0.5px; margin-bottom: 3px; font-family: monospace; }
  .po-card-date { font-size: 12px; color: var(--slate); }
  .po-card-body { padding: 20px 24px; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; }
  @media (max-width: 640px) { .po-card-body { grid-template-columns: 1fr 1fr; } }
  .po-info-label { font-size: 11px; font-weight: 700; color: var(--slate); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px; }
  .po-info-value { font-size: 14px; color: var(--navy); font-weight: 500; }
  .po-price { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: var(--navy); }

  /* Status hint */
  .po-hint { margin: 0 24px 16px; border-radius: 10px; padding: 10px 14px; font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px; }
  .po-hint-pending   { background:#FFF7ED; color:#9A3412; border:1px solid #FDBA74; }
  .po-hint-confirmed { background:#EFF6FF; color:#1D4ED8; border:1px solid #BFDBFE; }
  .po-hint-preparing { background:#EFF6FF; color:#1D4ED8; border:1px solid #BFDBFE; }
  .po-hint-delivery  { background:#F0FDF4; color:#166534; border:1px solid #BBF7D0; }
  .po-hint-delivered { background:#DCFCE7; color:#166534; border:1px solid #86EFAC; }
  .po-hint-cancelled { background:#FEF2F2; color:#991B1B; border:1px solid #FECACA; }

  .po-card-footer { padding: 14px 24px; border-top: 1px solid var(--border); background: #FAFBFC; display: flex; gap: 8px; flex-wrap: wrap; }

  /* Badges */
  .po-badge { display: inline-flex; align-items: center; gap: 5px; padding: 5px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; }
  .po-badge-pending   { background:#FEF9C3; color:#854D0E; }
  .po-badge-confirmed { background:#EFF6FF; color:#1E40AF; }
  .po-badge-preparing { background:#EFF6FF; color:#1E40AF; }
  .po-badge-delivery  { background:#EDE9FE; color:#5B21B6; }
  .po-badge-delivered { background:#DCFCE7; color:#166534; }
  .po-badge-cancelled { background:#FEE2E2; color:#991B1B; }

  /* Buttons */
  .po-btn { border: none; border-radius: 10px; padding: 10px 20px; font-family: 'Outfit', sans-serif; font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.18s; display: inline-flex; align-items: center; gap: 6px; }
  .po-btn-primary { background: linear-gradient(135deg, var(--navy), #1e3a6e); color: #fff; box-shadow: 0 3px 12px rgba(10,22,40,0.2); }
  .po-btn-primary:hover { box-shadow: 0 6px 18px rgba(10,22,40,0.28); transform: translateY(-1px); }
  .po-btn-teal { background: var(--teal); color: #fff; box-shadow: 0 3px 10px rgba(0,201,167,0.3); }
  .po-btn-teal:hover { background: #00b096; }

  /* Error */
  .po-error { background:#FFF5F5; border:1px solid #FCC; color:#C53030; border-radius:12px; padding:12px 16px; font-size:14px; margin-bottom:20px; display:flex; align-items:center; gap:8px; }

  /* Empty */
  .po-empty { background:#fff; border:1px solid var(--border); border-radius:20px; padding:64px 24px; text-align:center; box-shadow:0 2px 12px rgba(10,22,40,0.04); }
  .po-empty-icon { font-size:48px; margin-bottom:14px; }
  .po-empty-title { font-family:'Playfair Display', serif; font-size:22px; font-weight:700; color:var(--navy); margin-bottom:8px; }
  .po-empty-sub { color:var(--slate); font-size:14px; margin-bottom:20px; max-width:300px; margin-left:auto; margin-right:auto; line-height:1.6; font-weight:300; }

  /* Skeleton */
  .po-skeleton { background: linear-gradient(90deg,#E8EAEE 25%,#F5F6FA 50%,#E8EAEE 75%); background-size:200% 100%; animation:poSkel 1.4s infinite; border-radius:8px; }
  @keyframes poSkel { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

  @media (max-width: 600px) { .po-main { padding: 20px 16px; } .po-nav { padding: 0 16px; } }
`;

const STATUS_CONFIG = {
  pending:          { badge: "⏳ Pending",          cls: "pending",   hint: "⏳ Waiting for confirmation from pharmacy.", hintCls: "pending"   },
  confirmed:        { badge: "✅ Confirmed",         cls: "confirmed", hint: "✅ Order accepted by pharmacy. Packing starts soon.", hintCls: "confirmed"  },
  preparing:        { badge: "📦 Packing",           cls: "preparing", hint: "📦 Your medicines are being packed.", hintCls: "preparing"  },
  ready:            { badge: "📦 Packing",           cls: "preparing", hint: "📦 Your medicines are being packed.", hintCls: "preparing"  },
  out_for_delivery: { badge: "🛵 Out for Delivery",  cls: "delivery",  hint: "🛵 Rider is on the way to you!", hintCls: "delivery"   },
  delivered:        { badge: "🎉 Delivered",         cls: "delivered", hint: "🎉 Your order has been delivered successfully.", hintCls: "delivered"  },
  cancelled:        { badge: "🚫 Cancelled",         cls: "cancelled", hint: "🚫 This order was cancelled.", hintCls: "cancelled"  },
};

const IconPill = () => <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/></svg>;

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || { badge: status, cls: "pending" };
  return <span className={`po-badge po-badge-${cfg.cls}`}>{cfg.badge}</span>;
}

function StatusHint({ status }) {
  const cfg = STATUS_CONFIG[status];
  if (!cfg) return null;
  return <div className={`po-hint po-hint-${cfg.hintCls}`}>{cfg.hint}</div>;
}

function PatientOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  if (!document.getElementById("mf-po-css")) {
    const el = document.createElement("style"); el.id = "mf-po-css"; el.textContent = styles; document.head.appendChild(el);
  }

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("token");
      if (!token) { setError("Please login to view your orders."); setLoading(false); navigate("/login"); return; }
      try {
        const res = await axios.get("http://localhost:5000/api/orders/my", { headers: { Authorization: `Bearer ${token}` } });
        setOrders(Array.isArray(res.data) ? res.data : []); setError("");
      } catch (err) {
        setOrders([]); setError(err?.response?.data?.error || "Failed to load your orders.");
        if (err?.response?.status === 401) navigate("/login");
      } finally { setLoading(false); }
    };
    fetchOrders();
    const id = setInterval(fetchOrders, 5000);
    return () => clearInterval(id);
  }, [navigate]);

  const getOrderId  = (o) => o?._id || o?.id || "";
  const shortId     = (id) => id ? `#${String(id).slice(-6).toUpperCase()}` : "—";
  const formatDate  = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
  const formatPrice = (v) => v != null ? `₹${Number(v).toLocaleString("en-IN", { minimumFractionDigits: 2 })}` : "—";
  const isActive    = (s) => !["delivered", "cancelled"].includes(String(s || "").toLowerCase());

  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const q = search.toLowerCase();
    const oid = getOrderId(o);
    const matchSearch = !q || oid?.toLowerCase().includes(q) || o.pharmacyId?.name?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const handleTrackOrder = (order) => {
    const id = getOrderId(order);
    if (!id) { alert("Order ID not found. Please refresh the page."); return; }
    navigate(`/order/${id}`);
  };

  const logout = () => { localStorage.removeItem("token"); localStorage.removeItem("userId"); window.location.href = "/"; };

  return (
    <div className="po-wrap">
      <nav className="po-nav">
        <div className="po-nav-brand">
          <div className="po-nav-mark"><IconPill /></div>
          <span className="po-nav-name">Medi<em>Flow</em></span>
        </div>
        <div className="po-nav-right">
          <NotificationBell />
          <button className="po-nav-btn ghost" onClick={() => navigate("/patient-dashboard")}>← Dashboard</button>
          <button className="po-nav-btn ghost" onClick={logout}>Sign Out</button>
        </div>
      </nav>

      <main className="po-main">
        <div className="po-page-header">
          <h1 className="po-page-title">My Orders</h1>
          <p className="po-page-sub">Track and manage all your medicine delivery orders</p>
        </div>

        {error && <div className="po-error">⚠️ {error}</div>}

        <div className="po-filter-bar">
          <input className="po-search" placeholder="Search by pharmacy or order ID…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="po-filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="pending">⏳ Pending</option>
            <option value="confirmed">✅ Confirmed</option>
            <option value="preparing">📦 Packing</option>
            <option value="out_for_delivery">🛵 Out for Delivery</option>
            <option value="delivered">🎉 Delivered</option>
            <option value="cancelled">🚫 Cancelled</option>
          </select>
          {!loading && <span className="po-count">{filtered.length} order{filtered.length !== 1 ? "s" : ""}</span>}
        </div>

        {loading ? (
          Array(3).fill(null).map((_, i) => (
            <div key={i} className="po-card" style={{ padding: 24 }}>
              <div className="po-skeleton" style={{ height: 14, width: "25%", marginBottom: 10 }} />
              <div className="po-skeleton" style={{ height: 10, width: "45%", marginBottom: 8 }} />
              <div className="po-skeleton" style={{ height: 10, width: "30%" }} />
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="po-empty">
            <div className="po-empty-icon">📦</div>
            <p className="po-empty-title">{search || statusFilter !== "all" ? "No matching orders" : "No orders yet"}</p>
            <p className="po-empty-sub">{search || statusFilter !== "all" ? "Try adjusting your search or filter." : "Upload a prescription to get pharmacy offers and create your first order."}</p>
            {statusFilter === "all" && !search && (
              <button className="po-btn po-btn-teal" onClick={() => navigate("/patient-dashboard")}>📤 Upload Prescription</button>
            )}
          </div>
        ) : (
          filtered.map((order) => (
            <div className="po-card" key={getOrderId(order)}>
              <div className="po-card-header">
                <div>
                  <p className="po-card-id">Order {shortId(getOrderId(order))}</p>
                  <p className="po-card-date">{formatDate(order.createdAt)}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <div className="po-card-body">
                <div><p className="po-info-label">Pharmacy</p><p className="po-info-value">{order.pharmacyId?.name || "—"}</p></div>
                <div><p className="po-info-label">Medicines</p><p className="po-info-value">{order.medicines?.length ? `${order.medicines.length} item${order.medicines.length !== 1 ? "s" : ""}` : "—"}</p></div>
                <div><p className="po-info-label">Total</p><p className="po-price">{formatPrice(order.totalPrice)}</p></div>
              </div>
              <StatusHint status={order.status} />
              <div className="po-card-footer">
                {isActive(order.status) && <button className="po-btn po-btn-primary" onClick={() => handleTrackOrder(order)}>📍 Track Order</button>}
                {order.status === "delivered" && <button className="po-btn po-btn-teal" onClick={() => navigate("/patient-dashboard")}>📤 New Prescription</button>}
              </div>
            </div>
          ))
        )}
      </main>
    </div>
  );
}

export default PatientOrders;