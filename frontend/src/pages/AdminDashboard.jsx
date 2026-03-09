import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,800;1,700&family=Outfit:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy: #0A1628;
    --teal: #00C9A7;
    --teal-dim: rgba(0,201,167,0.12);
    --off-white: #F7F9FC;
    --slate: #8A95A8;
    --border: #DDE1EA;
    --card-shadow: 0 2px 16px rgba(10,22,40,0.07);
    --card-hover: 0 8px 32px rgba(10,22,40,0.12);
  }

  .ad-wrap {
    min-height: 100vh;
    background: var(--off-white);
    font-family: 'Outfit', sans-serif;
  }

  /* ── Navbar ── */
  .ad-nav {
    background: var(--navy);
    padding: 0 32px;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: sticky;
    top: 0;
    z-index: 100;
    box-shadow: 0 2px 20px rgba(10,22,40,0.22);
  }
  .ad-nav-brand { display: flex; align-items: center; gap: 10px; text-decoration: none; }
  .ad-nav-logo {
    width: 36px; height: 36px;
    background: linear-gradient(135deg, var(--teal), #00a389);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 2px 10px rgba(0,201,167,0.35);
  }
  .ad-nav-wordmark {
    font-family: 'Playfair Display', serif;
    font-size: 19px; font-weight: 700; color: #fff; letter-spacing: -0.3px;
  }
  .ad-nav-wordmark em { color: var(--teal); font-style: normal; }
  .ad-nav-badge {
    background: rgba(99,102,241,0.22);
    border: 1px solid rgba(99,102,241,0.35);
    color: #a5b4fc;
    border-radius: 999px; padding: 3px 12px;
    font-size: 11px; font-weight: 700;
    margin-left: 6px; letter-spacing: 0.5px;
    text-transform: uppercase;
  }
  .ad-nav-right { display: flex; align-items: center; gap: 10px; }
  .ad-nav-logout {
    background: transparent;
    border: 1px solid rgba(255,255,255,0.16);
    color: rgba(255,255,255,0.65);
    border-radius: 8px; padding: 7px 16px;
    font-size: 13px; font-weight: 500;
    cursor: pointer; font-family: 'Outfit', sans-serif;
    transition: all 0.2s;
  }
  .ad-nav-logout:hover { border-color: rgba(255,255,255,0.35); color: #fff; background: rgba(255,255,255,0.06); }

  /* ── Hero Banner ── */
  .ad-hero {
    background: var(--navy);
    padding: 40px 32px;
    position: relative;
    overflow: hidden;
  }
  .ad-hero::before {
    content: '';
    position: absolute; inset: 0;
    background-image: linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
    background-size: 48px 48px;
    pointer-events: none;
  }
  .ad-hero-blob1 {
    position: absolute; top: -60px; right: -60px;
    width: 280px; height: 280px; border-radius: 50%;
    background: radial-gradient(circle, rgba(0,201,167,0.15) 0%, transparent 70%);
    pointer-events: none;
  }
  .ad-hero-blob2 {
    position: absolute; bottom: -40px; left: 10%;
    width: 200px; height: 200px; border-radius: 50%;
    background: radial-gradient(circle, rgba(99,102,241,0.10) 0%, transparent 70%);
    pointer-events: none;
  }
  .ad-hero-inner { max-width: 1160px; margin: 0 auto; position: relative; z-index: 1; }
  .ad-hero-eyebrow {
    display: inline-flex; align-items: center; gap: 7px;
    background: rgba(0,201,167,0.12); border: 1px solid rgba(0,201,167,0.25);
    color: var(--teal); border-radius: 999px; padding: 5px 14px;
    font-size: 12px; font-weight: 600; margin-bottom: 14px;
    letter-spacing: 0.3px;
  }
  .ad-hero-pulse {
    width: 7px; height: 7px; border-radius: 50%;
    background: var(--teal);
    animation: adPulse 2s infinite;
  }
  @keyframes adPulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.5; transform: scale(0.8); }
  }
  .ad-hero-title {
    font-family: 'Playfair Display', serif;
    font-size: 34px; font-weight: 800; color: #fff;
    letter-spacing: -0.5px; margin-bottom: 6px; line-height: 1.15;
  }
  .ad-hero-title em { color: var(--teal); font-style: normal; }
  .ad-hero-sub { color: rgba(255,255,255,0.45); font-size: 14px; font-weight: 300; }

  /* ── Main Content ── */
  .ad-main { max-width: 1160px; margin: 0 auto; padding: 36px 32px; }

  /* Stats Grid */
  .ad-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
    gap: 14px;
    margin-bottom: 40px;
  }
  .ad-stat {
    background: #fff;
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 22px 20px;
    box-shadow: var(--card-shadow);
    transition: transform 0.2s, box-shadow 0.2s;
  }
  .ad-stat:hover { transform: translateY(-2px); box-shadow: var(--card-hover); }
  .ad-stat-icon {
    width: 42px; height: 42px;
    border-radius: 11px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px; margin-bottom: 14px;
  }
  .ad-stat-label {
    font-size: 11px; font-weight: 600; color: var(--slate);
    text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 5px;
  }
  .ad-stat-value {
    font-family: 'Playfair Display', serif;
    font-size: 32px; font-weight: 800; color: var(--navy); line-height: 1;
  }
  .ad-stat-sub { font-size: 12px; color: var(--slate); margin-top: 5px; font-weight: 300; }

  /* Skeleton */
  .ad-skeleton {
    background: linear-gradient(90deg, #e8edf5 25%, #f5f7fc 50%, #e8edf5 75%);
    background-size: 200% 100%;
    animation: adSkel 1.4s infinite;
    border-radius: 8px;
  }
  @keyframes adSkel {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }

  /* Section label */
  .ad-section-label {
    font-family: 'Playfair Display', serif;
    font-size: 20px; font-weight: 700; color: var(--navy);
    letter-spacing: -0.3px; margin-bottom: 18px;
    display: flex; align-items: center; gap: 10px;
  }
  .ad-section-label::after {
    content: ''; flex: 1; height: 1px;
    background: linear-gradient(90deg, var(--border), transparent);
  }

  /* Nav Cards Grid */
  .ad-nav-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 16px;
  }
  .ad-nav-card {
    background: #fff;
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 24px;
    cursor: pointer;
    transition: all 0.22s;
    display: flex;
    align-items: flex-start;
    gap: 16px;
    box-shadow: var(--card-shadow);
    text-align: left;
    font-family: 'Outfit', sans-serif;
    position: relative;
    overflow: hidden;
  }
  .ad-nav-card::before {
    content: '';
    position: absolute; top: 0; left: 0; right: 0;
    height: 3px;
    background: linear-gradient(90deg, var(--teal), #00a389);
    transform: scaleX(0); transform-origin: left;
    transition: transform 0.3s;
  }
  .ad-nav-card:hover {
    border-color: rgba(0,201,167,0.3);
    transform: translateY(-2px);
    box-shadow: var(--card-hover);
  }
  .ad-nav-card:hover::before { transform: scaleX(1); }
  .ad-nav-card-icon {
    width: 50px; height: 50px; min-width: 50px;
    border-radius: 13px;
    display: flex; align-items: center; justify-content: center;
    font-size: 22px;
  }
  .ad-nav-card-title {
    font-family: 'Playfair Display', serif;
    font-size: 16px; font-weight: 700; color: var(--navy);
    margin-bottom: 5px;
  }
  .ad-nav-card-desc { font-size: 13px; color: var(--slate); line-height: 1.55; font-weight: 300; }
  .ad-nav-card-arrow {
    margin-left: auto;
    color: var(--border);
    font-size: 20px;
    align-self: center;
    transition: transform 0.2s, color 0.2s;
    min-width: 20px;
  }
  .ad-nav-card:hover .ad-nav-card-arrow { transform: translateX(4px); color: var(--teal); }

  /* Error */
  .ad-error {
    background: #FFF5F5; border: 1px solid #FCC;
    color: #C53030; border-radius: 10px;
    padding: 12px 16px; font-size: 14px; margin-bottom: 24px;
  }

  @media (max-width: 768px) {
    .ad-main { padding: 24px 16px; }
    .ad-nav { padding: 0 16px; }
    .ad-hero { padding: 28px 16px; }
    .ad-hero-title { font-size: 26px; }
  }
`;

const PILL_SVG = (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <rect x="2" y="7" width="16" height="6" rx="3" fill="rgba(255,255,255,0.9)"/>
    <rect x="2" y="7" width="8" height="6" rx="3" fill="rgba(255,255,255,0.4)"/>
  </svg>
);

const SECTIONS = [
  {
    icon: "🏪", title: "Pharmacies",
    desc: "Review applications, approve or reject pharmacy registrations.",
    color: "#EFF6FF", route: "/admin-dashboard/pharmacy",
  },
  {
    icon: "🔍", title: "Manual Review",
    desc: "Review prescriptions that failed AI verification and need manual check.",
    color: "#FFFBEB", route: "/admin-dashboard/manual-review",
  },
  {
    icon: "📦", title: "All Orders",
    desc: "View and manage all patient medicine delivery orders.",
    color: "#F0FDF4", route: "/admin-dashboard/orders",
  },
];

function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  if (!document.getElementById("mf-ad-css")) {
    const el = document.createElement("style");
    el.id = "mf-ad-css";
    el.textContent = styles;
    document.head.appendChild(el);
  }

  useEffect(() => {
    const token = localStorage.getItem("token");
    axios
      .get("http://localhost:5000/api/admin/stats", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((r) => setStats(r.data))
      .catch(() => setError("Failed to load admin statistics."));
  }, []);

  const logout = () => {
    localStorage.clear();
    window.location.href = "/admin-login";
  };

  const STAT_ITEMS = stats
    ? [
        { icon: "📋", label: "Total Prescriptions", value: stats.prescriptions,            bg: "#EFF6FF", sub: "All time"          },
        { icon: "✅", label: "AI Verified",          value: stats.aiVerifiedPrescriptions,  bg: "#F0FDF4", sub: "Auto-processed"    },
        { icon: "🔍", label: "Manual Review",        value: stats.manualReviewPrescriptions,bg: "#FFFBEB", sub: "Needs attention"   },
        { icon: "🏪", label: "Active Pharmacies",    value: stats.activePharmacies,         bg: "#FDF4FF", sub: "Verified partners" },
        { icon: "📦", label: "Total Orders",         value: stats.orders,                   bg: "#FFF7ED", sub: "All time"          },
        { icon: "🎉", label: "Completed",            value: stats.completedOrders,          bg: "#ECFDF5", sub: "Delivered"         },
      ]
    : null;

  return (
    <div className="ad-wrap">
      {/* Navbar */}
      <nav className="ad-nav">
        <div className="ad-nav-brand">
          <div className="ad-nav-logo">{PILL_SVG}</div>
          <span className="ad-nav-wordmark">Medi<em>Flow</em></span>
          <span className="ad-nav-badge">Admin</span>
        </div>
        <div className="ad-nav-right">
          <button className="ad-nav-logout" onClick={logout}>Sign Out</button>
        </div>
      </nav>

      {/* Hero */}
      <div className="ad-hero">
        <div className="ad-hero-blob1" />
        <div className="ad-hero-blob2" />
        <div className="ad-hero-inner">
          <div className="ad-hero-eyebrow">
            <span className="ad-hero-pulse" />
            Platform Overview
          </div>
          <h1 className="ad-hero-title">Admin <em>Dashboard</em></h1>
          <p className="ad-hero-sub">Manage the MediFlow platform — pharmacies, prescriptions & orders</p>
        </div>
      </div>

      <main className="ad-main">
        {error && <div className="ad-error">⚠️ {error}</div>}

        {/* Stats */}
        <div className="ad-stats">
          {STAT_ITEMS
            ? STAT_ITEMS.map((s) => (
                <div className="ad-stat" key={s.label}>
                  <div className="ad-stat-icon" style={{ background: s.bg }}>{s.icon}</div>
                  <p className="ad-stat-label">{s.label}</p>
                  <p className="ad-stat-value">{s.value ?? "—"}</p>
                  <p className="ad-stat-sub">{s.sub}</p>
                </div>
              ))
            : Array(6).fill(null).map((_, i) => (
                <div className="ad-stat" key={i}>
                  <div className="ad-skeleton" style={{ width: 42, height: 42, borderRadius: 11, marginBottom: 14 }} />
                  <div className="ad-skeleton" style={{ width: "60%", height: 11, marginBottom: 8 }} />
                  <div className="ad-skeleton" style={{ width: "40%", height: 28 }} />
                </div>
              ))}
        </div>

        {/* Nav Cards */}
        <p className="ad-section-label">Management Sections</p>
        <div className="ad-nav-grid">
          {SECTIONS.map((s) => (
            <button key={s.title} className="ad-nav-card" onClick={() => navigate(s.route)}>
              <div className="ad-nav-card-icon" style={{ background: s.color }}>{s.icon}</div>
              <div>
                <p className="ad-nav-card-title">{s.title}</p>
                <p className="ad-nav-card-desc">{s.desc}</p>
              </div>
              <span className="ad-nav-card-arrow">›</span>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;