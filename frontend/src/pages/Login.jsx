import React, { useState, useEffect, useRef } from "react";
import axios from "axios";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Outfit:wght@300;400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy:       #0A1628;
    --navy-mid:   #112240;
    --teal:       #00C9A7;
    --teal-dim:   rgba(0, 201, 167, 0.15);
    --white:      #FFFFFF;
    --off-white:  #F7F9FC;
    --slate:      #8A95A8;
    --border:     rgba(255,255,255,0.08);
  }

  .mf-root {
    min-height: 100vh;
    display: flex;
    font-family: 'Outfit', sans-serif;
    background: var(--navy);
    overflow: hidden;
  }

  /* ════════════════════════════════
     LEFT — Brand + Carousel
  ════════════════════════════════ */
  .mf-left {
    flex: 1.1;
    position: relative;
    display: flex;
    flex-direction: column;
    padding: 44px 52px 36px;
    overflow: hidden;
    gap: 20px;
  }

  /* Grid texture */
  .mf-left::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(0,201,167,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,201,167,0.04) 1px, transparent 1px);
    background-size: 48px 48px;
    pointer-events: none;
    z-index: 0;
  }

  /* Ambient blobs */
  .mf-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(90px);
    pointer-events: none;
    animation: mf-drift 14s ease-in-out infinite alternate;
    z-index: 0;
  }
  .mf-blob-1 {
    width: 360px; height: 360px;
    background: radial-gradient(circle, rgba(0,201,167,0.15) 0%, transparent 70%);
    top: -100px; right: -80px;
  }
  .mf-blob-2 {
    width: 240px; height: 240px;
    background: radial-gradient(circle, rgba(0,122,255,0.10) 0%, transparent 70%);
    bottom: 60px; left: -60px;
    animation-delay: -6s;
    animation-duration: 18s;
  }
  @keyframes mf-drift {
    from { transform: translate(0,0) scale(1); }
    to   { transform: translate(20px, 28px) scale(1.07); }
  }

  /* Brand */
  .mf-brand {
    display: flex;
    align-items: center;
    gap: 13px;
    position: relative;
    z-index: 2;
    flex-shrink: 0;
  }
  .mf-brand-mark {
    width: 44px; height: 44px;
    border-radius: 13px;
    background: linear-gradient(135deg, var(--teal), #009f88);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 0 1px rgba(0,201,167,0.4), 0 6px 20px rgba(0,201,167,0.25);
  }
  .mf-brand-mark svg { width: 22px; height: 22px; }
  .mf-brand-name {
    font-family: 'Playfair Display', serif;
    font-size: 23px;
    font-weight: 700;
    color: var(--white);
  }
  .mf-brand-name em { font-style: normal; color: var(--teal); }

  /* Hero text */
  .mf-hero {
    position: relative;
    z-index: 2;
    flex-shrink: 0;
  }
  .mf-tagline {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: var(--teal-dim);
    border: 1px solid rgba(0,201,167,0.25);
    border-radius: 999px;
    padding: 5px 14px 5px 10px;
    font-size: 11px;
    font-weight: 700;
    color: var(--teal);
    letter-spacing: 0.6px;
    margin-bottom: 14px;
    text-transform: uppercase;
  }
  .mf-tagline-dot {
    width: 7px; height: 7px;
    background: var(--teal);
    border-radius: 50%;
    animation: mf-pulse 2s ease-in-out infinite;
  }
  @keyframes mf-pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.4; transform: scale(0.78); }
  }
  .mf-hero-title {
    font-family: 'Playfair Display', serif;
    font-size: 46px;
    font-weight: 700;
    color: var(--white);
    line-height: 1.08;
    letter-spacing: -1.5px;
    margin-bottom: 12px;
  }
  .mf-hero-title .mf-accent { color: var(--teal); }
  .mf-hero-sub {
    font-size: 14.5px;
    color: var(--slate);
    line-height: 1.7;
    max-width: 350px;
    font-weight: 300;
  }

  /* ════════════════════════════════
     IMAGE CAROUSEL
  ════════════════════════════════ */
  .mf-carousel-wrap {
    position: relative;
    z-index: 2;
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
    gap: 14px;
  }

  .mf-slides {
    position: relative;
    flex: 1;
    min-height: 0;
    border-radius: 20px;
    overflow: hidden;
    box-shadow:
      0 24px 60px rgba(0,0,0,0.55),
      0 0 0 1px rgba(255,255,255,0.07);
  }

  .mf-slide {
    position: absolute;
    inset: 0;
    opacity: 0;
    transition: opacity 0.75s ease;
    z-index: 0;
  }
  .mf-slide.active {
    opacity: 1;
    z-index: 1;
  }

  /* Ken-Burns zoom on active */
  .mf-slide-bg {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
    transition: transform 5s ease;
    transform: scale(1.06);
  }
  .mf-slide.active .mf-slide-bg {
    transform: scale(1);
  }

  /* Bottom gradient so text is always readable */
  .mf-slide-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      to bottom,
      rgba(10,22,40,0.05) 0%,
      rgba(10,22,40,0.10) 35%,
      rgba(10,22,40,0.82) 100%
    );
    z-index: 1;
  }

  /* Caption */
  .mf-slide-content {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    z-index: 2;
    padding: 22px 24px;
  }
  .mf-slide-badge {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    background: rgba(0,201,167,0.18);
    border: 1px solid rgba(0,201,167,0.35);
    border-radius: 999px;
    padding: 4px 12px 4px 8px;
    font-size: 10.5px;
    font-weight: 700;
    color: var(--teal);
    letter-spacing: 0.5px;
    text-transform: uppercase;
    margin-bottom: 9px;
    backdrop-filter: blur(6px);
  }
  .mf-slide-badge-dot {
    width: 6px; height: 6px;
    background: var(--teal);
    border-radius: 50%;
    flex-shrink: 0;
  }
  .mf-slide-title {
    font-family: 'Playfair Display', serif;
    font-size: 20px;
    font-weight: 700;
    color: #fff;
    margin-bottom: 6px;
    line-height: 1.2;
  }
  .mf-slide-desc {
    font-size: 13px;
    color: rgba(255,255,255,0.68);
    line-height: 1.6;
    font-weight: 300;
    max-width: 340px;
  }

  /* Dot nav */
  .mf-dots {
    display: flex;
    align-items: center;
    gap: 7px;
    justify-content: center;
  }
  .mf-dot {
    height: 4px;
    border-radius: 999px;
    background: rgba(255,255,255,0.22);
    transition: width 0.35s ease, background 0.35s ease;
    cursor: pointer;
    width: 18px;
    border: none;
    padding: 0;
    flex-shrink: 0;
  }
  .mf-dot.active {
    background: var(--teal);
    width: 34px;
  }

  /* Footer */
  .mf-left-foot {
    font-size: 11px;
    color: rgba(255,255,255,0.18);
    position: relative;
    z-index: 2;
    flex-shrink: 0;
  }

  /* ════════════════════════════════
     RIGHT — Login Form
  ════════════════════════════════ */
  .mf-right {
    flex: 0.9;
    background: var(--off-white);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px 32px;
    position: relative;
  }
  .mf-right::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 4px;
    background: linear-gradient(90deg, var(--teal), #007AFF);
  }

  .mf-card {
    width: 100%;
    max-width: 420px;
    animation: mf-fadein 0.5s 0.15s ease both;
  }

  .mf-card-head { margin-bottom: 26px; }
  .mf-card-eyebrow {
    font-size: 11px;
    font-weight: 700;
    color: var(--teal);
    text-transform: uppercase;
    letter-spacing: 1.1px;
    margin-bottom: 8px;
  }
  .mf-card-title {
    font-family: 'Playfair Display', serif;
    font-size: 30px;
    font-weight: 700;
    color: var(--navy);
    letter-spacing: -0.5px;
    line-height: 1.15;
    margin-bottom: 5px;
  }
  .mf-card-sub { font-size: 14px; color: var(--slate); font-weight: 300; }

  /* Segment */
  .mf-seg {
    display: flex;
    background: #ECEEF3;
    border-radius: 13px;
    padding: 4px;
    gap: 4px;
    margin-bottom: 22px;
  }
  .mf-seg-btn {
    flex: 1;
    padding: 10px 8px;
    border-radius: 10px;
    border: none;
    cursor: pointer;
    font-size: 13.5px;
    font-weight: 600;
    transition: all 0.22s cubic-bezier(0.34,1.2,0.64,1);
    color: var(--slate);
    background: transparent;
    font-family: 'Outfit', sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
  }
  .mf-seg-btn.active {
    background: var(--white);
    color: var(--navy);
    box-shadow: 0 2px 10px rgba(10,22,40,0.12);
  }

  /* Fields */
  .mf-field { margin-bottom: 16px; }
  .mf-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--navy);
    margin-bottom: 7px;
    display: block;
  }
  .mf-input-wrap { position: relative; }
  .mf-input-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: #B0B8C8;
    width: 17px; height: 17px;
    pointer-events: none;
  }
  .mf-input {
    width: 100%;
    border: 1.5px solid #DDE1EA;
    border-radius: 11px;
    padding: 12px 14px 12px 42px;
    font-size: 15px;
    color: var(--navy);
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    background: var(--white);
    font-family: 'Outfit', sans-serif;
  }
  .mf-input:focus {
    border-color: var(--teal);
    box-shadow: 0 0 0 3px rgba(0,201,167,0.13);
  }
  .mf-input::placeholder { color: #B8C0CE; }

  .mf-error {
    display: flex;
    align-items: center;
    gap: 9px;
    background: #FFF5F5;
    border: 1px solid #FCC;
    color: #C53030;
    border-radius: 10px;
    padding: 11px 14px;
    font-size: 13.5px;
    margin-bottom: 16px;
    font-weight: 500;
  }
  .mf-error svg { width: 16px; height: 16px; flex-shrink: 0; }

  .mf-forgot-row { text-align: right; margin-top: -8px; margin-bottom: 8px; }
  .mf-forgot {
    background: none; border: none;
    color: var(--teal); font-size: 12.5px;
    font-weight: 600; cursor: pointer;
    font-family: 'Outfit', sans-serif;
  }

  .mf-btn-primary {
    width: 100%;
    padding: 14px;
    border-radius: 11px;
    border: none;
    background: linear-gradient(135deg, var(--navy), #1e3a6e);
    color: var(--white);
    font-size: 15.5px;
    font-weight: 700;
    cursor: pointer;
    transition: transform 0.15s, box-shadow 0.2s;
    font-family: 'Outfit', sans-serif;
    margin-top: 8px;
    box-shadow: 0 4px 20px rgba(10,22,40,0.22);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
  .mf-btn-primary:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 28px rgba(10,22,40,0.3); }
  .mf-btn-primary:active:not(:disabled) { transform: translateY(0); }
  .mf-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
  .mf-btn-primary svg { width: 17px; height: 17px; }

  .mf-divider {
    display: flex; align-items: center; gap: 12px;
    margin: 18px 0;
    color: #B8C0CE; font-size: 11.5px;
    font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;
  }
  .mf-divider::before, .mf-divider::after { content: ''; flex: 1; height: 1px; background: #DDE1EA; }

  .mf-btn-outline {
    width: 100%;
    padding: 13px;
    border-radius: 11px;
    border: 1.5px solid #DDE1EA;
    background: var(--white);
    color: var(--navy);
    font-size: 15px; font-weight: 600;
    cursor: pointer;
    transition: border-color 0.2s, background 0.2s;
    font-family: 'Outfit', sans-serif;
    display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .mf-btn-outline:hover { border-color: var(--navy); background: #F0F2F7; }
  .mf-btn-outline svg { width: 16px; height: 16px; }

  .mf-admin-row {
    text-align: center;
    margin-top: 18px;
    font-size: 13px;
    color: var(--slate);
  }
  .mf-admin-link {
    background: none; border: none;
    color: var(--teal); font-weight: 700;
    cursor: pointer; font-family: 'Outfit', sans-serif;
    font-size: 13px; margin-left: 4px;
  }

  .mf-trust {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    margin-top: 22px;
    padding-top: 18px;
    border-top: 1px solid #DDE1EA;
    flex-wrap: wrap;
  }
  .mf-trust-item {
    display: flex; align-items: center; gap: 5px;
    font-size: 11.5px; color: #A0AABE; font-weight: 500;
  }
  .mf-trust-item svg { width: 13px; height: 13px; }

  @keyframes mf-fadein {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  @media (max-width: 820px) {
    .mf-left { display: none; }
    .mf-right { background: var(--navy); padding: 0; align-items: stretch; }
    .mf-right::before { display: none; }
    .mf-card {
      background: var(--white);
      border-radius: 0 0 28px 28px;
      padding: 36px 24px 28px;
      max-width: 100%;
      animation: none;
    }
  }
`;

/* ── SVG Icons ── */
const IconMail  = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 7 10-7"/></svg>;
const IconLock  = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
const IconArrow = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>;
const IconPlus  = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>;
const IconShield= () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
const IconCheck = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
const IconClock = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const IconAlert = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>;
const IconPill  = () => <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/></svg>;

/* ── Carousel slides — Unsplash royalty-free medical images ── */
const slides = [
  {
    id: 0,
    image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=900&q=80",
    badge: "AI Technology",
    title: "AI Prescription Verification",
    desc: "Upload any prescription — our AI reads, validates, and processes it in seconds with clinical accuracy.",
  },
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=900&q=80",
    badge: "Trusted Network",
    title: "Verified Local Pharmacies",
    desc: "Compare prices across licensed, government-approved pharmacies near you — all in one place.",
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=900&q=80",
    badge: "Fast Delivery",
    title: "Same-Day Medicine Delivery",
    desc: "Medicines dispatched within 2 hours, with live GPS tracking right to your doorstep.",
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=900&q=80",
    badge: "Your Health",
    title: "Complete Care, Always",
    desc: "From consultation to delivery — MediFlow keeps your health journey seamless and secure.",
  },
];

function Login() {
  const [role, setRole]           = useState("patient");
  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [error, setError]         = useState("");
  const [loading, setLoading]     = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const timerRef = useRef(null);

  // Inject styles once
  if (typeof document !== "undefined" && !document.getElementById("mf-css")) {
    const el = document.createElement("style");
    el.id = "mf-css";
    el.textContent = styles;
    document.head.appendChild(el);
  }

  const startTimer = () => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % slides.length);
    }, 4000);
  };

  useEffect(() => {
    startTimer();
    return () => clearInterval(timerRef.current);
  }, []);

  const goTo = (i) => { setActiveSlide(i); startTimer(); };

  const handleLogin = async () => {
    if (!email || !password) { setError("Please fill in your email and password."); return; }
    setLoading(true); setError("");
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", { email, password, role });
      localStorage.setItem("token",  res.data.token);
      localStorage.setItem("userId", res.data.user._id);
      localStorage.setItem("role",   res.data.user.role);
      if (res.data.user.role === "patient")  window.location.href = "/patient-dashboard";
      if (res.data.user.role === "pharmacy") window.location.href = "/pharmacy-orders";
    } catch (err) {
      setError(err?.response?.data?.message || "Incorrect email or password.");
    } finally { setLoading(false); }
  };

  const goRegister = () => {
    window.location.href = role === "patient" ? "/patient-register" : "/pharmacy-register";
  };

  return (
    <div className="mf-root">

      {/* ══ LEFT ══ */}
      <div className="mf-left">
        <div className="mf-blob mf-blob-1" />
        <div className="mf-blob mf-blob-2" />

        {/* Brand */}
        <div className="mf-brand">
          <div className="mf-brand-mark"><IconPill /></div>
          <span className="mf-brand-name">Medi<em>Flow</em></span>
        </div>

        {/* Hero copy */}
        <div className="mf-hero">
          <div className="mf-tagline">
            <span className="mf-tagline-dot" /> Trusted Medicine Platform
          </div>
          <h1 className="mf-hero-title">
            Medicine,<br />Delivered<br />
            <span className="mf-accent">with Care.</span>
          </h1>
          <p className="mf-hero-sub">
            Upload a prescription, get AI-verified offers from nearby pharmacies,
            and track your delivery in real time.
          </p>
        </div>

        {/* ── Auto-scrolling Carousel ── */}
        <div className="mf-carousel-wrap">
          <div className="mf-slides">
            {slides.map((s, i) => (
              <div key={s.id} className={`mf-slide${i === activeSlide ? " active" : ""}`}>
                <div className="mf-slide-bg" style={{ backgroundImage: `url(${s.image})` }} />
                <div className="mf-slide-overlay" />
                <div className="mf-slide-content">
                  <div className="mf-slide-badge">
                    <span className="mf-slide-badge-dot" />{s.badge}
                  </div>
                  <div className="mf-slide-title">{s.title}</div>
                  <div className="mf-slide-desc">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Progress dots */}
          <div className="mf-dots">
            {slides.map((_, i) => (
              <button
                key={i}
                className={`mf-dot${i === activeSlide ? " active" : ""}`}
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>

        <p className="mf-left-foot">© 2025 MediFlow Health Platform · All rights reserved</p>
      </div>

      {/* ══ RIGHT ══ */}
      <div className="mf-right">
        <div className="mf-card">

          <div className="mf-card-head">
            <div className="mf-card-eyebrow">Secure Login</div>
            <h2 className="mf-card-title">Welcome back</h2>
            <p className="mf-card-sub">Sign in to manage your orders and prescriptions</p>
          </div>

          <div className="mf-seg">
            <button className={`mf-seg-btn${role === "patient" ? " active" : ""}`}
              onClick={() => { setRole("patient"); setError(""); }}>
              🧑‍⚕️ Patient
            </button>
            <button className={`mf-seg-btn${role === "pharmacy" ? " active" : ""}`}
              onClick={() => { setRole("pharmacy"); setError(""); }}>
              🏪 Pharmacy
            </button>
          </div>

          {error && <div className="mf-error"><IconAlert />{error}</div>}

          <div className="mf-field">
            <label className="mf-label">Email Address</label>
            <div className="mf-input-wrap">
              <span className="mf-input-icon"><IconMail /></span>
              <input className="mf-input" type="email" placeholder="you@example.com"
                value={email} onChange={e => setEmail(e.target.value)} />
            </div>
          </div>

          <div className="mf-field">
            <label className="mf-label">Password</label>
            <div className="mf-input-wrap">
              <span className="mf-input-icon"><IconLock /></span>
              <input className="mf-input" type="password" placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleLogin()} />
            </div>
          </div>

          <div className="mf-forgot-row">
            <button className="mf-forgot">Forgot password?</button>
          </div>

          <button className="mf-btn-primary" onClick={handleLogin} disabled={loading}>
            {loading ? "Signing in…" : <> Sign In <IconArrow /> </>}
          </button>

          <div className="mf-divider">or</div>

          <button className="mf-btn-outline" onClick={goRegister}>
            <IconPlus />
            Create {role === "patient" ? "Patient" : "Pharmacy"} Account
          </button>

          <div className="mf-admin-row">
            Are you an admin?
            <button className="mf-admin-link" onClick={() => window.location.href = "/admin-login"}>
              Sign in here →
            </button>
          </div>

          <div className="mf-trust">
            <div className="mf-trust-item"><IconShield /> SSL Encrypted</div>
            <div className="mf-trust-item"><IconCheck /> HIPAA Compliant</div>
            <div className="mf-trust-item"><IconClock /> 24/7 Support</div>
          </div>

        </div>
      </div>

    </div>
  );
}

export default Login;