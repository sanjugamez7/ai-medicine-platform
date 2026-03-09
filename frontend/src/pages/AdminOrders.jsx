import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,800;1,700&family=Outfit:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy: #0A1628;
    --teal: #00C9A7;
    --teal-dim: rgba(0,201,167,0.10);
    --off-white: #F7F9FC;
    --slate: #8A95A8;
    --border: #DDE1EA;
    --card-shadow: 0 2px 16px rgba(10,22,40,0.07);
    --card-hover: 0 8px 32px rgba(10,22,40,0.12);
  }

  .aor-wrap { min-height: 100vh; background: var(--off-white); font-family: 'Outfit', sans-serif; }

  /* ── Navbar ── */
  .aor-nav {
    background: var(--navy); padding: 0 32px; height: 64px;
    display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 100;
    box-shadow: 0 2px 20px rgba(10,22,40,0.22);
  }
  .aor-nav-brand { display: flex; align-items: center; gap: 10px; }
  .aor-nav-logo {
    width: 36px; height: 36px;
    background: linear-gradient(135deg, var(--teal), #00a389);
    border-radius: 10px; display: flex; align-items: center; justify-content: center;
    box-shadow: 0 2px 10px rgba(0,201,167,0.35);
  }
  .aor-nav-wordmark { font-family: 'Playfair Display', serif; font-size: 19px; font-weight: 700; color: #fff; letter-spacing: -0.3px; }
  .aor-nav-wordmark em { color: var(--teal); font-style: normal; }
  .aor-nav-badge { background: rgba(99,102,241,0.22); border: 1px solid rgba(99,102,241,0.35); color: #a5b4fc; border-radius: 999px; padding: 3px 12px; font-size: 11px; font-weight: 700; margin-left: 6px; text-transform: uppercase; letter-spacing: 0.5px; }
  .aor-nav-right { display: flex; align-items: center; gap: 10px; }
  .aor-nav-back {
    background: transparent; border: 1px solid rgba(255,255,255,0.16);
    color: rgba(255,255,255,0.65); border-radius: 8px; padding: 7px 16px;
    font-size: 13px; font-weight: 500; cursor: pointer; font-family: 'Outfit', sans-serif;
    transition: all 0.2s;
  }
  .aor-nav-back:hover { border-color: rgba(255,255,255,0.35); color: #fff; background: rgba(255,255,255,0.06); }

  /* ── Page header (below nav, dark strip) ── */
  .aor-header-strip {
    background: var(--navy); padding: 28px 32px 36px;
    position: relative; overflow: hidden;
  }
  .aor-header-strip::before {
    content: '';
    position: absolute; inset: 0;
    background-image: linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
    background-size: 48px 48px; pointer-events: none;
  }
  .aor-header-blob {
    position: absolute; top: -60px; right: -40px;
    width: 240px; height: 240px; border-radius: 50%;
    background: radial-gradient(circle, rgba(0,201,167,0.13) 0%, transparent 70%);
    pointer-events: none;
  }
  .aor-header-inner { max-width: 1160px; margin: 0 auto; position: relative; z-index: 1; }
  .aor-page-title { font-family: 'Playfair Display', serif; font-size: 30px; font-weight: 800; color: #fff; letter-spacing: -0.5px; margin-bottom: 5px; }
  .aor-page-title em { color: var(--teal); font-style: normal; }
  .aor-page-sub { color: rgba(255,255,255,0.38); font-size: 14px; font-weight: 300; }

  /* ── Main ── */
  .aor-main { max-width: 1160px; margin: 0 auto; padding: 32px; }

  /* Filter Bar */
  .aor-filter-bar {
    display: flex; gap: 10px; align-items: center; margin-bottom: 24px; flex-wrap: wrap;
    background: #fff; border: 1px solid var(--border); border-radius: 14px;
    padding: 14px 18px; box-shadow: var(--card-shadow);
  }
  .aor-search {
    flex: 1; min-width: 200px; max-width: 320px;
    border: 1.5px solid var(--border); border-radius: 10px;
    padding: 9px 14px 9px 38px; font-family: 'Outfit', sans-serif;
    font-size: 13px; color: var(--navy);
    background: var(--off-white) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='15' height='15' fill='none' stroke='%238A95A8' stroke-width='2' viewBox='0 0 24 24'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cpath d='m21 21-4.35-4.35'/%3E%3C/svg%3E") no-repeat 12px center;
    outline: none; transition: border-color 0.18s;
  }
  .aor-search:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(0,201,167,0.10); }
  .aor-filter-select {
    border: 1.5px solid var(--border); border-radius: 10px;
    padding: 9px 14px; font-family: 'Outfit', sans-serif; font-size: 13px; color: var(--navy);
    background: var(--off-white); outline: none; cursor: pointer; transition: border-color 0.18s;
  }
  .aor-filter-select:focus { border-color: var(--teal); }
  .aor-orders-count { font-size: 13px; color: var(--slate); font-weight: 500; margin-left: auto; }

  /* Orders */
  .aor-order-card {
    background: #fff; border: 1px solid var(--border); border-radius: 18px;
    box-shadow: var(--card-shadow); margin-bottom: 14px;
    overflow: hidden; transition: box-shadow 0.2s, transform 0.2s;
  }
  .aor-order-card:hover { box-shadow: var(--card-hover); transform: translateY(-1px); }

  .aor-card-top-accent {
    height: 3px;
    background: linear-gradient(90deg, var(--teal), #00a389);
  }

  .aor-order-card-header {
    padding: 16px 22px; border-bottom: 1px solid var(--border);
    display: flex; justify-content: space-between; align-items: center;
    background: #FAFBFD; flex-wrap: wrap; gap: 8px;
  }
  .aor-order-card-id { font-size: 11px; font-weight: 600; color: var(--slate); letter-spacing: 0.4px; margin-bottom: 3px; text-transform: uppercase; }
  .aor-order-card-date { font-size: 12px; color: var(--slate); font-weight: 300; }

  .aor-order-card-body {
    padding: 20px 22px;
    display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px;
  }
  @media(max-width:700px) { .aor-order-card-body { grid-template-columns: 1fr 1fr; } }
  @media(max-width:480px) { .aor-order-card-body { grid-template-columns: 1fr; } }

  .aor-info-label { font-size: 11px; font-weight: 600; color: var(--slate); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px; }
  .aor-info-value { font-size: 14px; color: var(--navy); font-weight: 500; }
  .aor-info-value-mono { font-size: 12px; color: #64748B; font-family: monospace; }

  /* Medicines Table */
  .aor-order-items {
    background: var(--off-white); border: 1px solid var(--border); border-radius: 12px;
    margin: 0 22px 20px; overflow: hidden;
  }
  .aor-order-items-header {
    padding: 9px 16px; background: #EEF1F7;
    font-size: 11px; font-weight: 700; color: var(--slate); text-transform: uppercase; letter-spacing: 0.5px;
    display: grid; grid-template-columns: 1fr 80px 60px 70px;
  }
  .aor-order-item-row {
    padding: 10px 16px; border-top: 1px solid var(--border);
    display: grid; grid-template-columns: 1fr 80px 60px 70px;
    font-size: 13px; color: var(--navy); align-items: center;
  }
  .aor-order-item-name { font-weight: 600; }
  .aor-order-footer {
    padding: 11px 16px; border-top: 1px solid var(--border);
    display: flex; justify-content: flex-end; align-items: center; gap: 10px; background: #F5F7FB;
  }
  .aor-order-total-label { font-size: 13px; font-weight: 600; color: var(--slate); }
  .aor-order-total-value { font-family: 'Playfair Display', serif; font-size: 19px; font-weight: 800; color: var(--navy); }

  /* Badges */
  .aor-badge { display: inline-flex; align-items: center; gap: 5px; padding: 5px 11px; border-radius: 999px; font-size: 12px; font-weight: 600; }
  .aor-badge-pending    { background: #FEF9C3; color: #854D0E; }
  .aor-badge-processing { background: #EFF6FF; color: #1E40AF; }
  .aor-badge-completed  { background: #DCFCE7; color: #166534; }
  .aor-badge-cancelled  { background: #FEE2E2; color: #991B1B; }
  .aor-badge-default    { background: #F1F5F9; color: #475569; }

  .aor-error { background: #FFF5F5; border: 1px solid #FCC; color: #C53030; border-radius: 10px; padding: 12px 16px; font-size: 14px; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }

  .aor-empty { background: #fff; border: 1px solid var(--border); border-radius: 18px; padding: 64px 24px; text-align: center; box-shadow: var(--card-shadow); }
  .aor-empty-icon { font-size: 44px; margin-bottom: 14px; }
  .aor-empty-title { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: var(--navy); margin-bottom: 7px; }
  .aor-empty-sub { color: var(--slate); font-size: 14px; font-weight: 300; }

  .aor-skeleton { background: linear-gradient(90deg, #e8edf5 25%, #f5f7fc 50%, #e8edf5 75%); background-size: 200% 100%; animation: aorSkel 1.4s infinite; border-radius: 8px; }
  @keyframes aorSkel { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

  @media(max-width:600px) { .aor-main{padding:20px 16px;} .aor-nav{padding:0 16px;} .aor-header-strip{padding:20px 16px 28px;} }
`;

const PILL_SVG = (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <rect x="2" y="7" width="16" height="6" rx="3" fill="rgba(255,255,255,0.9)"/>
    <rect x="2" y="7" width="8" height="6" rx="3" fill="rgba(255,255,255,0.4)"/>
  </svg>
);

const STATUS_MAP = {
  pending:    ["⏳", "Pending",    "pending"],
  processing: ["⚙️", "Processing", "processing"],
  completed:  ["🎉", "Completed",  "completed"],
  cancelled:  ["🚫", "Cancelled",  "cancelled"],
};

function StatusBadge({ status }) {
  const [icon, label, cls] = STATUS_MAP[status] || ["•", status || "Unknown", "default"];
  return <span className={`aor-badge aor-badge-${cls}`}>{icon} {label}</span>;
}

function AdminOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  if (!document.getElementById("mf-aor-css")) {
    const el = document.createElement("style");
    el.id = "mf-aor-css";
    el.textContent = styles;
    document.head.appendChild(el);
  }

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/admin/orders", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(res.data || []);
        setError("");
      } catch {
        setError("Failed to load orders.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      o._id?.toLowerCase().includes(q) ||
      o.userId?.name?.toLowerCase().includes(q) ||
      o.pharmacyId?.name?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const shortId = (id) => id ? `#${String(id).slice(-6).toUpperCase()}` : "—";
  const formatDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
  const formatCurrency = (v) => v != null ? `₹${Number(v).toLocaleString("en-IN", { minimumFractionDigits: 2 })}` : "—";

  return (
    <div className="aor-wrap">
      <nav className="aor-nav">
        <div className="aor-nav-brand">
          <div className="aor-nav-logo">{PILL_SVG}</div>
          <span className="aor-nav-wordmark">Medi<em>Flow</em></span>
          <span className="aor-nav-badge">Admin</span>
        </div>
        <div className="aor-nav-right">
          <button className="aor-nav-back" onClick={() => navigate("/admin-dashboard")}>← Dashboard</button>
        </div>
      </nav>

      {/* Header strip */}
      <div className="aor-header-strip">
        <div className="aor-header-blob" />
        <div className="aor-header-inner">
          <h1 className="aor-page-title">All <em>Orders</em></h1>
          <p className="aor-page-sub">View and monitor all patient medicine delivery orders</p>
        </div>
      </div>

      <main className="aor-main">
        {error && <div className="aor-error">⚠️ {error}</div>}

        <div className="aor-filter-bar">
          <input
            className="aor-search"
            placeholder="Search by patient, pharmacy, order ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="aor-filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="pending">⏳ Pending</option>
            <option value="processing">⚙️ Processing</option>
            <option value="completed">🎉 Completed</option>
            <option value="cancelled">🚫 Cancelled</option>
          </select>
          {!loading && (
            <span className="aor-orders-count">{filtered.length} order{filtered.length !== 1 ? "s" : ""}</span>
          )}
        </div>

        {loading ? (
          Array(4).fill(null).map((_, i) => (
            <div key={i} className="aor-order-card" style={{ padding: 22 }}>
              <div className="aor-skeleton" style={{ height: 13, width: "25%", marginBottom: 10 }} />
              <div className="aor-skeleton" style={{ height: 10, width: "50%", marginBottom: 8 }} />
              <div className="aor-skeleton" style={{ height: 10, width: "35%" }} />
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="aor-empty">
            <div className="aor-empty-icon">📦</div>
            <p className="aor-empty-title">{search || statusFilter !== "all" ? "No matching orders" : "No orders yet"}</p>
            <p className="aor-empty-sub">{search || statusFilter !== "all" ? "Try adjusting your filters." : "Orders will appear here once placed."}</p>
          </div>
        ) : (
          filtered.map((order) => (
            <div className="aor-order-card" key={order._id}>
              <div className="aor-card-top-accent" />
              <div className="aor-order-card-header">
                <div>
                  <p className="aor-order-card-id">Order {shortId(order._id)}</p>
                  <p className="aor-order-card-date">{formatDate(order.createdAt)}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="aor-order-card-body">
                <div>
                  <p className="aor-info-label">👤 Patient</p>
                  <p className="aor-info-value">{order.userId?.name || "—"}</p>
                  {order.userId?.email && <p className="aor-info-value-mono">{order.userId.email}</p>}
                </div>
                <div>
                  <p className="aor-info-label">🏪 Pharmacy</p>
                  <p className="aor-info-value">{order.pharmacyId?.name || "—"}</p>
                  {order.pharmacyId?.email && <p className="aor-info-value-mono">{order.pharmacyId.email}</p>}
                </div>
                <div>
                  <p className="aor-info-label">💰 Total</p>
                  <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 800, color: "var(--navy)" }}>
                    {formatCurrency(order.totalPrice)}
                  </p>
                </div>
              </div>

              {order.medicines && order.medicines.length > 0 && (
                <div className="aor-order-items">
                  <div className="aor-order-items-header">
                    <span>Medicine</span><span>Dosage</span><span>Qty</span><span>Price</span>
                  </div>
                  {order.medicines.map((m, idx) => (
                    <div className="aor-order-item-row" key={idx}>
                      <span className="aor-order-item-name">{m.name || m.medicineId?.name || "—"}</span>
                      <span style={{ color: "#64748B" }}>{m.dosage || "—"}</span>
                      <span style={{ color: "#64748B" }}>{m.quantity}</span>
                      <span style={{ color: "#64748B" }}>{m.price ? formatCurrency(m.price) : "—"}</span>
                    </div>
                  ))}
                  <div className="aor-order-footer">
                    <span className="aor-order-total-label">Total</span>
                    <span className="aor-order-total-value">{formatCurrency(order.totalPrice)}</span>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </main>
    </div>
  );
}

export default AdminOrders;