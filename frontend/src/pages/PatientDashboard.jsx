import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

/* ─── Shared design tokens ─── */
const THEME = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Outfit:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --navy:#0A1628; --navy-mid:#112240; --teal:#00C9A7; --teal-dim:rgba(0,201,167,0.13);
    --white:#fff; --off-white:#F7F9FC; --slate:#8A95A8; --border:#DDE1EA;
  }
`;

const styles = THEME + `
  .pd-wrap { min-height: 100vh; background: var(--off-white); font-family: 'Outfit', sans-serif; }

  /* ── Navbar ── */
  .pd-nav {
    background: var(--navy); padding: 0 32px; height: 64px;
    display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 100;
    box-shadow: 0 2px 20px rgba(10,22,40,0.25);
  }
  .pd-nav-brand { display: flex; align-items: center; gap: 12px; }
  .pd-nav-mark {
    width: 36px; height: 36px; background: linear-gradient(135deg,#00C9A7,#009f88);
    border-radius: 10px; display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 0 1px rgba(0,201,167,0.4);
  }
  .pd-nav-mark svg { width: 19px; height: 19px; }
  .pd-nav-name { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: #fff; }
  .pd-nav-name em { font-style: normal; color: var(--teal); }
  .pd-nav-right { display: flex; align-items: center; gap: 10px; }
  .pd-nav-btn {
    border-radius: 9px; padding: 8px 16px; font-size: 13px; font-weight: 600;
    cursor: pointer; font-family: 'Outfit', sans-serif; transition: all 0.2s; border: none;
  }
  .pd-nav-btn.teal { background: var(--teal); color: #fff; box-shadow: 0 2px 10px rgba(0,201,167,0.35); }
  .pd-nav-btn.teal:hover { background: #00b096; }
  .pd-nav-btn.ghost { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); color: rgba(255,255,255,0.75); }
  .pd-nav-btn.ghost:hover { background: rgba(255,255,255,0.14); color:#fff; }

  /* ── Main ── */
  .pd-main { max-width: 1100px; margin: 0 auto; padding: 40px 24px; }

  /* Hero Banner */
  .pd-hero {
    background: linear-gradient(120deg, var(--navy) 0%, #112240 100%);
    border-radius: 20px; padding: 40px 44px; margin-bottom: 36px;
    position: relative; overflow: hidden;
    display: flex; align-items: center; justify-content: space-between; gap: 24px;
  }
  .pd-hero::before {
    content: ''; position: absolute; top: -60px; right: -60px;
    width: 300px; height: 300px; border-radius: 50%;
    background: rgba(0,201,167,0.12); pointer-events: none;
  }
  .pd-hero::after {
    content: ''; position: absolute;
    background-image: linear-gradient(rgba(0,201,167,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(0,201,167,0.05) 1px,transparent 1px);
    background-size: 40px 40px; inset: 0; pointer-events: none;
  }
  .pd-hero-text { position: relative; z-index: 1; }
  .pd-hero-eyebrow {
    display: inline-flex; align-items: center; gap: 7px;
    background: var(--teal-dim); border: 1px solid rgba(0,201,167,0.25);
    border-radius: 999px; padding: 4px 12px 4px 8px;
    font-size: 11px; font-weight: 700; color: var(--teal);
    letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 14px;
  }
  .pd-hero-eyebrow-dot { width: 6px; height: 6px; background: var(--teal); border-radius: 50%; animation: pd-pulse 2s ease-in-out infinite; }
  @keyframes pd-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(0.78)} }
  .pd-hero-title { font-family: 'Playfair Display', serif; font-size: 30px; font-weight: 700; color: #fff; line-height: 1.2; letter-spacing: -0.5px; margin-bottom: 10px; }
  .pd-hero-title em { font-style: normal; color: var(--teal); }
  .pd-hero-sub { color: rgba(255,255,255,0.55); font-size: 15px; line-height: 1.65; max-width: 420px; font-weight: 300; }
  .pd-hero-cta { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: flex-end; gap: 10px; flex-shrink: 0; }
  .pd-upload-btn {
    background: var(--teal); color: #fff; border: none; border-radius: 12px;
    padding: 14px 26px; font-size: 15px; font-weight: 700; cursor: pointer;
    font-family: 'Outfit', sans-serif; box-shadow: 0 4px 18px rgba(0,201,167,0.4);
    transition: background 0.2s, transform 0.15s; white-space: nowrap;
    display: flex; align-items: center; gap: 8px;
  }
  .pd-upload-btn:hover { background: #00b096; transform: translateY(-1px); }
  .pd-upload-btn svg { width: 18px; height: 18px; }
  .pd-hero-hint { color: rgba(255,255,255,0.35); font-size: 12px; }

  /* Section titles */
  .pd-section-title { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: var(--navy); letter-spacing: -0.3px; margin-bottom: 16px; }

  /* Steps grid */
  .pd-steps { display: grid; grid-template-columns: repeat(auto-fit,minmax(190px,1fr)); gap: 14px; margin-bottom: 40px; }
  .pd-step {
    background: #fff; border: 1px solid var(--border); border-radius: 16px;
    padding: 22px 20px; box-shadow: 0 2px 10px rgba(10,22,40,0.04);
    transition: box-shadow 0.2s, transform 0.2s;
  }
  .pd-step:hover { box-shadow: 0 6px 20px rgba(10,22,40,0.08); transform: translateY(-2px); }
  .pd-step-icon {
    width: 40px; height: 40px; background: var(--teal-dim); border-radius: 11px;
    display: flex; align-items: center; justify-content: center; margin-bottom: 14px;
  }
  .pd-step-icon svg { width: 20px; height: 20px; color: var(--teal); }
  .pd-step-num { font-size: 11px; font-weight: 700; color: var(--teal); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; }
  .pd-step-title { font-size: 14px; font-weight: 700; color: var(--navy); margin-bottom: 4px; }
  .pd-step-desc { font-size: 12.5px; color: var(--slate); line-height: 1.5; font-weight: 300; }

  /* Quick actions */
  .pd-actions { display: flex; gap: 14px; flex-wrap: wrap; }
  .pd-action-card {
    background: #fff; border: 1px solid var(--border); border-radius: 16px;
    padding: 20px 24px; display: flex; align-items: center; gap: 16px;
    cursor: pointer; transition: all 0.2s; box-shadow: 0 2px 10px rgba(10,22,40,0.04);
    font-family: 'Outfit', sans-serif; text-align: left; min-width: 200px;
  }
  .pd-action-card:hover { border-color: var(--teal); transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,201,167,0.12); }
  .pd-action-icon { width: 46px; height: 46px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .pd-action-icon svg { width: 22px; height: 22px; }
  .pd-action-title { font-weight: 700; font-size: 14px; color: var(--navy); margin-bottom: 3px; }
  .pd-action-desc { font-size: 12px; color: var(--slate); font-weight: 300; }

  /* ── Upload Modal ── */
  .pd-modal-overlay {
    position: fixed; inset: 0; background: rgba(9,13,38,0.55);
    display: flex; align-items: center; justify-content: center;
    z-index: 1000; padding: 20px; backdrop-filter: blur(4px);
    animation: pdFadeIn 0.2s ease;
  }
  @keyframes pdFadeIn { from{opacity:0} to{opacity:1} }
  .pd-modal {
    width: 100%; max-width: 620px; background: #fff; border-radius: 20px;
    box-shadow: 0 24px 60px rgba(10,22,40,0.25); padding: 36px;
    animation: pdSlideUp 0.25s ease;
  }
  @keyframes pdSlideUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
  .pd-modal-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
  .pd-modal-title { font-family: 'Playfair Display', serif; font-size: 22px; font-weight: 700; color: var(--navy); }
  .pd-modal-close {
    background: var(--off-white); border: 1px solid var(--border); color: var(--slate);
    border-radius: 9px; width: 34px; height: 34px;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; font-size: 16px; transition: background 0.2s;
  }
  .pd-modal-close:hover { background: var(--border); color: var(--navy); }
  .pd-modal-sub { color: var(--slate); font-size: 14px; margin-bottom: 24px; font-weight: 300; }

  .pd-dropzone {
    border: 2px dashed var(--border); border-radius: 14px; padding: 32px;
    text-align: center; cursor: pointer; transition: border-color 0.2s, background 0.2s;
    background: var(--off-white); margin-bottom: 16px; position: relative;
  }
  .pd-dropzone:hover, .pd-dropzone.has-file { border-color: var(--teal); background: rgba(0,201,167,0.04); }
  .pd-dropzone-icon { font-size: 36px; margin-bottom: 10px; }
  .pd-dropzone-main { font-weight: 700; font-size: 15px; color: var(--navy); margin-bottom: 4px; }
  .pd-dropzone-sub { font-size: 13px; color: var(--slate); font-weight: 300; }
  .pd-file-name { font-size: 13px; font-weight: 600; color: var(--teal); margin-top: 8px; }

  .pd-preview { width: 100%; max-height: 220px; border-radius: 10px; object-fit: contain; border: 1px solid var(--border); background: var(--off-white); margin-bottom: 16px; display: block; }
  .pd-preview-pdf { background: var(--off-white); border: 1px solid var(--border); border-radius: 10px; padding: 20px; text-align: center; margin-bottom: 16px; color: var(--navy); }
  .pd-preview-pdf-icon { font-size: 32px; margin-bottom: 8px; }
  .pd-preview-pdf-name { font-weight: 700; font-size: 14px; }

  .pd-modal-label { font-size: 13px; font-weight: 600; color: var(--navy); margin-bottom: 7px; display: block; }
  .pd-textarea {
    width: 100%; border: 1.5px solid var(--border); border-radius: 10px;
    padding: 11px 14px; font-size: 14px; color: var(--navy); outline: none;
    font-family: 'Outfit', sans-serif; resize: vertical; min-height: 80px;
    background: var(--off-white); transition: border-color 0.2s; font-weight: 300;
  }
  .pd-textarea:focus { border-color: var(--teal); background: #fff; box-shadow: 0 0 0 3px rgba(0,201,167,0.10); }
  .pd-modal-error { background: #FFF5F5; border: 1px solid #FCC; color: #C53030; border-radius: 9px; padding: 9px 14px; font-size: 13px; margin-top: 12px; }
  .pd-modal-actions { display: flex; gap: 10px; margin-top: 16px; }
  .pd-modal-submit {
    flex: 1; padding: 13px; border-radius: 11px; border: none;
    background: linear-gradient(135deg, var(--navy), #1e3a6e); color: #fff;
    font-size: 15px; font-weight: 700; cursor: pointer;
    font-family: 'Outfit', sans-serif; transition: transform 0.15s;
  }
  .pd-modal-submit:hover { transform: translateY(-1px); }
  .pd-modal-submit:disabled { opacity: 0.6; cursor: not-allowed; }
  .pd-modal-cancel {
    padding: 13px 20px; border-radius: 11px; border: 1.5px solid var(--border);
    background: #fff; color: var(--navy); font-size: 14px; font-weight: 600;
    cursor: pointer; font-family: 'Outfit', sans-serif; transition: border-color 0.2s;
  }
  .pd-modal-cancel:hover { border-color: var(--navy); }

  @media (max-width: 700px) {
    .pd-hero { flex-direction: column; padding: 28px 22px; }
    .pd-hero-cta { align-items: flex-start; }
    .pd-main { padding: 24px 16px; }
    .pd-nav { padding: 0 16px; }
    .pd-modal { padding: 24px 18px; }
  }
`;

/* Icons */
const IconPill    = () => <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/></svg>;
const IconUpload  = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>;
const IconBot     = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="15" x2="8" y2="15"/><line x1="12" y1="15" x2="12" y2="15"/><line x1="16" y1="15" x2="16" y2="15"/></svg>;
const IconStore   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const IconPackage = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>;

const STEPS = [
  { Icon: IconUpload,  num: "Step 1", title: "Upload Prescription",  desc: "Photo or PDF of your doctor's prescription" },
  { Icon: IconBot,     num: "Step 2", title: "AI Verification",       desc: "We extract and verify medicine details automatically" },
  { Icon: IconStore,   num: "Step 3", title: "Pharmacy Offers",       desc: "Nearby pharmacies send you their best prices" },
  { Icon: IconPackage, num: "Step 4", title: "Track Delivery",        desc: "Accept an offer and track your delivery live" },
];

function PatientDashboard() {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
  const isImage = Boolean(file?.type?.startsWith("image/"));
  const isPdf   = Boolean(file?.type === "application/pdf");

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  if (!document.getElementById("mf-pd-css")) {
    const el = document.createElement("style"); el.id = "mf-pd-css"; el.textContent = styles; document.head.appendChild(el);
  }

  const openModal  = () => { setUploadError(""); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setUploadError(""); setFile(null); setNotes(""); };

  const uploadPrescription = async () => {
    if (!file) { setUploadError("Please select a prescription file first."); return; }
    const token = localStorage.getItem("token");
    if (!token) { setUploadError("Please login again before uploading."); return; }
    setIsUploading(true); setUploadError("");
    try {
      const formData = new FormData();
      formData.append("file", file); formData.append("notes", notes);
      const res = await axios.post("http://localhost:5000/api/prescriptions/upload", formData, { headers: { Authorization: `Bearer ${token}` } });
      const id = res?.data?.prescriptionId;
      closeModal();
      if (id) { navigate(`/prescription/${id}`); return; }
      setUploadError("Prescription uploaded but result page was not found.");
    } catch (err) { setUploadError(err.response?.data?.message || "Upload failed. Please try again."); }
    finally { setIsUploading(false); }
  };

  const logout = () => { localStorage.removeItem("token"); localStorage.removeItem("userId"); window.location.href = "/"; };

  return (
    <div className="pd-wrap">
      <nav className="pd-nav">
        <div className="pd-nav-brand">
          <div className="pd-nav-mark"><IconPill /></div>
          <span className="pd-nav-name">Medi<em>Flow</em></span>
        </div>
        <div className="pd-nav-right">
          <button className="pd-nav-btn teal" onClick={openModal}>+ Upload Prescription</button>
          <button className="pd-nav-btn ghost" onClick={logout}>Sign Out</button>
        </div>
      </nav>

      <main className="pd-main">
        {/* Hero */}
        <div className="pd-hero">
          <div className="pd-hero-text">
            <div className="pd-hero-eyebrow"><span className="pd-hero-eyebrow-dot" /> Patient Dashboard</div>
            <h1 className="pd-hero-title">Get your medicines<br /><em>delivered to your door.</em></h1>
            <p className="pd-hero-sub">Upload a prescription and receive AI-verified offers from verified pharmacies in your area.</p>
          </div>
          <div className="pd-hero-cta">
            <button className="pd-upload-btn" onClick={openModal}><IconUpload /> Upload Prescription</button>
            <p className="pd-hero-hint">PDF, JPG or PNG accepted</p>
          </div>
        </div>

        {/* Quick Actions */}
        <p className="pd-section-title">Quick Actions</p>
        <div className="pd-actions">
          <button className="pd-action-card" onClick={openModal}>
            <div className="pd-action-icon" style={{ background: "var(--teal-dim)" }}><IconUpload style={{ color: "var(--teal)" }} /></div>
            <div><p className="pd-action-title">New Prescription</p><p className="pd-action-desc">Upload and get offers</p></div>
          </button>
          <button className="pd-action-card" onClick={() => navigate("/my-orders")}>
            <div className="pd-action-icon" style={{ background: "#F0FDF4" }}><IconPackage style={{ color: "#16A34A" }} /></div>
            <div><p className="pd-action-title">My Orders</p><p className="pd-action-desc">View history & track</p></div>
          </button>
        </div>

        {/* Steps */}
        <p className="pd-section-title" style={{ marginTop: 36 }}>How it works</p>
        <div className="pd-steps">
          {STEPS.map((s) => (
            <div className="pd-step" key={s.num}>
              <div className="pd-step-icon"><s.Icon /></div>
              <p className="pd-step-num">{s.num}</p>
              <p className="pd-step-title">{s.title}</p>
              <p className="pd-step-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Upload Modal */}
      {showModal && (
        <div className="pd-modal-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="pd-modal">
            <div className="pd-modal-header">
              <h2 className="pd-modal-title">Upload Prescription</h2>
              <button className="pd-modal-close" onClick={closeModal}>✕</button>
            </div>
            <p className="pd-modal-sub">Upload a photo or PDF of your prescription. We'll extract the medicine details automatically.</p>

            <label htmlFor="prescFile" className={`pd-dropzone${file ? " has-file" : ""}`}>
              <div className="pd-dropzone-icon">{file ? "✅" : "📄"}</div>
              <p className="pd-dropzone-main">{file ? "File selected" : "Click to choose a file"}</p>
              <p className="pd-dropzone-sub">PDF, JPG or PNG · Max 10MB</p>
              {file && <p className="pd-file-name">{file.name}</p>}
            </label>
            <input id="prescFile" type="file" accept=".pdf,.jpg,.jpeg,.png" style={{ display: "none" }}
              onChange={(e) => { setUploadError(""); setFile(e.target.files[0]); }} />

            {file && isImage && <img src={previewUrl} alt="Preview" className="pd-preview" />}
            {file && isPdf && <div className="pd-preview-pdf"><div className="pd-preview-pdf-icon">📄</div><p className="pd-preview-pdf-name">{file.name}</p></div>}

            <label className="pd-modal-label">Additional Notes (optional)</label>
            <textarea className="pd-textarea" placeholder="Any notes for the pharmacy (allergies, preferences…)" value={notes} onChange={(e) => setNotes(e.target.value)} />

            {uploadError && <div className="pd-modal-error">⚠️ {uploadError}</div>}

            <div className="pd-modal-actions">
              <button className="pd-modal-submit" onClick={uploadPrescription} disabled={isUploading}>
                {isUploading ? "Uploading…" : "Submit Prescription"}
              </button>
              <button className="pd-modal-cancel" onClick={closeModal}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PatientDashboard;
