import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { socket } from "../lib/socket";
import NotificationBell from "../components/NotificationBell";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Outfit:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root { --navy:#0A1628; --teal:#00C9A7; --teal-dim:rgba(0,201,167,0.13); --off-white:#F7F9FC; --slate:#8A95A8; --border:#DDE1EA; }

  .pr-wrap { min-height: 100vh; background: var(--off-white); font-family: 'Outfit', sans-serif; }

  /* Navbar */
  .pr-nav { background: var(--navy); padding: 0 32px; height: 64px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 20px rgba(10,22,40,0.25); }
  .pr-nav-brand { display: flex; align-items: center; gap: 12px; }
  .pr-nav-mark { width: 36px; height: 36px; background: linear-gradient(135deg,#00C9A7,#009f88); border-radius: 10px; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 1px rgba(0,201,167,0.4); }
  .pr-nav-mark svg { width: 19px; height: 19px; }
  .pr-nav-name { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: #fff; }
  .pr-nav-name em { font-style: normal; color: var(--teal); }
  .pr-nav-right { display: flex; align-items: center; gap: 10px; }
  .pr-nav-btn { border-radius: 9px; padding: 8px 16px; font-size: 13px; font-weight: 600; cursor: pointer; font-family: 'Outfit', sans-serif; transition: all 0.2s; border: none; }
  .pr-nav-btn.ghost { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); color: rgba(255,255,255,0.75); }
  .pr-nav-btn.ghost:hover { background: rgba(255,255,255,0.14); color:#fff; }

  /* Main */
  .pr-main { max-width: 1100px; margin: 0 auto; padding: 40px 24px; }
  .pr-page-header { margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px; }
  .pr-page-title { font-family: 'Playfair Display', serif; font-size: 30px; font-weight: 700; color: var(--navy); letter-spacing: -0.5px; margin-bottom: 5px; }
  .pr-page-sub { color: var(--slate); font-size: 14px; font-weight: 300; }

  /* Status Badge */
  .pr-status-badge { display: inline-flex; align-items: center; gap: 7px; border-radius: 999px; padding: 8px 16px; font-weight: 700; font-size: 13px; border-width: 1px; border-style: solid; }

  /* Live update */
  .pr-live { background:#DCFCE7; border:1px solid #86EFAC; color:#166534; border-radius:12px; padding:11px 16px; font-size:13px; font-weight:600; display:flex; align-items:center; gap:9px; margin-bottom:20px; animation:prPop 0.3s ease; }
  @keyframes prPop { from{transform:scale(0.97);opacity:0} to{transform:scale(1);opacity:1} }
  .pr-live-dot { width:8px; height:8px; border-radius:50%; background:#16A34A; animation:prPulse 1.4s infinite; }
  @keyframes prPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(1.3)} }

  /* Two column layout */
  .pr-two-col { display: grid; grid-template-columns: minmax(0,1.2fr) minmax(0,0.8fr); gap: 16px; margin-bottom: 24px; }
  @media (max-width: 768px) { .pr-two-col { grid-template-columns: 1fr; } }

  /* Cards */
  .pr-card { background: #fff; border: 1px solid var(--border); border-radius: 18px; padding: 24px; box-shadow: 0 2px 12px rgba(10,22,40,0.05); }
  .pr-card-title { font-family: 'Playfair Display', serif; font-size: 16px; font-weight: 700; color: var(--navy); margin-bottom: 14px; display: flex; align-items: center; gap: 7px; }

  /* OCR Box */
  .pr-ocr { background: var(--off-white); border: 1px solid var(--border); border-radius: 10px; padding: 13px 15px; font-size: 12px; color: #475569; line-height: 1.7; max-height: 120px; overflow-y: auto; white-space: pre-wrap; word-break: break-word; font-family: 'Courier New', monospace; margin-bottom: 18px; }

  /* Medicine Chips */
  .pr-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
  .pr-chip { background: #EFF6FF; color: #1D4ED8; border: 1px solid #BFDBFE; border-radius: 999px; padding: 5px 12px; font-weight: 600; font-size: 12px; display: flex; align-items: center; gap: 5px; }
  .pr-chip-confidence { font-size: 10px; opacity: 0.75; font-weight: 700; }

  /* Structured Medicine Cards */
  .pr-med-list { display: grid; gap: 8px; }
  .pr-med-item { background: var(--off-white); border: 1px solid var(--border); border-radius: 11px; padding: 11px 15px; transition: border-color 0.2s; }
  .pr-med-item:hover { border-color: var(--teal); }
  .pr-med-name { font-weight: 700; color: var(--navy); font-size: 14px; margin-bottom: 4px; }
  .pr-med-meta { font-size: 12px; color: var(--slate); display: flex; gap: 10px; flex-wrap: wrap; font-weight: 300; }
  .pr-med-meta span { display: flex; align-items: center; gap: 3px; }

  /* Prescription Image */
  .pr-rx-img { width: 100%; max-height: 480px; object-fit: contain; border: 1px solid var(--border); border-radius: 12px; background: var(--off-white); display: block; cursor: zoom-in; transition: transform 0.2s; }
  .pr-rx-img:hover { transform: scale(1.01); }
  .pr-rx-no-img { border: 1px dashed var(--border); border-radius: 12px; padding: 40px; color: var(--slate); text-align: center; font-size: 13px; display: flex; flex-direction: column; align-items: center; gap: 8px; }

  /* Waiting state */
  .pr-waiting { background: #FFF7ED; border: 1px solid #FDBA74; color: #9A3412; border-radius: 14px; padding: 16px 20px; font-weight: 600; font-size: 14px; display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }

  /* Offers Section */
  .pr-offers-title { font-family: 'Playfair Display', serif; font-size: 22px; font-weight: 700; color: var(--navy); margin-bottom: 18px; letter-spacing: -0.3px; }
  .pr-offers-grid { display: grid; grid-template-columns: repeat(auto-fill,minmax(300px,1fr)); gap: 16px; margin-bottom: 24px; }

  .pr-offer-card { background: #fff; border: 1px solid var(--border); border-radius: 18px; overflow: hidden; transition: box-shadow 0.2s, transform 0.2s; box-shadow: 0 2px 12px rgba(10,22,40,0.05); }
  .pr-offer-card:hover { box-shadow: 0 8px 28px rgba(10,22,40,0.10); transform: translateY(-2px); }
  .pr-offer-header { padding: 18px 22px 14px; border-bottom: 1px solid #F0F2F7; background: #FAFBFC; }
  .pr-offer-pharmacy { font-family: 'Playfair Display', serif; font-size: 17px; font-weight: 700; color: var(--navy); margin-bottom: 3px; }
  .pr-offer-address { font-size: 12px; color: var(--slate); font-weight: 300; }
  .pr-offer-body { padding: 18px 22px; }
  .pr-offer-price { font-family: 'Playfair Display', serif; font-size: 26px; font-weight: 700; color: var(--navy); margin-bottom: 4px; }
  .pr-offer-delivery { font-size: 12.5px; color: var(--slate); margin-bottom: 16px; font-weight: 300; }
  .pr-offer-meds-label { font-size: 11px; font-weight: 700; color: var(--slate); text-transform: uppercase; letter-spacing: 0.4px; margin-bottom: 8px; }
  .pr-offer-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
  .pr-offer-chip-ok { background: #ECFDF5; color: #166534; border: 1px solid #BBF7D0; border-radius: 999px; padding: 4px 10px; font-size: 12px; font-weight: 700; }
  .pr-offer-chip-no { background: #FEF2F2; color: #991B1B; border: 1px solid #FECACA; border-radius: 999px; padding: 4px 10px; font-size: 12px; font-weight: 700; }
  .pr-offer-footer { padding: 14px 22px; border-top: 1px solid var(--border); }

  /* Buttons */
  .pr-btn { border: none; border-radius: 11px; padding: 12px 20px; font-family: 'Outfit', sans-serif; font-size: 14px; font-weight: 700; cursor: pointer; transition: all 0.18s; display: inline-flex; align-items: center; gap: 7px; width: 100%; justify-content: center; }
  .pr-btn:disabled { opacity: 0.55; cursor: not-allowed; }
  .pr-btn-primary { background: linear-gradient(135deg, var(--navy), #1e3a6e); color: #fff; box-shadow: 0 3px 12px rgba(10,22,40,0.2); }
  .pr-btn-primary:hover:not(:disabled) { box-shadow: 0 6px 20px rgba(10,22,40,0.3); transform: translateY(-1px); }
  .pr-btn-teal { background: var(--teal); color: #fff; box-shadow: 0 2px 8px rgba(0,201,167,0.3); }
  .pr-btn-teal:hover:not(:disabled) { background: #00b096; }

  /* Error / Loading */
  .pr-error-screen { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 60vh; gap: 16px; font-family: 'Outfit', sans-serif; }
  .pr-loading { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 60vh; gap: 14px; }
  .pr-spinner { width: 40px; height: 40px; border: 3px solid var(--border); border-top-color: var(--navy); border-radius: 50%; animation: prSpin 0.8s linear infinite; }
  @keyframes prSpin { to { transform: rotate(360deg); } }

  @media (max-width: 600px) { .pr-main { padding: 20px 16px; } .pr-nav { padding: 0 16px; } }
`;

const STATUS_STYLE = {
  uploaded:           { label: "Uploaded",           bg: "#F1F5F9", text: "#475569", border: "#CBD5E1", icon: "📤" },
  ai_processing:      { label: "AI Processing",      bg: "#DBEAFE", text: "#1D4ED8", border: "#93C5FD", icon: "🤖" },
  ai_verified:        { label: "AI Verified",         bg: "#DCFCE7", text: "#166534", border: "#86EFAC", icon: "✅" },
  manual_review:      { label: "Manual Review",       bg: "#FFF7ED", text: "#9A3412", border: "#FDBA74", icon: "🔍" },
  sent_to_pharmacies: { label: "Sent to Pharmacies",  bg: "#EDE9FE", text: "#5B21B6", border: "#C4B5FD", icon: "📤" },
  pharmacy_responded: { label: "Pharmacy Responded",  bg: "#ECFEFF", text: "#155E75", border: "#A5F3FC", icon: "🏪" },
  completed:          { label: "Completed",           bg: "#DCFCE7", text: "#166534", border: "#86EFAC", icon: "🎉" },
};

function getUnavailableFromOffer(offer) {
  const explicit = Array.isArray(offer?.unavailableMedicines) ? offer.unavailableMedicines.map((i) => String(i || "").trim()).filter(Boolean) : [];
  if (explicit.length > 0) return [...new Set(explicit)];
  return [...new Set(String(offer?.notes || "").split(",").map((s) => s.trim()).filter(Boolean))];
}

function formatCurrency(v) { return `₹${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`; }

const IconPill = () => <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/></svg>;

function PrescriptionResult() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [prescription, setPrescription] = useState(null);
  const [matchedPharmacies, setMatchedPharmacies] = useState([]);
  const [pharmacyOffers, setPharmacyOffers] = useState([]);
  const [error, setError] = useState("");
  const [creatingOrderFor, setCreatingOrderFor] = useState("");
  const [liveMessage, setLiveMessage] = useState("");

  if (!document.getElementById("mf-prx-css")) {
    const el = document.createElement("style"); el.id = "mf-prx-css"; el.textContent = styles; document.head.appendChild(el);
  }

  const fetchData = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) { setError("Please login."); setLoading(false); return; }
      const auth = { headers: { Authorization: `Bearer ${token}` } };
      const prescRes = await axios.get(`http://localhost:5000/api/prescriptions/${id}`, auth);
      const prescData = prescRes.data;
      setPrescription(prescData); setError("");

      if (prescData?.status === "ai_verified") {
        try { const r = await axios.get(`http://localhost:5000/api/pharmacies/match/${id}`, auth); setMatchedPharmacies(r.data || []); }
        catch { setMatchedPharmacies([]); }
      } else { setMatchedPharmacies([]); }

      if (["manual_review","sent_to_pharmacies","pharmacy_responded"].includes(prescData?.status)) {
        try { const r = await axios.get(`http://localhost:5000/api/pharmacy/offers/${id}`, auth); setPharmacyOffers(r.data || []); }
        catch { setPharmacyOffers([]); }
      } else { setPharmacyOffers([]); }
    } catch { setError("Failed to load prescription analysis."); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    socket.emit("join-prescription", id);
    const onPrescUpdate = (data) => {
      if (String(data?.prescriptionId) !== String(id)) return;
      setLiveMessage(`Status updated to: ${String(data.status).replace(/_/g, " ")}`);
      fetchData();
    };
    const onNewOffer = (data) => {
      if (String(data?.prescriptionId) !== String(id)) return;
      setLiveMessage("New pharmacy offer received!");
      fetchData();
    };
    socket.on("prescription-update", onPrescUpdate);
    socket.on("new-offer", onNewOffer);
    return () => { socket.off("prescription-update", onPrescUpdate); socket.off("new-offer", onNewOffer); };
  }, [fetchData, id]);

  const createOrder = async (pharmacyId, totalPrice = 0) => {
    const token = localStorage.getItem("token");
    if (!token) { alert("Please login again."); return; }
    setCreatingOrderFor(String(pharmacyId));
    try {
      const res = await axios.post("http://localhost:5000/api/orders/create", { prescriptionId: id, pharmacyId, totalPrice }, { headers: { Authorization: `Bearer ${token}` } });
      const orderId = res?.data?.orderId;
      if (orderId) { navigate(`/order/${orderId}`); return; }
      alert("Order created but order ID was missing.");
    } catch { alert("Failed to create order."); }
    finally { setCreatingOrderFor(""); }
  };

  const Navbar = () => (
    <nav className="pr-nav">
      <div className="pr-nav-brand"><div className="pr-nav-mark"><IconPill /></div><span className="pr-nav-name">Medi<em>Flow</em></span></div>
      <div className="pr-nav-right">
        <NotificationBell />
        <button className="pr-nav-btn ghost" onClick={() => navigate("/patient-dashboard")}>← Dashboard</button>
      </div>
    </nav>
  );

  if (loading) return (
    <div className="pr-wrap"><Navbar />
      <div className="pr-loading"><div className="pr-spinner" /><p style={{ color:"#8A95A8", fontFamily:"'Outfit', sans-serif" }}>Analysing prescription…</p></div>
    </div>
  );

  if (error) return (
    <div className="pr-wrap"><Navbar />
      <div className="pr-error-screen">
        <p style={{ fontSize: 40 }}>⚠️</p>
        <p style={{ fontFamily:"'Playfair Display', serif", fontSize:22, fontWeight:700, color:"#0A1628" }}>{error}</p>
        <button className="pr-btn pr-btn-teal" style={{ width:"auto" }} onClick={() => navigate("/patient-dashboard")}>← Back to Dashboard</button>
      </div>
    </div>
  );

  const aiAnalysis = prescription?.aiAnalysis || {};
  const rawText = aiAnalysis.ocrText || aiAnalysis.raw_text || "";
  const isNonPrescription = aiAnalysis?.isPrescription === false || aiAnalysis?.documentType === "non_prescription";
  const isManualOrSent = ["manual_review","sent_to_pharmacies"].includes(prescription?.status);
  const isAiVerified = prescription?.status === "ai_verified";
  const isPharmacyResponded = prescription?.status === "pharmacy_responded";

  const matchedMedicines =
    aiAnalysis.matchedMedicines?.map((m) => ({ name: m.name, score: m.score })) ||
    (prescription?.detectedMedicines || []).map((name, i) => {
      const sv = prescription?.confidenceScores?.[i];
      const score = typeof sv === "number" ? sv : typeof sv?.confidence === "number" ? sv.confidence : null;
      return { name, score };
    });

  const structuredMedicines = Array.isArray(prescription?.medicines) ? prescription.medicines : [];
  const statusCfg = STATUS_STYLE[prescription?.status] || { label: prescription?.status, bg:"#F1F5F9", text:"#475569", border:"#CBD5E1", icon:"●" };
  const showOffers  = (isManualOrSent || isPharmacyResponded) && pharmacyOffers.length > 0;
  const showMatched = isAiVerified;

  return (
    <div className="pr-wrap">
      <Navbar />
      <main className="pr-main">
        <div className="pr-page-header">
          <div>
            <h1 className="pr-page-title">Prescription Analysis</h1>
            <p className="pr-page-sub">Review AI results and confirm your pharmacy order</p>
          </div>
          <div className="pr-status-badge" style={{ background: statusCfg.bg, color: statusCfg.text, borderColor: statusCfg.border }}>
            {statusCfg.icon} {statusCfg.label}
          </div>
        </div>

        {liveMessage && <div className="pr-live"><div className="pr-live-dot" />{liveMessage}</div>}

        {/* Analysis + Preview */}
        <div className="pr-two-col">
          <div className="pr-card">
            {rawText && (
              <>
                <p className="pr-card-title">🤖 Raw OCR Text</p>
                <div className="pr-ocr">{rawText}</div>
              </>
            )}
            {matchedMedicines.length > 0 && (
              <>
                <p className="pr-card-title">🔍 Detected Medicines</p>
                <div className="pr-chips">
                  {matchedMedicines.map((m, i) => (
                    <span className="pr-chip" key={i}>
                      💊 {m.name}
                      {typeof m.score === "number" && <span className="pr-chip-confidence">{m.score}%</span>}
                    </span>
                  ))}
                </div>
              </>
            )}
            <p className="pr-card-title">📋 Extracted Medicines</p>
            {structuredMedicines.length === 0 ? (
              <p style={{ color:"#8A95A8", fontSize:13, fontWeight:300 }}>
                {prescription?.status === "ai_processing"
                  ? "AI is processing your prescription…"
                  : prescription?.status === "uploaded"
                    ? "AI analysis is not completed for this upload yet."
                  : "No structured medicines extracted yet."}
              </p>
            ) : (
              <div className="pr-med-list">
                {structuredMedicines.map((m, i) => (
                  <div className="pr-med-item" key={i}>
                    <p className="pr-med-name">{m.name || "Unknown medicine"}</p>
                    <div className="pr-med-meta">
                      {m.dosage && <span>💊 {m.dosage}</span>}
                      {m.frequency && <span>🕐 {m.frequency}</span>}
                      <span>📦 Qty: {m.quantity || 1}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pr-card">
            <p className="pr-card-title">📄 Prescription Preview</p>
            {prescription?.fileUrl ? (
              <img src={prescription.fileUrl} alt="Prescription" className="pr-rx-img" onClick={() => window.open(prescription.fileUrl, "_blank")} />
            ) : (
              <div className="pr-rx-no-img"><span style={{ fontSize:32 }}>📄</span><span>No prescription image available</span></div>
            )}
          </div>
        </div>

        {/* Waiting */}
        {isNonPrescription && (
          <div className="pr-waiting" style={{ background: "#FEF2F2", borderColor: "#FECACA", color: "#991B1B" }}>
            ❌ This upload does not look like a medical prescription. Please upload a valid prescription image.
          </div>
        )}
        {!isNonPrescription && isManualOrSent && pharmacyOffers.length === 0 && (
          <div className="pr-waiting">⏳ Waiting for pharmacy responses. You can confirm an order as soon as an offer arrives.</div>
        )}

        {/* Pharmacy Offers */}
        {showOffers && (
          <>
            <p className="pr-offers-title">Available Pharmacy Offers</p>
            <div className="pr-offers-grid">
              {pharmacyOffers.map((offer) => {
                const unavailable = getUnavailableFromOffer(offer);
                const isCreating = creatingOrderFor === String(offer.pharmacyId);
                return (
                  <div className="pr-offer-card" key={offer.id}>
                    <div className="pr-offer-header">
                      <p className="pr-offer-pharmacy">{offer.pharmacyName}</p>
                      <p className="pr-offer-address">{offer.pharmacyAddress || "Address not provided"}</p>
                    </div>
                    <div className="pr-offer-body">
                      <p className="pr-offer-price">{formatCurrency(offer.price)}</p>
                      <p className="pr-offer-delivery">🚚 {offer.deliveryTime || "Delivery time not specified"}</p>
                      {(offer.availableMedicines || []).length > 0 && (
                        <>
                          <p className="pr-offer-meds-label">✅ Available</p>
                          <div className="pr-offer-chips">{offer.availableMedicines.map((name, i) => <span className="pr-offer-chip-ok" key={i}>{name}</span>)}</div>
                        </>
                      )}
                      {unavailable.length > 0 && (
                        <>
                          <p className="pr-offer-meds-label" style={{ color:"#991B1B" }}>❌ Unavailable</p>
                          <div className="pr-offer-chips">{unavailable.map((name, i) => <span className="pr-offer-chip-no" key={i}>{name}</span>)}</div>
                        </>
                      )}
                    </div>
                    <div className="pr-offer-footer">
                      <button className="pr-btn pr-btn-primary" onClick={() => createOrder(offer.pharmacyId, offer.price)} disabled={isCreating}>
                        {isCreating ? "⏳ Creating Order…" : "✅ Confirm Order"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Matched Pharmacies (AI verified) */}
        {showMatched && (
          <>
            <p className="pr-offers-title">Matched Pharmacies</p>
            {matchedPharmacies.length === 0 ? (
              <p style={{ color:"#8A95A8", fontSize:14, fontWeight:300 }}>No pharmacies with matching stock found yet.</p>
            ) : (
              <div className="pr-offers-grid">
                {matchedPharmacies.map((pharmacy) => {
                  const isCreating = creatingOrderFor === String(pharmacy.pharmacyId);
                  return (
                    <div className="pr-offer-card" key={pharmacy.pharmacyId}>
                      <div className="pr-offer-header">
                        <p className="pr-offer-pharmacy">{pharmacy.pharmacy}</p>
                        <p className="pr-offer-address">{pharmacy.distance_km != null ? `📍 ${pharmacy.distance_km} km away` : "Distance unavailable"}</p>
                      </div>
                      <div className="pr-offer-body">
                        <p className="pr-offer-price">{formatCurrency(pharmacy.suggested_total_price ?? 0)}</p>
                        <p className="pr-offer-delivery">Suggested total price</p>
                        {(pharmacy.available_medicines || []).length > 0 && (
                          <>
                            <p className="pr-offer-meds-label">✅ In Stock</p>
                            <div className="pr-offer-chips">{pharmacy.available_medicines.map((name, i) => <span className="pr-offer-chip-ok" key={i}>{name}</span>)}</div>
                          </>
                        )}
                      </div>
                      <div className="pr-offer-footer">
                        <button className="pr-btn pr-btn-primary" onClick={() => createOrder(pharmacy.pharmacyId, pharmacy.suggested_total_price ?? 0)} disabled={isCreating}>
                          {isCreating ? "⏳ Creating Order…" : "✅ Confirm Order"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default PrescriptionResult;
