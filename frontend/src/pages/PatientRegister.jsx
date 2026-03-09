import React, { useState, useEffect, useRef } from "react";
import axios from "axios";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Outfit:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy: #0A1628; --teal: #00C9A7; --teal-dim: rgba(0,201,167,0.15);
    --white: #fff; --off-white: #F7F9FC; --slate: #8A95A8; --border: #DDE1EA;
  }

  .preg-wrap { min-height: 100vh; display: flex; font-family: 'Outfit', sans-serif; background: var(--navy); overflow: hidden; }

  /* ════════════════════════════════
     LEFT — Brand + Carousel
  ════════════════════════════════ */
  .preg-left {
    flex: 1.1; position: relative; display: flex; flex-direction: column;
    padding: 44px 52px 36px; overflow: hidden; gap: 20px;
  }
  .preg-left::before {
    content: ''; position: absolute; inset: 0;
    background-image: linear-gradient(rgba(0,201,167,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,201,167,0.04) 1px,transparent 1px);
    background-size: 48px 48px; pointer-events: none; z-index: 0;
  }
  .preg-blob { position: absolute; border-radius: 50%; filter: blur(80px); pointer-events: none; animation: preg-drift 14s ease-in-out infinite alternate; z-index: 0; }
  .preg-blob-1 { width: 360px; height: 360px; background: radial-gradient(circle,rgba(0,201,167,0.16) 0%,transparent 70%); top: -100px; right: -80px; }
  .preg-blob-2 { width: 240px; height: 240px; background: radial-gradient(circle,rgba(0,122,255,0.10) 0%,transparent 70%); bottom: 60px; left: -60px; animation-delay: -6s; animation-duration: 18s; }
  @keyframes preg-drift { from { transform: translate(0,0) scale(1); } to { transform: translate(18px,26px) scale(1.07); } }

  .preg-brand { display: flex; align-items: center; gap: 13px; position: relative; z-index: 2; flex-shrink: 0; }
  .preg-brand-mark {
    width: 44px; height: 44px; border-radius: 13px;
    background: linear-gradient(135deg, var(--teal), #009f88);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 0 1px rgba(0,201,167,0.4), 0 6px 20px rgba(0,201,167,0.25);
  }
  .preg-brand-mark svg { width: 22px; height: 22px; }
  .preg-brand-name { font-family: 'Playfair Display', serif; font-size: 23px; font-weight: 700; color: #fff; }
  .preg-brand-name em { font-style: normal; color: var(--teal); }

  .preg-hero { position: relative; z-index: 2; flex-shrink: 0; }
  .preg-tag {
    display: inline-flex; align-items: center; gap: 8px;
    background: var(--teal-dim); border: 1px solid rgba(0,201,167,0.25);
    border-radius: 999px; padding: 5px 14px 5px 10px;
    font-size: 11px; font-weight: 700; color: var(--teal);
    letter-spacing: 0.6px; margin-bottom: 14px; text-transform: uppercase;
  }
  .preg-tag-dot { width: 7px; height: 7px; background: var(--teal); border-radius: 50%; animation: preg-pulse 2s ease-in-out infinite; }
  @keyframes preg-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(0.78)} }
  .preg-hero-title { font-family: 'Playfair Display', serif; font-size: 44px; font-weight: 700; color: #fff; line-height: 1.1; letter-spacing: -1.5px; margin-bottom: 10px; }
  .preg-hero-title em { font-style: normal; color: var(--teal); }
  .preg-hero-sub { font-size: 14px; color: var(--slate); line-height: 1.7; max-width: 350px; font-weight: 300; }

  /* ════════════════════════════════
     CAROUSEL
  ════════════════════════════════ */
  .preg-carousel-wrap {
    position: relative; z-index: 2;
    flex: 1; display: flex; flex-direction: column;
    min-height: 0; gap: 14px;
  }
  .preg-slides {
    position: relative; flex: 1; min-height: 0;
    border-radius: 20px; overflow: hidden;
    box-shadow: 0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.07);
  }
  .preg-slide {
    position: absolute; inset: 0;
    opacity: 0; transition: opacity 0.75s ease; z-index: 0;
  }
  .preg-slide.active { opacity: 1; z-index: 1; }
  .preg-slide-bg {
    position: absolute; inset: 0;
    background-size: cover; background-position: center;
    transition: transform 5s ease; transform: scale(1.06);
  }
  .preg-slide.active .preg-slide-bg { transform: scale(1); }
  .preg-slide-overlay {
    position: absolute; inset: 0;
    background: linear-gradient(
      to bottom,
      rgba(10,22,40,0.05) 0%,
      rgba(10,22,40,0.12) 35%,
      rgba(10,22,40,0.86) 100%
    );
    z-index: 1;
  }
  .preg-slide-content {
    position: absolute; bottom: 0; left: 0; right: 0;
    z-index: 2; padding: 22px 24px;
  }
  .preg-slide-badge {
    display: inline-flex; align-items: center; gap: 7px;
    background: rgba(0,201,167,0.18); border: 1px solid rgba(0,201,167,0.35);
    border-radius: 999px; padding: 4px 12px 4px 8px;
    font-size: 10.5px; font-weight: 700; color: var(--teal);
    letter-spacing: 0.5px; text-transform: uppercase;
    margin-bottom: 9px; backdrop-filter: blur(6px);
  }
  .preg-slide-badge-dot { width: 6px; height: 6px; background: var(--teal); border-radius: 50%; flex-shrink: 0; }
  .preg-slide-title { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: #fff; margin-bottom: 6px; line-height: 1.2; }
  .preg-slide-desc { font-size: 13px; color: rgba(255,255,255,0.68); line-height: 1.6; font-weight: 300; max-width: 340px; }

  .preg-dots { display: flex; align-items: center; gap: 7px; justify-content: center; }
  .preg-dot {
    height: 4px; border-radius: 999px; background: rgba(255,255,255,0.22);
    transition: width 0.35s ease, background 0.35s ease;
    cursor: pointer; width: 18px; border: none; padding: 0; flex-shrink: 0;
  }
  .preg-dot.active { background: var(--teal); width: 34px; }

  .preg-left-foot { font-size: 11px; color: rgba(255,255,255,0.2); position: relative; z-index: 2; flex-shrink: 0; }

  /* ════════════════════════════════
     RIGHT — Register Form
  ════════════════════════════════ */
  .preg-right {
    flex: 0.9; background: var(--off-white); display: flex; align-items: center;
    justify-content: center; padding: 40px 32px; overflow-y: auto; position: relative;
  }
  .preg-right::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0;
    height: 4px; background: linear-gradient(90deg, var(--teal), #007AFF);
  }

  .preg-card { width: 100%; max-width: 440px; animation: preg-fadein 0.5s 0.15s ease both; }
  @keyframes preg-fadein { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }

  .preg-card-eyebrow { font-size: 11px; font-weight: 700; color: var(--teal); text-transform: uppercase; letter-spacing: 1.1px; margin-bottom: 8px; }
  .preg-card-title { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 700; color: var(--navy); letter-spacing: -0.5px; margin-bottom: 5px; }
  .preg-card-sub { font-size: 14px; color: var(--slate); font-weight: 300; margin-bottom: 28px; }

  .preg-field { margin-bottom: 16px; }
  .preg-label { font-size: 13px; font-weight: 600; color: var(--navy); margin-bottom: 7px; display: block; }
  .preg-label-req { color: var(--teal); margin-left: 3px; }
  .preg-input-wrap { position: relative; }
  .preg-input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #B0B8C8; width: 17px; height: 17px; pointer-events: none; }
  .preg-input {
    width: 100%; border: 1.5px solid var(--border); border-radius: 11px;
    padding: 12px 14px 12px 42px; font-size: 15px; color: var(--navy);
    outline: none; transition: border-color 0.2s, box-shadow 0.2s;
    background: #fff; font-family: 'Outfit', sans-serif; font-weight: 400;
  }
  .preg-input:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(0,201,167,0.13); }
  .preg-input::placeholder { color: #B8C0CE; }

  .preg-strength-bar { margin-top: 7px; display: flex; gap: 4px; }
  .preg-strength-seg { flex: 1; height: 3px; border-radius: 999px; background: var(--border); transition: background 0.3s; }
  .preg-strength-label { font-size: 11px; margin-top: 4px; font-weight: 700; }

  .preg-error {
    display: flex; align-items: center; gap: 9px;
    background: #FFF5F5; border: 1px solid #FCC; color: #C53030;
    border-radius: 10px; padding: 11px 14px; font-size: 13.5px; margin-bottom: 16px; font-weight: 500;
  }
  .preg-error svg { width: 16px; height: 16px; flex-shrink: 0; }

  .preg-btn {
    width: 100%; padding: 14px; border-radius: 11px; border: none;
    background: linear-gradient(135deg, var(--navy), #1e3a6e);
    color: #fff; font-size: 15.5px; font-weight: 700; cursor: pointer;
    font-family: 'Outfit', sans-serif; margin-top: 8px;
    box-shadow: 0 4px 20px rgba(10,22,40,0.22);
    transition: transform 0.15s, box-shadow 0.2s;
    display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .preg-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 28px rgba(10,22,40,0.3); }
  .preg-btn:disabled { opacity: 0.6; cursor: not-allowed; }
  .preg-btn svg { width: 17px; height: 17px; }

  .preg-signin-row { text-align: center; margin-top: 20px; font-size: 13px; color: var(--slate); }
  .preg-signin-link { background: none; border: none; color: var(--teal); font-weight: 700; cursor: pointer; font-size: 13px; font-family: 'Outfit', sans-serif; margin-left: 4px; }

  @media (max-width: 900px) {
    .preg-left { display: none; }
    .preg-right { background: var(--navy); padding: 0; align-items: stretch; }
    .preg-right::before { display: none; }
    .preg-card { background: #fff; border-radius: 0 0 28px 28px; padding: 36px 24px 28px; max-width: 100%; animation: none; }
  }
`;

/* SVG Icons */
const IconUser  = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const IconMail  = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 7 10-7"/></svg>;
const IconLock  = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
const IconPin   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>;
const IconArrow = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>;
const IconAlert = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>;
const IconPill  = () => <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/></svg>;

/*
  Slides — each image hand-picked to match the step topic:

  1. Upload Prescription  → person photographing / scanning a document with phone
  2. AI Verification      → AI / tech / data processing visual — glowing circuit / brain scan
  3. Compare Offers       → person comparing options on a screen / shopping comparison
  4. Live Tracking        → delivery map / GPS tracking pin / courier on the move
*/
const slides = [
  {
    id: 0,
    image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=900&q=80",
    badge: "Step 1",
    title: "Upload Prescription",
    desc: "Simply photograph or scan your prescription — photo or PDF, we handle the rest in seconds.",
  },
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=900&q=80",
    badge: "Step 2",
    title: "AI Verification",
    desc: "Our AI reads and verifies your prescription, extracting every medicine with clinical accuracy.",
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=900&q=80",
    badge: "Step 3",
    title: "Compare Offers",
    desc: "Receive real-time price offers from verified pharmacies near you — pick the best deal.",
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?w=900&q=80",
    badge: "Step 4",
    title: "Live Tracking",
    desc: "Watch your delivery in real time with live GPS tracking — right to your doorstep.",
  },
];

function getPasswordStrength(pwd) {
  if (!pwd) return { score: 0, label: "", color: "#DDE1EA" };
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const map = [
    { label: "",       color: "#DDE1EA" },
    { label: "Weak",   color: "#EF4444" },
    { label: "Fair",   color: "#F59E0B" },
    { label: "Good",   color: "#3B82F6" },
    { label: "Strong", color: "#00C9A7" },
  ];
  return { score, ...map[score] };
}

function PatientRegister() {
  const [form, setForm]           = useState({ name: "", email: "", password: "", address: "" });
  const [error, setError]         = useState("");
  const [loading, setLoading]     = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const timerRef = useRef(null);

  if (!document.getElementById("mf-preg-css")) {
    const el = document.createElement("style");
    el.id = "mf-preg-css";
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
    if (!form.name || !form.email || !form.password) {
      setError("Please fill in all required fields.");
      return;
    }
    setLoading(true); setError("");
    try {
      const res = await axios.post("http://localhost:5000/api/auth/register", { ...form, role: "patient" });
      alert(res.data.message || "Registration successful!");
      window.location.href = "/";
    } catch (err) {
      setError(err?.response?.data?.message || "Registration failed. Please try again.");
    } finally { setLoading(false); }
  };

  const strength = getPasswordStrength(form.password);
  const strengthColors = Array(4).fill("#DDE1EA").map((_, i) => (i < strength.score ? strength.color : "#DDE1EA"));

  return (
    <div className="preg-wrap">

      {/* ════════ LEFT ════════ */}
      <div className="preg-left">
        <div className="preg-blob preg-blob-1" />
        <div className="preg-blob preg-blob-2" />

        {/* Brand */}
        <div className="preg-brand">
          <div className="preg-brand-mark"><IconPill /></div>
          <span className="preg-brand-name">Medi<em>Flow</em></span>
        </div>

        {/* Hero */}
        <div className="preg-hero">
          <div className="preg-tag"><span className="preg-tag-dot" /> Patient Account</div>
          <h1 className="preg-hero-title">Your health,<br /><em>delivered.</em></h1>
          <p className="preg-hero-sub">
            Create a free account to upload prescriptions, receive AI-verified pharmacy offers, and get medicines at your door.
          </p>
        </div>

        {/* ── Auto-scrolling Carousel ── */}
        <div className="preg-carousel-wrap">
          <div className="preg-slides">
            {slides.map((s, i) => (
              <div key={s.id} className={`preg-slide${i === activeSlide ? " active" : ""}`}>
                <div className="preg-slide-bg" style={{ backgroundImage: `url(${s.image})` }} />
                <div className="preg-slide-overlay" />
                <div className="preg-slide-content">
                  <div className="preg-slide-badge">
                    <span className="preg-slide-badge-dot" />{s.badge}
                  </div>
                  <div className="preg-slide-title">{s.title}</div>
                  <div className="preg-slide-desc">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Progress dots */}
          <div className="preg-dots">
            {slides.map((_, i) => (
              <button
                key={i}
                className={`preg-dot${i === activeSlide ? " active" : ""}`}
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>

        <p className="preg-left-foot">© 2025 MediFlow Health Platform · All rights reserved</p>
      </div>

      {/* ════════ RIGHT ════════ */}
      <div className="preg-right">
        <div className="preg-card">
          <div className="preg-card-eyebrow">Create Account</div>
          <h2 className="preg-card-title">Join MediFlow</h2>
          <p className="preg-card-sub">Free to join — takes less than 30 seconds</p>

          {error && <div className="preg-error"><IconAlert />{error}</div>}

          <div className="preg-field">
            <label className="preg-label">Full Name <span className="preg-label-req">*</span></label>
            <div className="preg-input-wrap">
              <span className="preg-input-icon"><IconUser /></span>
              <input className="preg-input" type="text" placeholder="John Doe" value={form.name} onChange={set("name")} />
            </div>
          </div>

          <div className="preg-field">
            <label className="preg-label">Email Address <span className="preg-label-req">*</span></label>
            <div className="preg-input-wrap">
              <span className="preg-input-icon"><IconMail /></span>
              <input className="preg-input" type="email" placeholder="you@example.com" value={form.email} onChange={set("email")} />
            </div>
          </div>

          <div className="preg-field">
            <label className="preg-label">Password <span className="preg-label-req">*</span></label>
            <div className="preg-input-wrap">
              <span className="preg-input-icon"><IconLock /></span>
              <input className="preg-input" type="password" placeholder="Min. 8 characters" value={form.password} onChange={set("password")} />
            </div>
            {form.password && (
              <>
                <div className="preg-strength-bar">
                  {strengthColors.map((color, i) => <div key={i} className="preg-strength-seg" style={{ background: color }} />)}
                </div>
                <p className="preg-strength-label" style={{ color: strength.color }}>{strength.label}</p>
              </>
            )}
          </div>

          <div className="preg-field">
            <label className="preg-label">Delivery Address</label>
            <div className="preg-input-wrap">
              <span className="preg-input-icon"><IconPin /></span>
              <input className="preg-input" type="text" placeholder="Your home address" value={form.address} onChange={set("address")} />
            </div>
          </div>

          <button className="preg-btn" onClick={handleRegister} disabled={loading}>
            {loading ? "Creating Account…" : <> Create Patient Account <IconArrow /> </>}
          </button>

          <div className="preg-signin-row">
            Already have an account?
            <button className="preg-signin-link" onClick={() => window.location.href = "/"}>Sign in →</button>
          </div>
        </div>
      </div>

    </div>
  );
}

export default PatientRegister;