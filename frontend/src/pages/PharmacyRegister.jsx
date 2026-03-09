import React, { useState, useEffect, useRef } from "react";
import axios from "axios";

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

  .phr-wrap {
    min-height: 100vh;
    display: flex;
    font-family: 'Outfit', sans-serif;
    background: var(--navy);
    overflow: hidden;
  }

  /* ════════════════════════════════
     LEFT — Brand + Carousel
  ════════════════════════════════ */
  .phr-left {
    flex: 1.1;
    position: relative;
    display: flex;
    flex-direction: column;
    padding: 44px 52px 36px;
    overflow: hidden;
    gap: 20px;
  }
  .phr-left::before {
    content: '';
    position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(0,201,167,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,201,167,0.04) 1px, transparent 1px);
    background-size: 48px 48px;
    pointer-events: none; z-index: 0;
  }
  .phr-blob {
    position: absolute; border-radius: 50%;
    filter: blur(90px); pointer-events: none;
    animation: phr-drift 14s ease-in-out infinite alternate; z-index: 0;
  }
  .phr-blob-1 {
    width: 360px; height: 360px;
    background: radial-gradient(circle, rgba(0,201,167,0.15) 0%, transparent 70%);
    top: -100px; right: -80px;
  }
  .phr-blob-2 {
    width: 240px; height: 240px;
    background: radial-gradient(circle, rgba(0,122,255,0.10) 0%, transparent 70%);
    bottom: 60px; left: -60px;
    animation-delay: -6s; animation-duration: 18s;
  }
  @keyframes phr-drift {
    from { transform: translate(0,0) scale(1); }
    to   { transform: translate(20px,28px) scale(1.07); }
  }

  .phr-brand {
    display: flex; align-items: center; gap: 13px;
    position: relative; z-index: 2; flex-shrink: 0;
  }
  .phr-brand-mark {
    width: 44px; height: 44px; border-radius: 13px;
    background: linear-gradient(135deg, var(--teal), #009f88);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 0 1px rgba(0,201,167,0.4), 0 6px 20px rgba(0,201,167,0.25);
  }
  .phr-brand-mark svg { width: 22px; height: 22px; }
  .phr-brand-name { font-family: 'Playfair Display', serif; font-size: 23px; font-weight: 700; color: var(--white); }
  .phr-brand-name em { font-style: normal; color: var(--teal); }

  .phr-hero { position: relative; z-index: 2; flex-shrink: 0; }
  .phr-tagline {
    display: inline-flex; align-items: center; gap: 8px;
    background: var(--teal-dim); border: 1px solid rgba(0,201,167,0.25);
    border-radius: 999px; padding: 5px 14px 5px 10px;
    font-size: 11px; font-weight: 700; color: var(--teal);
    letter-spacing: 0.6px; margin-bottom: 14px; text-transform: uppercase;
  }
  .phr-tagline-dot {
    width: 7px; height: 7px; background: var(--teal); border-radius: 50%;
    animation: phr-pulse 2s ease-in-out infinite;
  }
  @keyframes phr-pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.4; transform: scale(0.78); }
  }
  .phr-hero-title {
    font-family: 'Playfair Display', serif;
    font-size: 42px; font-weight: 700; color: var(--white);
    line-height: 1.08; letter-spacing: -1.5px; margin-bottom: 10px;
  }
  .phr-accent { color: var(--teal); }
  .phr-hero-sub {
    font-size: 14px; color: var(--slate);
    line-height: 1.7; max-width: 350px; font-weight: 300;
  }

  /* ════════════════════════════════
     CAROUSEL
  ════════════════════════════════ */
  .phr-carousel-wrap {
    position: relative; z-index: 2;
    flex: 1; display: flex; flex-direction: column;
    min-height: 0; gap: 14px;
  }
  .phr-slides {
    position: relative; flex: 1; min-height: 0;
    border-radius: 20px; overflow: hidden;
    box-shadow: 0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.07);
  }
  .phr-slide {
    position: absolute; inset: 0;
    opacity: 0; transition: opacity 0.75s ease; z-index: 0;
  }
  .phr-slide.active { opacity: 1; z-index: 1; }
  .phr-slide-bg {
    position: absolute; inset: 0;
    background-size: cover; background-position: center;
    transition: transform 5s ease; transform: scale(1.06);
  }
  .phr-slide.active .phr-slide-bg { transform: scale(1); }
  .phr-slide-overlay {
    position: absolute; inset: 0;
    background: linear-gradient(
      to bottom,
      rgba(10,22,40,0.05) 0%,
      rgba(10,22,40,0.12) 35%,
      rgba(10,22,40,0.86) 100%
    );
    z-index: 1;
  }
  .phr-slide-content {
    position: absolute; bottom: 0; left: 0; right: 0;
    z-index: 2; padding: 22px 24px;
  }
  .phr-slide-badge {
    display: inline-flex; align-items: center; gap: 7px;
    background: rgba(0,201,167,0.18); border: 1px solid rgba(0,201,167,0.35);
    border-radius: 999px; padding: 4px 12px 4px 8px;
    font-size: 10.5px; font-weight: 700; color: var(--teal);
    letter-spacing: 0.5px; text-transform: uppercase;
    margin-bottom: 9px; backdrop-filter: blur(6px);
  }
  .phr-slide-badge-dot {
    width: 6px; height: 6px; background: var(--teal);
    border-radius: 50%; flex-shrink: 0;
  }
  .phr-slide-title {
    font-family: 'Playfair Display', serif;
    font-size: 20px; font-weight: 700; color: #fff;
    margin-bottom: 6px; line-height: 1.2;
  }
  .phr-slide-desc {
    font-size: 13px; color: rgba(255,255,255,0.68);
    line-height: 1.6; font-weight: 300; max-width: 340px;
  }
  .phr-dots { display: flex; align-items: center; gap: 7px; justify-content: center; }
  .phr-dot {
    height: 4px; border-radius: 999px;
    background: rgba(255,255,255,0.22);
    transition: width 0.35s ease, background 0.35s ease;
    cursor: pointer; width: 18px; border: none; padding: 0; flex-shrink: 0;
  }
  .phr-dot.active { background: var(--teal); width: 34px; }

  .phr-left-foot {
    font-size: 11px; color: rgba(255,255,255,0.18);
    position: relative; z-index: 2; flex-shrink: 0;
  }

  /* ════════════════════════════════
     RIGHT — Register Form
  ════════════════════════════════ */
  .phr-right {
    flex: 0.9; background: var(--off-white);
    display: flex; align-items: flex-start; justify-content: center;
    padding: 40px 32px; overflow-y: auto; position: relative;
  }
  .phr-right::before {
    content: ''; position: absolute;
    top: 0; left: 0; right: 0; height: 4px;
    background: linear-gradient(90deg, var(--teal), #007AFF);
  }
  .phr-card {
    width: 100%; max-width: 480px;
    animation: phr-fadein 0.5s 0.15s ease both; margin: auto 0;
  }
  @keyframes phr-fadein {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .phr-card-eyebrow { font-size: 11px; font-weight: 700; color: var(--teal); text-transform: uppercase; letter-spacing: 1.1px; margin-bottom: 8px; }
  .phr-card-title { font-family: 'Playfair Display', serif; font-size: 30px; font-weight: 700; color: var(--navy); letter-spacing: -0.5px; line-height: 1.15; margin-bottom: 5px; }
  .phr-card-sub { font-size: 14px; color: var(--slate); font-weight: 300; margin-bottom: 22px; }

  .phr-notice {
    background: #FFFBEB; border: 1px solid #FCD34D; color: #92400E;
    border-radius: 12px; padding: 12px 16px; font-size: 13px; font-weight: 500;
    margin-bottom: 24px; display: flex; gap: 9px; align-items: flex-start; line-height: 1.5;
  }
  .phr-section-label {
    font-size: 11px; font-weight: 700; color: var(--slate);
    text-transform: uppercase; letter-spacing: 0.8px; margin: 22px 0 16px;
    display: flex; align-items: center; gap: 8px;
  }
  .phr-section-label::after { content: ''; flex: 1; height: 1px; background: #DDE1EA; }
  .phr-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .phr-field { margin-bottom: 14px; }
  .phr-label { font-size: 13px; font-weight: 600; color: var(--navy); margin-bottom: 7px; display: block; }
  .phr-input-wrap { position: relative; }
  .phr-input-icon {
    position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
    color: #B0B8C8; width: 17px; height: 17px; pointer-events: none;
    font-size: 15px; display: flex; align-items: center;
  }
  .phr-input {
    width: 100%; border: 1.5px solid #DDE1EA; border-radius: 11px;
    padding: 12px 14px 12px 42px; font-size: 15px; color: var(--navy); outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    background: var(--white); font-family: 'Outfit', sans-serif;
  }
  .phr-input:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(0,201,167,0.13); }
  .phr-input::placeholder { color: #B8C0CE; }
  .phr-file-label {
    display: flex; align-items: center; gap: 13px;
    border: 1.5px dashed #C8D0E0; border-radius: 12px;
    padding: 16px 18px; cursor: pointer;
    transition: border-color 0.2s, background 0.2s; background: var(--off-white);
  }
  .phr-file-label:hover, .phr-file-label.has-file { border-color: var(--teal); background: #F0FDF9; }
  .phr-file-icon { font-size: 26px; }
  .phr-file-main { font-weight: 600; font-size: 14px; color: var(--navy); margin-bottom: 2px; }
  .phr-file-sub  { font-size: 12px; color: var(--slate); }
  .phr-file-badge { margin-left: auto; background: #F0FDF9; color: #0D9373; border: 1px solid #99F6E4; border-radius: 7px; padding: 3px 9px; font-size: 11px; font-weight: 700; }
  .phr-error { display: flex; align-items: center; gap: 9px; background: #FFF5F5; border: 1px solid #FCC; color: #C53030; border-radius: 10px; padding: 11px 14px; font-size: 13.5px; margin-bottom: 14px; font-weight: 500; }
  .phr-btn {
    width: 100%; padding: 14px; border-radius: 11px; border: none;
    background: linear-gradient(135deg, var(--navy), #1e3a6e); color: var(--white);
    font-size: 15.5px; font-weight: 700; cursor: pointer;
    transition: transform 0.15s, box-shadow 0.2s; font-family: 'Outfit', sans-serif;
    margin-top: 8px; box-shadow: 0 4px 20px rgba(10,22,40,0.22);
    display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .phr-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 28px rgba(10,22,40,0.3); }
  .phr-btn:disabled { opacity: 0.6; cursor: not-allowed; }
  .phr-signin-row { text-align: center; margin-top: 18px; font-size: 13px; color: var(--slate); }
  .phr-signin-link { background: none; border: none; color: var(--teal); font-weight: 700; cursor: pointer; font-family: 'Outfit', sans-serif; font-size: 13px; margin-left: 4px; }
  .phr-trust { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 22px; padding-top: 18px; border-top: 1px solid #DDE1EA; flex-wrap: wrap; }
  .phr-trust-item { display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #A0AABE; font-weight: 500; }

  @media (max-width: 900px) {
    .phr-left { display: none; }
    .phr-right { background: var(--navy); padding: 0; align-items: stretch; }
    .phr-right::before { display: none; }
    .phr-card { background: var(--white); border-radius: 0 0 28px 28px; padding: 36px 24px 28px; max-width: 100%; animation: none; }
  }
  @media (max-width: 600px) { .phr-right { padding: 20px; } .phr-grid2 { grid-template-columns: 1fr; } }
`;

/* SVG Icons */
const IconPill   = () => <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/></svg>;
const IconShield = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{width:13,height:13}}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
const IconCheck  = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{width:13,height:13}}><polyline points="20 6 9 17 4 12"/></svg>;
const IconClock  = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{width:13,height:13}}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;

/* Slides — image chosen to visually match each feature */
const slides = [
  {
    id: 0,
    // Doctor writing / reviewing a prescription
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900&q=80",
    badge: "Prescriptions",
    title: "Receive Prescriptions",
    desc: "Get AI-extracted medicine lists instantly — no manual reading, no errors, just verified orders ready to fulfil.",
  },
  {
    id: 1,
    // Calculator, coins — pricing / finance concept
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=900&q=80",
    badge: "Pricing",
    title: "Competitive Pricing",
    desc: "Set your own prices and delivery times. Stay competitive and attract more patients in your area.",
  },
  {
    id: 2,
    // Delivery person handing over a parcel
    image: "https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=900&q=80",
    badge: "Orders",
    title: "Order Management",
    desc: "Track and update orders in real time — from confirmation to doorstep delivery with live status updates.",
  },
  {
    id: 3,
    // Pharmacy shelves lined with medicine boxes
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=900&q=80",
    badge: "Inventory",
    title: "Inventory Control",
    desc: "Manage your medicine stock easily — get low-stock alerts and keep your catalogue always up to date.",
  },
];

function PharmacyRegister() {
  const [form, setForm] = useState({
    name: "", email: "", password: "", address: "", licenseNumber: "",
  });
  const [licenseFile, setLicenseFile]   = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError]               = useState("");
  const [activeSlide, setActiveSlide]   = useState(0);
  const timerRef = useRef(null);

  if (!document.getElementById("mf-phr-css")) {
    const el = document.createElement("style");
    el.id = "mf-phr-css";
    el.textContent = styles;
    document.head.appendChild(el);
  }

  const startTimer = () => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
  };

  useEffect(() => {
    startTimer();
    return () => clearInterval(timerRef.current);
  }, []); // eslint-disable-line

  const goTo = (i) => { setActiveSlide(i); startTimer(); };
  const set  = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password || !form.address || !form.licenseNumber || !licenseFile) {
      setError("All fields including the license document are required.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    const formData = new FormData();
    Object.entries({ ...form, role: "pharmacy" }).forEach(([k, v]) => formData.append(k, v));
    formData.append("licenseFile", licenseFile);
    try {
      await axios.post("http://localhost:5000/api/auth/register", formData);
      alert("Registration submitted. Your account will be reviewed and activated by an admin.");
      window.location.href = "/";
    } catch (err) {
      setError(err?.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="phr-wrap">

      {/* ════════ LEFT ════════ */}
      <div className="phr-left">
        <div className="phr-blob phr-blob-1" />
        <div className="phr-blob phr-blob-2" />

        {/* Brand */}
        <div className="phr-brand">
          <div className="phr-brand-mark"><IconPill /></div>
          <span className="phr-brand-name">Medi<em>Flow</em></span>
        </div>

        {/* Hero */}
        <div className="phr-hero">
          <div className="phr-tagline">
            <span className="phr-tagline-dot" /> Pharmacy Partner
          </div>
          <h1 className="phr-hero-title">
            Reach more<br />patients,<br />
            <span className="phr-accent">digitally.</span>
          </h1>
          <p className="phr-hero-sub">
            Join our verified pharmacy network and receive prescription orders directly from patients in your area.
          </p>
        </div>

        {/* ── Auto-scrolling Carousel ── */}
        <div className="phr-carousel-wrap">
          <div className="phr-slides">
            {slides.map((s, i) => (
              <div key={s.id} className={`phr-slide${i === activeSlide ? " active" : ""}`}>
                <div className="phr-slide-bg" style={{ backgroundImage: `url(${s.image})` }} />
                <div className="phr-slide-overlay" />
                <div className="phr-slide-content">
                  <div className="phr-slide-badge">
                    <span className="phr-slide-badge-dot" />{s.badge}
                  </div>
                  <div className="phr-slide-title">{s.title}</div>
                  <div className="phr-slide-desc">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Progress dots */}
          <div className="phr-dots">
            {slides.map((_, i) => (
              <button
                key={i}
                className={`phr-dot${i === activeSlide ? " active" : ""}`}
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>

        <p className="phr-left-foot">© 2025 MediFlow Health Platform · All rights reserved</p>
      </div>

      {/* ════════ RIGHT ════════ */}
      <div className="phr-right">
        <div className="phr-card">
          <div className="phr-card-eyebrow">Pharmacy Onboarding</div>
          <h2 className="phr-card-title">Register Pharmacy</h2>
          <p className="phr-card-sub">Fill in your details to apply for a partner account</p>

          <div className="phr-notice">
            ⏳ Your application will be reviewed by an admin before your account is activated.
          </div>

          {error && <div className="phr-error">⚠️ {error}</div>}

          <p className="phr-section-label">Account Info</p>

          <div className="phr-field">
            <label className="phr-label">Pharmacy Name <span style={{ color: "var(--teal)" }}>*</span></label>
            <div className="phr-input-wrap">
              <span className="phr-input-icon">🏪</span>
              <input className="phr-input" type="text" placeholder="City Pharmacy" value={form.name} onChange={set("name")} />
            </div>
          </div>

          <div className="phr-grid2">
            <div className="phr-field">
              <label className="phr-label">Email <span style={{ color: "var(--teal)" }}>*</span></label>
              <div className="phr-input-wrap">
                <span className="phr-input-icon">✉️</span>
                <input className="phr-input" type="email" placeholder="pharmacy@example.com" value={form.email} onChange={set("email")} />
              </div>
            </div>
            <div className="phr-field">
              <label className="phr-label">Password <span style={{ color: "var(--teal)" }}>*</span></label>
              <div className="phr-input-wrap">
                <span className="phr-input-icon">🔑</span>
                <input className="phr-input" type="password" placeholder="••••••••" value={form.password} onChange={set("password")} />
              </div>
            </div>
          </div>

          <div className="phr-field">
            <label className="phr-label">Full Address <span style={{ color: "var(--teal)" }}>*</span></label>
            <div className="phr-input-wrap">
              <span className="phr-input-icon">📍</span>
              <input className="phr-input" type="text" placeholder="Street, City, State" value={form.address} onChange={set("address")} />
            </div>
          </div>

          <p className="phr-section-label">License Details</p>

          <div className="phr-field">
            <label className="phr-label">License Number <span style={{ color: "var(--teal)" }}>*</span></label>
            <div className="phr-input-wrap">
              <span className="phr-input-icon">🪪</span>
              <input className="phr-input" type="text" placeholder="e.g. PH-2024-001234" value={form.licenseNumber} onChange={set("licenseNumber")} />
            </div>
          </div>

          <div className="phr-field">
            <label className="phr-label">License Document <span style={{ color: "var(--teal)" }}>*</span></label>
            <label htmlFor="licenseFile" className={`phr-file-label${licenseFile ? " has-file" : ""}`}>
              <span className="phr-file-icon">{licenseFile ? "✅" : "📄"}</span>
              <div style={{ flex: 1 }}>
                <p className="phr-file-main">{licenseFile ? licenseFile.name : "Upload License Document"}</p>
                <p className="phr-file-sub">PDF, JPG or PNG accepted</p>
              </div>
              {licenseFile && <span className="phr-file-badge">Uploaded</span>}
            </label>
            <input
              id="licenseFile" type="file"
              style={{ display: "none" }}
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setLicenseFile(e.target.files[0])}
            />
          </div>

          <button className="phr-btn" onClick={handleRegister} disabled={isSubmitting}>
            {isSubmitting ? "Submitting Application…" : "Submit Registration"}
          </button>

          <div className="phr-signin-row">
            Already registered?
            <button className="phr-signin-link" onClick={() => (window.location.href = "/")}>
              Sign in →
            </button>
          </div>

          <div className="phr-trust">
            <div className="phr-trust-item"><IconShield /> SSL Encrypted</div>
            <div className="phr-trust-item"><IconCheck /> HIPAA Compliant</div>
            <div className="phr-trust-item"><IconClock /> 24/7 Support</div>
          </div>
        </div>
      </div>

    </div>
  );
}

export default PharmacyRegister;