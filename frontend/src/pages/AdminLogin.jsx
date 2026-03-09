import React, { useState } from "react";
import axios from "axios";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,800;1,700&family=Outfit:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy: #0A1628;
    --teal: #00C9A7;
    --off-white: #F7F9FC;
    --slate: #8A95A8;
  }

  .al-wrap {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--navy);
    font-family: 'Outfit', sans-serif;
    position: relative;
    overflow: hidden;
    padding: 24px;
  }

  /* Background grid */
  .al-grid-bg {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
    background-size: 48px 48px;
    pointer-events: none;
  }

  /* Ambient glows */
  .al-glow1 {
    position: absolute; top: -120px; right: -120px;
    width: 500px; height: 500px; border-radius: 50%;
    background: radial-gradient(circle, rgba(0,201,167,0.12) 0%, transparent 65%);
    pointer-events: none;
  }
  .al-glow2 {
    position: absolute; bottom: -100px; left: -80px;
    width: 400px; height: 400px; border-radius: 50%;
    background: radial-gradient(circle, rgba(99,102,241,0.10) 0%, transparent 65%);
    pointer-events: none;
  }

  /* Card */
  .al-card {
    width: 100%; max-width: 430px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.10);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border-radius: 24px;
    padding: 48px 44px;
    position: relative;
    z-index: 1;
  }
  .al-card::before {
    content: '';
    position: absolute; top: 0; left: 32px; right: 32px;
    height: 3px;
    background: linear-gradient(90deg, transparent, var(--teal), transparent);
    border-radius: 0 0 4px 4px;
  }

  /* Brand */
  .al-brand { display: flex; align-items: center; gap: 10px; margin-bottom: 36px; }
  .al-brand-logo {
    width: 42px; height: 42px;
    background: linear-gradient(135deg, var(--teal), #00a389);
    border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 16px rgba(0,201,167,0.4);
  }
  .al-brand-name {
    font-family: 'Playfair Display', serif;
    font-size: 21px; font-weight: 700; color: #fff; letter-spacing: -0.3px;
  }
  .al-brand-name em { color: var(--teal); font-style: normal; }

  /* Badge */
  .al-badge {
    display: inline-flex; align-items: center; gap: 7px;
    background: rgba(99,102,241,0.15);
    border: 1px solid rgba(99,102,241,0.28);
    color: #a5b4fc;
    border-radius: 999px; padding: 5px 14px;
    font-size: 12px; font-weight: 600; margin-bottom: 18px;
    letter-spacing: 0.3px;
  }

  .al-title {
    font-family: 'Playfair Display', serif;
    font-size: 28px; font-weight: 800; color: #fff;
    margin-bottom: 5px; letter-spacing: -0.5px;
  }
  .al-sub {
    color: rgba(255,255,255,0.38);
    font-size: 14px; margin-bottom: 32px; font-weight: 300;
  }

  /* Fields */
  .al-field { margin-bottom: 16px; }
  .al-label {
    font-size: 13px; font-weight: 500;
    color: rgba(255,255,255,0.55);
    margin-bottom: 7px; display: block;
  }
  .al-input-wrap { position: relative; }
  .al-input-icon {
    position: absolute; left: 14px; top: 50%;
    transform: translateY(-50%); pointer-events: none;
    display: flex; align-items: center;
  }
  .al-input {
    width: 100%;
    border: 1.5px solid rgba(255,255,255,0.10);
    border-radius: 11px;
    padding: 13px 14px 13px 44px;
    font-size: 15px; color: #fff; outline: none;
    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
    background: rgba(255,255,255,0.06);
    font-family: 'Outfit', sans-serif;
  }
  .al-input::placeholder { color: rgba(255,255,255,0.22); }
  .al-input:focus {
    border-color: var(--teal);
    background: rgba(255,255,255,0.09);
    box-shadow: 0 0 0 3px rgba(0,201,167,0.15);
  }

  /* Error */
  .al-error {
    background: rgba(239,68,68,0.12);
    border: 1px solid rgba(239,68,68,0.25);
    color: #fca5a5;
    border-radius: 9px; padding: 11px 14px;
    font-size: 13px; margin-bottom: 14px;
    display: flex; align-items: center; gap: 8px;
  }

  /* Button */
  .al-btn {
    width: 100%; padding: 14px; border-radius: 11px;
    border: none;
    background: linear-gradient(135deg, var(--teal), #00a389);
    color: #fff;
    font-size: 15px; font-weight: 600; cursor: pointer;
    transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
    font-family: 'Outfit', sans-serif; margin-top: 8px;
    box-shadow: 0 4px 18px rgba(0,201,167,0.35);
    letter-spacing: 0.2px;
  }
  .al-btn:hover { opacity: 0.92; transform: translateY(-1px); box-shadow: 0 6px 24px rgba(0,201,167,0.4); }
  .al-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

  /* Divider */
  .al-divider {
    display: flex; align-items: center; gap: 10px;
    margin: 22px 0; color: rgba(255,255,255,0.18); font-size: 12px;
  }
  .al-divider::before, .al-divider::after {
    content: ''; flex: 1; height: 1px;
    background: rgba(255,255,255,0.08);
  }

  /* Back link */
  .al-back {
    display: block; text-align: center;
    background: none; border: none; width: 100%;
    color: rgba(255,255,255,0.30); font-size: 13px;
    cursor: pointer; font-family: 'Outfit', sans-serif;
    transition: color 0.2s; padding: 8px 0;
  }
  .al-back:hover { color: rgba(255,255,255,0.60); }

  /* Security note */
  .al-security {
    display: flex; align-items: center; justify-content: center;
    gap: 6px; margin-top: 24px;
    color: rgba(255,255,255,0.20); font-size: 12px; font-weight: 300;
  }

  @media (max-width: 480px) {
    .al-card { padding: 32px 24px; border-radius: 16px; }
  }
`;

const PILL_SVG = (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <rect x="2" y="7" width="16" height="6" rx="3" fill="rgba(255,255,255,0.9)"/>
    <rect x="2" y="7" width="8" height="6" rx="3" fill="rgba(255,255,255,0.4)"/>
  </svg>
);

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  (() => {
    const existing = document.getElementById("mf-al-css-v2");
    if (existing) existing.remove();
    const el = document.createElement("style");
    el.id = "mf-al-css-v2";
    el.textContent = styles;
    document.head.appendChild(el);
  })()

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please fill in both fields.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
        role: "admin",
      });
      localStorage.setItem("token", res.data.token);
      window.location.href = "/admin-dashboard";
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="al-wrap">
      <div className="al-grid-bg" />
      <div className="al-glow1" />
      <div className="al-glow2" />

      <div className="al-card">
        {/* Brand */}
        <div className="al-brand">
          <div className="al-brand-logo">{PILL_SVG}</div>
          <span className="al-brand-name">Medi<em>Flow</em></span>
        </div>

        {/* Badge */}
        <div className="al-badge">🔐 Admin Portal</div>

        <h2 className="al-title">Admin Sign In</h2>
        <p className="al-sub">Restricted access — authorized personnel only</p>

        {/* Error */}
        {error && <div className="al-error">⚠️ {error}</div>}

        {/* Email */}
        <div className="al-field">
          <label className="al-label">Admin Email</label>
          <div className="al-input-wrap">
            <span className="al-input-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2">
                <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 7 10-7"/>
              </svg>
            </span>
            <input
              className="al-input"
              type="email"
              placeholder="admin@mediflow.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        {/* Password */}
        <div className="al-field">
          <label className="al-label">Password</label>
          <div className="al-input-wrap">
            <span className="al-input-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </span>
            <input
              className="al-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            />
          </div>
        </div>

        {/* Sign In Button */}
        <button className="al-btn" onClick={handleLogin} disabled={loading}>
          {loading ? "Verifying credentials…" : "Sign In to Admin Panel"}
        </button>

        <div className="al-divider">or</div>

        <button className="al-back" onClick={() => (window.location.href = "/")}>
          ← Back to main login
        </button>

        <div className="al-security">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          Secured connection — all activity is logged
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;