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

  .amr-wrap { min-height: 100vh; background: var(--off-white); font-family: 'Outfit', sans-serif; }

  /* ── Navbar ── */
  .amr-nav {
    background: var(--navy); padding: 0 32px; height: 64px;
    display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 100;
    box-shadow: 0 2px 20px rgba(10,22,40,0.22);
  }
  .amr-nav-brand { display: flex; align-items: center; gap: 10px; }
  .amr-nav-logo {
    width: 36px; height: 36px;
    background: linear-gradient(135deg, var(--teal), #00a389);
    border-radius: 10px; display: flex; align-items: center; justify-content: center;
    box-shadow: 0 2px 10px rgba(0,201,167,0.35);
  }
  .amr-nav-wordmark { font-family: 'Playfair Display', serif; font-size: 19px; font-weight: 700; color: #fff; letter-spacing: -0.3px; }
  .amr-nav-wordmark em { color: var(--teal); font-style: normal; }
  .amr-nav-badge { background: rgba(99,102,241,0.22); border: 1px solid rgba(99,102,241,0.35); color: #a5b4fc; border-radius: 999px; padding: 3px 12px; font-size: 11px; font-weight: 700; margin-left: 6px; text-transform: uppercase; letter-spacing: 0.5px; }
  .amr-nav-right { display: flex; align-items: center; gap: 10px; }
  .amr-nav-back {
    background: transparent; border: 1px solid rgba(255,255,255,0.16);
    color: rgba(255,255,255,0.65); border-radius: 8px; padding: 7px 16px;
    font-size: 13px; font-weight: 500; cursor: pointer; font-family: 'Outfit', sans-serif;
    transition: all 0.2s; display: flex; align-items: center; gap: 6px;
  }
  .amr-nav-back:hover { border-color: rgba(255,255,255,0.35); color: #fff; background: rgba(255,255,255,0.06); }

  /* ── Header strip ── */
  .amr-header-strip {
    background: var(--navy); padding: 28px 32px 36px;
    position: relative; overflow: hidden;
  }
  .amr-header-strip::before {
    content: ''; position: absolute; inset: 0;
    background-image: linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
    background-size: 48px 48px; pointer-events: none;
  }
  .amr-header-blob {
    position: absolute; top: -50px; right: -50px;
    width: 220px; height: 220px; border-radius: 50%;
    background: radial-gradient(circle, rgba(0,201,167,0.14) 0%, transparent 70%);
    pointer-events: none;
  }
  .amr-header-inner { max-width: 1160px; margin: 0 auto; position: relative; z-index: 1; }
  .amr-page-title { font-family: 'Playfair Display', serif; font-size: 30px; font-weight: 800; color: #fff; letter-spacing: -0.5px; margin-bottom: 5px; }
  .amr-page-title em { color: var(--teal); font-style: normal; }
  .amr-page-sub { color: rgba(255,255,255,0.38); font-size: 14px; font-weight: 300; }

  /* ── Main ── */
  .amr-main { max-width: 1160px; margin: 0 auto; padding: 32px; }

  .amr-hint {
    background: #fff; border: 1px solid var(--border); border-radius: 13px;
    padding: 14px 18px; font-size: 13px; color: #475569;
    display: flex; align-items: center; gap: 10px; margin-bottom: 24px;
    box-shadow: var(--card-shadow);
  }
  .amr-hint-icon { font-size: 18px; }

  .amr-count-badge {
    display: inline-flex; align-items: center; gap: 7px;
    background: #FFFBEB; color: #92400E;
    border: 1px solid #FCD34D;
    border-radius: 999px; padding: 6px 16px;
    font-size: 13px; font-weight: 600; margin-bottom: 20px;
  }

  /* Prescription cards */
  .amr-rx-card {
    background: #fff; border: 1px solid var(--border); border-radius: 18px;
    box-shadow: var(--card-shadow); margin-bottom: 20px; overflow: hidden;
    transition: box-shadow 0.2s;
  }
  .amr-rx-card:hover { box-shadow: var(--card-hover); }
  .amr-rx-card-top-accent { height: 3px; background: linear-gradient(90deg, var(--teal), #00a389); }

  .amr-rx-card-header {
    padding: 18px 24px; border-bottom: 1px solid var(--border);
    display: flex; justify-content: space-between; align-items: center;
    background: #FAFBFD;
  }
  .amr-rx-card-id { font-size: 11px; font-weight: 600; color: var(--slate); letter-spacing: 0.4px; margin-bottom: 3px; text-transform: uppercase; }
  .amr-rx-card-patient { font-family: 'Playfair Display', serif; font-size: 15px; font-weight: 700; color: var(--navy); }

  .amr-badge { display: inline-flex; align-items: center; gap: 5px; padding: 5px 11px; border-radius: 999px; font-size: 12px; font-weight: 600; }
  .amr-badge-manual_review { background: #FEF3C7; color: #92400E; }
  .amr-badge-sent_to_pharmacies { background: #EFF6FF; color: #1E40AF; }
  .amr-badge-default { background: #F1F5F9; color: #475569; }

  .amr-rx-card-body { padding: 24px; }
  .amr-rx-two-col { display: grid; grid-template-columns: minmax(200px, 280px) 1fr; gap: 24px; }
  @media(max-width:700px) { .amr-rx-two-col { grid-template-columns: 1fr; } }

  .amr-rx-img {
    width: 100%; border: 1px solid var(--border); border-radius: 12px;
    box-shadow: 0 2px 10px rgba(10,22,40,0.07); display: block; cursor: zoom-in;
    transition: transform 0.2s; max-height: 260px; object-fit: cover;
  }
  .amr-rx-img:hover { transform: scale(1.02); }
  .amr-rx-no-img {
    width: 100%; height: 160px;
    background: var(--off-white); border: 1.5px dashed var(--border); border-radius: 12px;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    color: var(--slate); font-size: 13px; gap: 8px; font-weight: 300;
  }

  .amr-info-row { display: flex; gap: 6px; align-items: baseline; margin-bottom: 9px; }
  .amr-info-label { font-size: 11px; font-weight: 600; color: var(--slate); text-transform: uppercase; letter-spacing: 0.5px; min-width: 72px; }
  .amr-info-value { font-size: 13px; color: var(--navy); font-weight: 400; }

  .amr-ocr-box {
    background: var(--off-white); border: 1px solid var(--border); border-radius: 10px;
    padding: 12px 14px; font-size: 12px; color: #475569; line-height: 1.7;
    margin: 12px 0; font-family: 'Courier New', monospace; max-height: 100px; overflow: auto;
  }

  .amr-field-label {
    font-size: 12px; font-weight: 600; color: var(--navy); margin-bottom: 7px;
    text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; gap: 5px;
  }
  .amr-textarea {
    width: 100%; min-height: 90px; border: 1.5px solid var(--border); border-radius: 11px;
    padding: 12px 14px; font-family: 'Outfit', sans-serif; font-size: 13px; color: var(--navy);
    resize: vertical; outline: none; background: var(--off-white); transition: border-color 0.18s;
  }
  .amr-textarea:focus { border-color: var(--teal); background: #fff; box-shadow: 0 0 0 3px rgba(0,201,167,0.10); }
  .amr-textarea::placeholder { color: #C4CAD5; }

  .amr-action-row {
    display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px;
    padding-top: 16px; border-top: 1px solid var(--border);
  }
  .amr-btn {
    border: none; border-radius: 10px; padding: 10px 20px;
    font-family: 'Outfit', sans-serif; font-size: 13px; font-weight: 600;
    cursor: pointer; transition: all 0.18s;
    display: inline-flex; align-items: center; gap: 6px;
  }
  .amr-btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .amr-btn-success { background: #DCFCE7; color: #166534; border: 1px solid #BBF7D0; }
  .amr-btn-success:hover:not(:disabled) { background: #BBF7D0; box-shadow: 0 2px 8px rgba(22,101,52,0.15); }
  .amr-btn-secondary { background: #EFF6FF; color: #1E40AF; border: 1px solid #BFDBFE; }
  .amr-btn-secondary:hover:not(:disabled) { background: #BFDBFE; }

  .amr-error { background: #FFF5F5; border: 1px solid #FCC; color: #C53030; border-radius: 10px; padding: 12px 16px; font-size: 14px; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }

  .amr-empty { background: #fff; border: 1px solid var(--border); border-radius: 18px; padding: 64px 24px; text-align: center; box-shadow: var(--card-shadow); }
  .amr-empty-icon { font-size: 44px; margin-bottom: 14px; }
  .amr-empty-title { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: var(--navy); margin-bottom: 7px; }
  .amr-empty-sub { color: var(--slate); font-size: 14px; font-weight: 300; }

  @media(max-width:600px) { .amr-main { padding: 20px 16px; } .amr-nav { padding: 0 16px; } .amr-header-strip { padding: 20px 16px 28px; } }
`;

const PILL_SVG = (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <rect x="2" y="7" width="16" height="6" rx="3" fill="rgba(255,255,255,0.9)"/>
    <rect x="2" y="7" width="8" height="6" rx="3" fill="rgba(255,255,255,0.4)"/>
  </svg>
);

function StatusBadge({ status }) {
  const map = {
    manual_review: ["🔍", "Manual Review", "manual_review"],
    sent_to_pharmacies: ["📤", "Sent to Pharmacies", "sent_to_pharmacies"],
  };
  const [icon, label, cls] = map[status] || ["•", status, "default"];
  return <span className={`amr-badge amr-badge-${cls}`}>{icon} {label}</span>;
}

function AdminManualReview() {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [error, setError] = useState("");
  const [medicineText, setMedicineText] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState({});

  if (!document.getElementById("mf-amr-css")) {
    const el = document.createElement("style");
    el.id = "mf-amr-css";
    el.textContent = styles;
    document.head.appendChild(el);
  }

  const fetchPrescriptions = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/admin/prescriptions", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = (res.data || []).filter((item) =>
        ["manual_review", "sent_to_pharmacies"].includes(item.status)
      );
      setPrescriptions(list);
      setError("");
    } catch {
      setError("Failed to load manual review prescriptions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPrescriptions(); }, []);

  const parseMedicineText = (value) =>
    String(value || "")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => {
        const [name = "", dosage = "", frequency = "", quantity = "0"] = line.split("|").map((p) => p.trim());
        return { name, dosage, frequency, quantity: Number(quantity || 0) };
      });

  const reviewPrescription = async (prescriptionId, action) => {
    setSubmitting((p) => ({ ...p, [prescriptionId + action]: true }));
    try {
      const token = localStorage.getItem("token");
      const medicines = parseMedicineText(medicineText[prescriptionId]);
      await axios.post(
        "http://localhost:5000/api/admin/review-prescription",
        { prescriptionId, medicines, action },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchPrescriptions();
    } catch {
      alert("Failed to submit review.");
    } finally {
      setSubmitting((p) => ({ ...p, [prescriptionId + action]: false }));
    }
  };

  const shortId = (id) => id ? `#${String(id).slice(-6).toUpperCase()}` : "—";

  return (
    <div className="amr-wrap">
      <nav className="amr-nav">
        <div className="amr-nav-brand">
          <div className="amr-nav-logo">{PILL_SVG}</div>
          <span className="amr-nav-wordmark">Medi<em>Flow</em></span>
          <span className="amr-nav-badge">Admin</span>
        </div>
        <div className="amr-nav-right">
          <button className="amr-nav-back" onClick={() => navigate("/admin-dashboard")}>← Dashboard</button>
        </div>
      </nav>

      {/* Header strip */}
      <div className="amr-header-strip">
        <div className="amr-header-blob" />
        <div className="amr-header-inner">
          <h1 className="amr-page-title">Manual <em>Review</em></h1>
          <p className="amr-page-sub">Review prescriptions that need manual verification before processing</p>
        </div>
      </div>

      <main className="amr-main">
        {error && <div className="amr-error">⚠️ {error}</div>}

        <div className="amr-hint">
          <span className="amr-hint-icon">📝</span>
          Enter medicines in the format: <strong>&nbsp;name | dosage | frequency | quantity&nbsp;</strong> — one medicine per line
        </div>

        {!loading && prescriptions.length > 0 && (
          <div className="amr-count-badge">
            🔍 {prescriptions.length} prescription{prescriptions.length !== 1 ? "s" : ""} awaiting review
          </div>
        )}

        {loading ? (
          Array(3).fill(null).map((_, i) => (
            <div key={i} className="amr-rx-card" style={{ padding: 24 }}>
              <div style={{ height: 13, background: "#e8edf5", borderRadius: 6, width: "30%", marginBottom: 10 }} />
              <div style={{ height: 100, background: "#F5F7FC", borderRadius: 10 }} />
            </div>
          ))
        ) : prescriptions.length === 0 ? (
          <div className="amr-empty">
            <div className="amr-empty-icon">✅</div>
            <p className="amr-empty-title">All clear!</p>
            <p className="amr-empty-sub">No prescriptions pending manual review.</p>
          </div>
        ) : (
          prescriptions.map((item) => (
            <div className="amr-rx-card" key={item._id}>
              <div className="amr-rx-card-top-accent" />
              <div className="amr-rx-card-header">
                <div>
                  <p className="amr-rx-card-id">Prescription {shortId(item._id)}</p>
                  <p className="amr-rx-card-patient">{item.userId?.name || "Unknown Patient"}</p>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <div className="amr-rx-card-body">
                <div className="amr-rx-two-col">
                  {/* Left: Image */}
                  <div>
                    {item.fileUrl ? (
                      <img
                        src={item.fileUrl}
                        alt="Prescription"
                        className="amr-rx-img"
                        onClick={() => window.open(item.fileUrl, "_blank")}
                      />
                    ) : (
                      <div className="amr-rx-no-img">
                        <span style={{ fontSize: 28 }}>📄</span>
                        <span>No image uploaded</span>
                      </div>
                    )}
                  </div>

                  {/* Right: Details + Actions */}
                  <div>
                    <div className="amr-info-row">
                      <span className="amr-info-label">Patient</span>
                      <span className="amr-info-value">{item.userId?.name || "—"}</span>
                    </div>
                    <div className="amr-info-row">
                      <span className="amr-info-label">ID</span>
                      <span className="amr-info-value" style={{ fontFamily: "monospace", fontSize: 11 }}>{item._id}</span>
                    </div>
                    <div className="amr-info-row">
                      <span className="amr-info-label">Date</span>
                      <span className="amr-info-value">
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                      </span>
                    </div>

                    {item.aiAnalysis?.ocrText && (
                      <>
                        <p className="amr-field-label" style={{ marginTop: 14 }}>🤖 OCR Text</p>
                        <div className="amr-ocr-box">{item.aiAnalysis.ocrText}</div>
                      </>
                    )}

                    <p className="amr-field-label" style={{ marginTop: 14 }}>💊 Enter Medicines</p>
                    <textarea
                      className="amr-textarea"
                      placeholder={"Paracetamol|500mg|twice daily|10\nAmoxicillin|250mg|thrice daily|21"}
                      value={medicineText[item._id] || ""}
                      onChange={(e) =>
                        setMedicineText((prev) => ({ ...prev, [item._id]: e.target.value }))
                      }
                    />

                    <div className="amr-action-row">
                      <button
                        className="amr-btn amr-btn-success"
                        onClick={() => reviewPrescription(item._id, "approve")}
                        disabled={submitting[item._id + "approve"]}
                      >
                        ✅ {submitting[item._id + "approve"] ? "Approving…" : "Approve"}
                      </button>
                      <button
                        className="amr-btn amr-btn-secondary"
                        onClick={() => reviewPrescription(item._id, "send_to_pharmacies")}
                        disabled={submitting[item._id + "send_to_pharmacies"]}
                      >
                        📤 {submitting[item._id + "send_to_pharmacies"] ? "Sending…" : "Send to Pharmacies"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </main>
    </div>
  );
}

export default AdminManualReview;