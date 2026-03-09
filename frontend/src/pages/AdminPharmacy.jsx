import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,800;1,700&family=Outfit:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy: #0A1628;
    --teal: #00C9A7;
    --off-white: #F7F9FC;
    --slate: #8A95A8;
    --border: #DDE1EA;
    --card-shadow: 0 2px 16px rgba(10,22,40,0.07);
    --card-hover: 0 8px 32px rgba(10,22,40,0.12);
  }

  .aph-wrap { min-height: 100vh; background: var(--off-white); font-family: 'Outfit', sans-serif; }

  /* ── Navbar ── */
  .aph-nav {
    background: var(--navy); padding: 0 32px; height: 64px;
    display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 100;
    box-shadow: 0 2px 20px rgba(10,22,40,0.22);
  }
  .aph-nav-brand { display: flex; align-items: center; gap: 10px; }
  .aph-nav-logo {
    width: 36px; height: 36px;
    background: linear-gradient(135deg, var(--teal), #00a389);
    border-radius: 10px; display: flex; align-items: center; justify-content: center;
    box-shadow: 0 2px 10px rgba(0,201,167,0.35);
  }
  .aph-nav-wordmark { font-family: 'Playfair Display', serif; font-size: 19px; font-weight: 700; color: #fff; letter-spacing: -0.3px; }
  .aph-nav-wordmark em { color: var(--teal); font-style: normal; }
  .aph-nav-badge { background: rgba(99,102,241,0.22); border: 1px solid rgba(99,102,241,0.35); color: #a5b4fc; border-radius: 999px; padding: 3px 12px; font-size: 11px; font-weight: 700; margin-left: 6px; text-transform: uppercase; letter-spacing: 0.5px; }
  .aph-nav-right { display: flex; align-items: center; gap: 8px; }
  .aph-nav-btn { border-radius: 8px; padding: 7px 16px; font-size: 13px; font-weight: 500; cursor: pointer; font-family: 'Outfit', sans-serif; transition: all 0.2s; border: none; }
  .aph-nav-btn.outline { background: transparent; border: 1px solid rgba(255,255,255,0.16); color: rgba(255,255,255,0.65); }
  .aph-nav-btn.outline:hover { border-color: rgba(255,255,255,0.35); color: #fff; background: rgba(255,255,255,0.06); }

  /* ── Header strip ── */
  .aph-header-strip {
    background: var(--navy); padding: 28px 32px 36px;
    position: relative; overflow: hidden;
  }
  .aph-header-strip::before {
    content: ''; position: absolute; inset: 0;
    background-image: linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
    background-size: 48px 48px; pointer-events: none;
  }
  .aph-header-blob {
    position: absolute; top: -50px; right: -50px;
    width: 220px; height: 220px; border-radius: 50%;
    background: radial-gradient(circle, rgba(0,201,167,0.14) 0%, transparent 70%);
    pointer-events: none;
  }
  .aph-header-inner { max-width: 1160px; margin: 0 auto; position: relative; z-index: 1; }
  .aph-page-title { font-family: 'Playfair Display', serif; font-size: 30px; font-weight: 800; color: #fff; letter-spacing: -0.5px; margin-bottom: 5px; }
  .aph-page-title em { color: var(--teal); font-style: normal; }
  .aph-page-sub { color: rgba(255,255,255,0.38); font-size: 14px; font-weight: 300; }

  /* ── Main ── */
  .aph-main { max-width: 1160px; margin: 0 auto; padding: 32px; }

  /* Summary chips */
  .aph-summary { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 28px; }
  .aph-chip {
    background: #fff; border: 1px solid var(--border);
    border-radius: 14px; padding: 16px 20px;
    box-shadow: var(--card-shadow); min-width: 140px;
    cursor: pointer; transition: all 0.2s;
  }
  .aph-chip:hover { transform: translateY(-1px); box-shadow: var(--card-hover); }
  .aph-chip-label { font-size: 11px; font-weight: 600; color: var(--slate); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px; }
  .aph-chip-value { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 800; color: var(--navy); transition: color 0.2s; }
  .aph-chip-value.active { color: var(--teal); }

  /* Tabs */
  .aph-tabs {
    display: flex; gap: 4px;
    background: #fff; border: 1px solid var(--border);
    border-radius: 13px; padding: 4px; margin-bottom: 28px;
    width: fit-content; box-shadow: var(--card-shadow);
  }
  .aph-tab {
    padding: 9px 22px; border-radius: 10px; border: none;
    background: transparent; font-family: 'Outfit', sans-serif;
    font-size: 13px; font-weight: 500; color: var(--slate);
    cursor: pointer; transition: all 0.18s;
    display: flex; align-items: center; gap: 6px;
  }
  .aph-tab:hover { background: var(--off-white); color: var(--navy); }
  .aph-tab.active {
    background: var(--navy); color: #fff;
    box-shadow: 0 2px 10px rgba(10,22,40,0.25);
  }

  /* Error */
  .aph-error { background: #FFF5F5; border: 1px solid #FCC; color: #C53030; border-radius: 10px; padding: 12px 16px; font-size: 14px; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }

  /* Empty state */
  .aph-empty { background: #fff; border: 1px solid var(--border); border-radius: 18px; padding: 64px 24px; text-align: center; box-shadow: var(--card-shadow); }
  .aph-empty-icon { font-size: 44px; margin-bottom: 14px; }
  .aph-empty-title { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: var(--navy); margin-bottom: 7px; }
  .aph-empty-sub { color: var(--slate); font-size: 14px; font-weight: 300; }

  /* Cards grid */
  .aph-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 16px; }

  .aph-card {
    background: #fff; border: 1px solid var(--border); border-radius: 18px;
    overflow: hidden; box-shadow: var(--card-shadow); transition: box-shadow 0.2s, transform 0.2s;
  }
  .aph-card:hover { box-shadow: var(--card-hover); transform: translateY(-1px); }
  .aph-card-top-accent { height: 3px; background: linear-gradient(90deg, var(--teal), #00a389); }

  /* Card header */
  .aph-card-head {
    padding: 18px 20px 14px; border-bottom: 1px solid var(--border);
    display: flex; justify-content: space-between; align-items: flex-start; background: #FAFBFD;
  }
  .aph-card-title { font-family: 'Playfair Display', serif; font-size: 15px; font-weight: 700; color: var(--navy); margin-bottom: 3px; }
  .aph-card-email { font-size: 12px; color: var(--slate); font-weight: 300; }

  /* Status badge */
  .aph-badge { display: inline-flex; align-items: center; gap: 5px; padding: 5px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; border: 1px solid; }
  .aph-badge-pending  { background: #FEF9C3; color: #854D0E; border-color: #FDE68A; }
  .aph-badge-active   { background: #DCFCE7; color: #166534; border-color: #BBF7D0; }
  .aph-badge-rejected { background: #FEE2E2; color: #991B1B; border-color: #FECACA; }

  /* Card body */
  .aph-card-body { padding: 16px 20px; }
  .aph-info-row { display: flex; gap: 8px; align-items: baseline; margin-bottom: 9px; }
  .aph-info-row:last-child { margin-bottom: 0; }
  .aph-info-label { font-size: 11px; font-weight: 600; color: var(--slate); text-transform: uppercase; letter-spacing: 0.4px; min-width: 66px; }
  .aph-info-value { font-size: 13px; color: var(--navy); font-weight: 400; flex: 1; word-break: break-all; }
  .aph-link { color: #2563EB; text-decoration: none; font-size: 12px; font-weight: 600; display: inline-flex; align-items: center; gap: 3px; }
  .aph-link:hover { text-decoration: underline; }

  /* Card footer */
  .aph-card-foot { display: flex; gap: 8px; flex-wrap: wrap; padding: 14px 20px; border-top: 1px solid var(--border); background: #F8F9FC; }

  /* Buttons */
  .aph-btn { border: none; border-radius: 10px; padding: 9px 18px; font-family: 'Outfit', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.18s; display: inline-flex; align-items: center; gap: 6px; }
  .aph-btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .aph-btn.success { background: #DCFCE7; color: #166534; border: 1px solid #BBF7D0; }
  .aph-btn.success:hover:not(:disabled) { background: #BBF7D0; box-shadow: 0 2px 8px rgba(22,101,52,0.15); }
  .aph-btn.danger  { background: #FEE2E2; color: #991B1B; border: 1px solid #FECACA; }
  .aph-btn.danger:hover:not(:disabled)  { background: #FECACA; box-shadow: 0 2px 8px rgba(153,27,27,0.12); }

  /* Skeleton */
  .aph-skel { background: linear-gradient(90deg, #e8edf5 25%, #f5f7fc 50%, #e8edf5 75%); background-size: 200% 100%; animation: aphSkel 1.4s infinite; border-radius: 8px; }
  @keyframes aphSkel { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

  @media (max-width: 600px) {
    .aph-main { padding: 20px 16px; }
    .aph-nav { padding: 0 16px; }
    .aph-header-strip { padding: 20px 16px 28px; }
    .aph-grid { grid-template-columns: 1fr; }
    .aph-tabs { width: 100%; }
    .aph-tab { flex: 1; justify-content: center; }
  }
`;

const PILL_SVG = (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <rect x="2" y="7" width="16" height="6" rx="3" fill="rgba(255,255,255,0.9)"/>
    <rect x="2" y="7" width="8" height="6" rx="3" fill="rgba(255,255,255,0.4)"/>
  </svg>
);

const TABS = [
  { key: "pending",  icon: "⏳", label: "Pending"  },
  { key: "active",   icon: "✅", label: "Approved" },
  { key: "rejected", icon: "❌", label: "Rejected" },
];

const EMPTY_MSGS = {
  pending:  { icon: "🎉", title: "No pending applications", sub: "All pharmacy applications have been reviewed." },
  active:   { icon: "🏪", title: "No active pharmacies",    sub: "No pharmacies are currently approved."        },
  rejected: { icon: "📋", title: "No rejected pharmacies",  sub: "No pharmacies have been rejected."            },
};

function StatusBadge({ status }) {
  const map = { pending: ["⏳", "Pending"], active: ["✅", "Active"], rejected: ["❌", "Rejected"] };
  const [icon, label] = map[status] || ["●", status];
  return <span className={`aph-badge aph-badge-${status || "pending"}`}>{icon} {label}</span>;
}

function AdminPharmacy() {
  const navigate = useNavigate();
  const [tab, setTab]               = useState("pending");
  const [pharmacies, setPharmacies] = useState([]);
  const [counts, setCounts]         = useState({ pending: 0, active: 0, rejected: 0 });
  const [error, setError]           = useState("");
  const [loading, setLoading]       = useState(true);
  const [acting, setActing]         = useState({});

  if (!document.getElementById("mf-aph-css")) {
    const el = document.createElement("style");
    el.id = "mf-aph-css";
    el.textContent = styles;
    document.head.appendChild(el);
  }

  const fetchPharmacies = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `http://localhost:5000/api/admin/pharmacies?status=${tab}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = res.data || [];
      setPharmacies(data);
      setCounts((prev) => ({ ...prev, [tab]: data.length }));
      setError("");
    } catch {
      setPharmacies([]);
      setError("Failed to load pharmacies.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPharmacies(); }, [tab]); // eslint-disable-line

  const updateStatus = async (id, status) => {
    setActing((p) => ({ ...p, [id + status]: true }));
    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `http://localhost:5000/api/admin/pharmacy-status/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchPharmacies();
    } catch {
      alert("Action failed. Please try again.");
    } finally {
      setActing((p) => ({ ...p, [id + status]: false }));
    }
  };

  const em = EMPTY_MSGS[tab] || EMPTY_MSGS.pending;

  return (
    <div className="aph-wrap">
      <nav className="aph-nav">
        <div className="aph-nav-brand">
          <div className="aph-nav-logo">{PILL_SVG}</div>
          <span className="aph-nav-wordmark">Medi<em>Flow</em></span>
          <span className="aph-nav-badge">Admin</span>
        </div>
        <div className="aph-nav-right">
          <button className="aph-nav-btn outline" onClick={() => navigate("/admin-dashboard")}>← Dashboard</button>
        </div>
      </nav>

      {/* Header strip */}
      <div className="aph-header-strip">
        <div className="aph-header-blob" />
        <div className="aph-header-inner">
          <h1 className="aph-page-title">Pharmacy <em>Partners</em></h1>
          <p className="aph-page-sub">Review applications and manage pharmacy partner status.</p>
        </div>
      </div>

      <main className="aph-main">
        {/* Summary chips */}
        <div className="aph-summary">
          {TABS.map((t) => (
            <div className="aph-chip" key={t.key} onClick={() => setTab(t.key)}>
              <p className="aph-chip-label">{t.icon} {t.label}</p>
              <p className={`aph-chip-value${tab === t.key ? " active" : ""}`}>
                {loading && tab === t.key ? "—" : (counts[t.key] ?? "—")}
              </p>
            </div>
          ))}
        </div>

        {error && <div className="aph-error">⚠️ {error}</div>}

        {/* Tabs */}
        <div className="aph-tabs">
          {TABS.map((t) => (
            <button key={t.key} className={`aph-tab${tab === t.key ? " active" : ""}`} onClick={() => setTab(t.key)}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Loading skeleton */}
        {loading ? (
          <div className="aph-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="aph-card" style={{ padding: 24 }}>
                <div className="aph-skel" style={{ height: 15, width: "55%", marginBottom: 10 }} />
                <div className="aph-skel" style={{ height: 11, width: "40%", marginBottom: 18 }} />
                <div className="aph-skel" style={{ height: 10, width: "80%", marginBottom: 8 }} />
                <div className="aph-skel" style={{ height: 10, width: "65%" }} />
              </div>
            ))}
          </div>
        ) : pharmacies.length === 0 ? (
          <div className="aph-empty">
            <div className="aph-empty-icon">{em.icon}</div>
            <p className="aph-empty-title">{em.title}</p>
            <p className="aph-empty-sub">{em.sub}</p>
          </div>
        ) : (
          <div className="aph-grid">
            {pharmacies.map((p) => (
              <div className="aph-card" key={p._id}>
                <div className="aph-card-top-accent" />
                {/* Header */}
                <div className="aph-card-head">
                  <div>
                    <p className="aph-card-title">{p.name}</p>
                    <p className="aph-card-email">{p.email}</p>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
                {/* Body */}
                <div className="aph-card-body">
                  <div className="aph-info-row">
                    <span className="aph-info-label">License</span>
                    <span className="aph-info-value">{p.licenseNumber || "—"}</span>
                  </div>
                  {p.phone && (
                    <div className="aph-info-row">
                      <span className="aph-info-label">Phone</span>
                      <span className="aph-info-value">{p.phone}</span>
                    </div>
                  )}
                  {p.address && (
                    <div className="aph-info-row">
                      <span className="aph-info-label">Address</span>
                      <span className="aph-info-value">{p.address}</span>
                    </div>
                  )}
                  {p.licenseFile && (
                    <div className="aph-info-row">
                      <span className="aph-info-label">File</span>
                      <a href={p.licenseFile} target="_blank" rel="noreferrer" className="aph-link">
                        📄 View License ↗
                      </a>
                    </div>
                  )}
                </div>
                {/* Footer */}
                <div className="aph-card-foot">
                  {(tab === "pending" || tab === "rejected") && (
                    <button
                      className="aph-btn success"
                      onClick={() => updateStatus(p._id, "active")}
                      disabled={acting[p._id + "active"]}
                    >
                      ✅ {acting[p._id + "active"] ? "Approving…" : "Approve"}
                    </button>
                  )}
                  {(tab === "pending" || tab === "active") && (
                    <button
                      className="aph-btn danger"
                      onClick={() => updateStatus(p._id, "rejected")}
                      disabled={acting[p._id + "rejected"]}
                    >
                      ❌ {acting[p._id + "rejected"] ? "Rejecting…" : "Reject"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminPharmacy;