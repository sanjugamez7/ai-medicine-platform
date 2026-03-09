import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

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

  .phd-wrap { min-height: 100vh; background: var(--off-white); font-family: 'Outfit', sans-serif; }

  /* ── Navbar ── */
  .phd-nav {
    background: var(--navy);
    padding: 0 32px; height: 64px;
    display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 100;
    box-shadow: 0 2px 24px rgba(10,22,40,0.28);
    border-bottom: 1px solid var(--border);
  }
  .phd-nav::after {
    content: '';
    position: absolute;
    bottom: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, var(--teal), #007AFF);
    pointer-events: none;
  }
  .phd-nav-brand { display: flex; align-items: center; gap: 12px; }
  .phd-nav-mark {
    width: 36px; height: 36px;
    background: linear-gradient(135deg, var(--teal), #009f88);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 0 1px rgba(0,201,167,0.4), 0 4px 14px rgba(0,201,167,0.22);
  }
  .phd-nav-mark svg { width: 18px; height: 18px; }
  .phd-nav-name {
    font-family: 'Playfair Display', serif;
    font-size: 20px; font-weight: 700; color: var(--white);
  }
  .phd-nav-name em { font-style: normal; color: var(--teal); }
  .phd-nav-badge {
    background: var(--teal-dim);
    border: 1px solid rgba(0,201,167,0.3);
    color: var(--teal);
    border-radius: 999px; padding: 3px 12px;
    font-size: 11px; font-weight: 700; letter-spacing: 0.4px;
    margin-left: 4px; text-transform: uppercase;
  }
  .phd-nav-right { display: flex; align-items: center; gap: 8px; }
  .phd-nav-btn {
    border-radius: 9px; padding: 7px 16px;
    font-size: 13px; font-weight: 600; cursor: pointer;
    font-family: 'Outfit', sans-serif; transition: all 0.2s; border: none;
  }
  .phd-nav-btn.outline {
    background: rgba(255,255,255,0.07);
    border: 1px solid var(--border);
    color: rgba(255,255,255,0.65);
  }
  .phd-nav-btn.outline:hover { background: rgba(255,255,255,0.13); color: #fff; }

  /* ── Main ── */
  .phd-main { max-width: 1160px; margin: 0 auto; padding: 36px 24px; }

  /* Header */
  .phd-header { margin-bottom: 28px; }
  .phd-eyebrow {
    font-size: 11px; font-weight: 700; color: var(--teal);
    text-transform: uppercase; letter-spacing: 1.1px; margin-bottom: 6px;
  }
  .phd-header-title {
    font-family: 'Playfair Display', serif;
    font-size: 30px; font-weight: 700; color: var(--navy);
    letter-spacing: -0.5px; margin-bottom: 5px;
  }
  .phd-header-sub { color: var(--slate); font-size: 14px; font-weight: 300; }

  /* Summary chips */
  .phd-summary { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 32px; }
  .phd-chip {
    background: var(--white);
    border: 1.5px solid #E0E4EE;
    border-radius: 14px; padding: 16px 22px;
    box-shadow: 0 2px 12px rgba(10,22,40,0.05);
    min-width: 148px;
    transition: box-shadow 0.2s;
  }
  .phd-chip:hover { box-shadow: 0 6px 22px rgba(10,22,40,0.09); }
  .phd-chip-label { font-size: 11px; font-weight: 700; color: var(--slate); text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 5px; }
  .phd-chip-value { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 700; color: var(--navy); }

  /* Error / States */
  .phd-error {
    display: flex; align-items: center; gap: 9px;
    background: #FFF5F5; border: 1px solid #FCC;
    color: #C53030; border-radius: 10px;
    padding: 12px 16px; font-size: 13.5px; margin-bottom: 20px; font-weight: 500;
  }
  .phd-state {
    background: var(--white); border: 1.5px solid #E0E4EE;
    border-radius: 18px; padding: 56px 24px;
    text-align: center; color: var(--slate); font-size: 15px;
    box-shadow: 0 2px 12px rgba(10,22,40,0.05);
  }
  .phd-state-icon { font-size: 40px; margin-bottom: 14px; }
  .phd-state-title { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: var(--navy); margin-bottom: 6px; }

  /* Prescription Cards */
  .phd-cards { display: grid; gap: 22px; }
  .phd-card {
    background: var(--white);
    border: 1.5px solid #E0E4EE;
    border-radius: 20px;
    box-shadow: 0 4px 20px rgba(10,22,40,0.07);
    overflow: hidden;
    transition: box-shadow 0.2s;
  }
  .phd-card:hover { box-shadow: 0 8px 32px rgba(10,22,40,0.11); }

  /* Card Header */
  .phd-card-head {
    background: #F7F9FC;
    border-bottom: 1.5px solid #E0E4EE;
    padding: 16px 24px;
    display: flex; align-items: center;
    justify-content: space-between; gap: 12px; flex-wrap: wrap;
  }
  .phd-card-id { font-family: 'Playfair Display', serif; font-size: 14px; font-weight: 700; color: var(--navy); }
  .phd-card-file { font-size: 13px; color: var(--navy); font-weight: 600; margin-top: 0; }
  .phd-card-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

  .phd-badge { border-radius: 999px; padding: 5px 14px; font-size: 12px; font-weight: 700; border: 1px solid; }
  .phd-price-chip {
    background: #F0FDF9; border: 1px solid #99F6E4;
    color: #0D9373; border-radius: 9px;
    padding: 5px 12px; font-size: 13px; font-weight: 700;
  }

  /* Card Body */
  .phd-card-body { display: grid; grid-template-columns: 1fr 1fr; gap: 0; }
  @media (max-width: 860px) { .phd-card-body { grid-template-columns: 1fr; } }
  .phd-col { padding: 24px; }
  .phd-col + .phd-col { border-left: 1.5px solid #E0E4EE; }
  @media (max-width: 860px) { .phd-col + .phd-col { border-left: none; border-top: 1.5px solid #E0E4EE; } }

  .phd-sub-heading {
    font-family: 'Playfair Display', serif;
    font-size: 14px; font-weight: 700; color: var(--navy);
    margin-bottom: 12px;
    display: flex; align-items: center; gap: 7px;
  }

  /* Medicine pills */
  .phd-pills { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; }
  .phd-pill {
    background: #F0F2F7; border: 1px solid #E0E4EE;
    border-radius: 999px; padding: 5px 12px;
    font-size: 12px; color: var(--navy); font-weight: 500;
  }

  /* Fields */
  .phd-field { margin-bottom: 13px; }
  .phd-label { font-size: 12px; font-weight: 600; color: var(--navy); margin-bottom: 6px; display: block; }
  .phd-input {
    width: 100%; border: 1.5px solid #DDE1EA;
    border-radius: 10px; padding: 10px 14px;
    font-size: 14px; color: var(--navy); outline: none;
    background: var(--off-white); font-family: 'Outfit', sans-serif;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .phd-input:focus { border-color: var(--teal); background: #fff; box-shadow: 0 0 0 3px rgba(0,201,167,0.12); }
  .phd-input[readonly] { background: #F0FDF9; color: #0D9373; font-weight: 600; }
  .phd-input::placeholder { color: #B8C0CE; }

  /* Dropdown */
  .phd-dropdown {
    border: 1.5px solid #DDE1EA; border-radius: 12px;
    max-height: 148px; overflow-y: auto;
    margin-top: 4px; background: var(--white);
    box-shadow: 0 8px 24px rgba(10,22,40,0.12);
    z-index: 10; position: relative;
  }
  .phd-dropdown-item {
    padding: 10px 14px; font-size: 13px; cursor: pointer;
    color: var(--navy); border-bottom: 1px solid #F0F2F7;
    transition: background 0.15s; font-family: 'Outfit', sans-serif;
  }
  .phd-dropdown-item:hover { background: #F0FDF9; color: #0D9373; }

  /* Row grid */
  .phd-row { display: grid; grid-template-columns: 1fr 80px auto; gap: 9px; align-items: end; margin-bottom: 12px; }

  /* Buttons */
  .phd-btn {
    border-radius: 10px; padding: 10px 16px;
    font-size: 13px; font-weight: 700; cursor: pointer;
    font-family: 'Outfit', sans-serif; border: none; transition: all 0.2s;
    display: inline-flex; align-items: center; gap: 6px;
  }
  .phd-btn.primary { background: linear-gradient(135deg, var(--navy), #1e3a6e); color: #fff; box-shadow: 0 4px 14px rgba(10,22,40,0.2); }
  .phd-btn.primary:hover { box-shadow: 0 6px 22px rgba(10,22,40,0.3); transform: translateY(-1px); }
  .phd-btn.teal { background: linear-gradient(135deg, var(--teal), #009f88); color: #fff; box-shadow: 0 3px 12px rgba(0,201,167,0.3); }
  .phd-btn.teal:hover { box-shadow: 0 5px 18px rgba(0,201,167,0.4); transform: translateY(-1px); }
  .phd-btn.danger { background: #FFF5F5; color: #C53030; border: 1px solid #FCC; padding: 5px 10px; font-size: 12px; }
  .phd-btn.danger:hover { background: #FCC; }
  .phd-btn.ghost { background: var(--off-white); color: var(--navy); border: 1.5px solid #DDE1EA; }
  .phd-btn.ghost:hover { border-color: var(--navy); }
  .phd-btn.reject { background: #FFF5F5; color: #B42318; border: 1.5px solid #FECACA; }
  .phd-btn.reject:hover { background: #FEE2E2; }

  /* Selected medicine list */
  .phd-med-item {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    border: 1.5px solid #E0E4EE; border-radius: 10px;
    padding: 10px 14px; margin-bottom: 6px; background: var(--off-white);
  }
  .phd-med-name { font-size: 13px; font-weight: 600; color: var(--navy); }
  .phd-med-meta { font-size: 12px; color: var(--slate); }

  .phd-priced-item {
    border: 1px solid #99F6E4; border-radius: 10px;
    padding: 10px 14px; margin-bottom: 6px; background: #F0FDF9;
    font-size: 13px; color: #0D9373; font-weight: 500;
  }

  /* Prescription image & OCR */
  .phd-img {
    width: 100%; height: 220px; object-fit: cover;
    border-radius: 12px; border: 1.5px solid #E0E4EE;
    display: block; margin-bottom: 16px;
  }
  .phd-img-placeholder {
    height: 140px; border: 1.5px dashed #C8D0E0;
    border-radius: 12px; display: flex;
    align-items: center; justify-content: center;
    color: var(--slate); font-size: 13px; margin-bottom: 16px;
    background: var(--off-white);
  }
  .phd-ocr {
    border: 1.5px solid #E0E4EE; border-radius: 12px;
    padding: 14px; background: var(--off-white);
    max-height: 160px; overflow-y: auto;
    font-size: 13px; color: #475569;
    line-height: 1.6; white-space: pre-wrap; font-family: 'Outfit', sans-serif;
  }

  /* Card Footer */
  .phd-card-foot {
    border-top: 1.5px solid #E0E4EE;
    padding: 20px 24px; background: #F7F9FC;
  }
  .phd-foot-grid {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 12px; margin-bottom: 16px;
  }
  .phd-foot-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .phd-total-badge {
    background: linear-gradient(135deg, var(--navy), #1e3a6e);
    color: #fff; border-radius: 10px; padding: 9px 18px;
    font-size: 14px; font-weight: 700; box-shadow: 0 4px 14px rgba(10,22,40,0.2);
  }
  .phd-price-err { color: #C53030; font-size: 12px; margin-top: 8px; font-weight: 500; }

  @media (max-width: 600px) {
    .phd-main { padding: 16px; }
    .phd-nav { padding: 0 16px; }
    .phd-row { grid-template-columns: 1fr; }
  }
`;

/* SVG Icons */
const IconPill = () => <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:18,height:18}}><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/></svg>;

function getStatusStyle(status) {
  const map = {
    manual_review:      { bg: "#FFFBEB", text: "#B45309", border: "#FCD34D", label: "Manual Review" },
    sent_to_pharmacies: { bg: "#EFF6FF", text: "#1D4ED8", border: "#BFDBFE", label: "Sent to Pharmacies" },
    pharmacy_responded: { bg: "#F0FDF9", text: "#0D9373", border: "#99F6E4", label: "Responded" },
  };
  return map[status] || { bg: "#F0F2F7", text: "#475569", border: "#E0E4EE", label: String(status || "Unknown").replace(/_/g, " ") };
}

function PharmacyDashboard() {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions]               = useState([]);
  const [formState, setFormState]                       = useState({});
  const [searchQueryById, setSearchQueryById]           = useState({});
  const [searchResultsById, setSearchResultsById]       = useState({});
  const [selectedMedicineById, setSelectedMedicineById] = useState({});
  const [selectedMedicinesById, setSelectedMedicinesById] = useState({});
  const [calculatedPriceById, setCalculatedPriceById]   = useState({});
  const [priceErrorById, setPriceErrorById]             = useState({});
  const [notesSearchResultsById, setNotesSearchResultsById] = useState({});
  const [reportingById, setReportingById]               = useState({});
  const [loading, setLoading]                           = useState(true);
  const [error, setError]                               = useState("");

  if (!document.getElementById("mf-phd-css")) {
    const el = document.createElement("style");
    el.id = "mf-phd-css";
    el.textContent = styles;
    document.head.appendChild(el);
  }

  const fetchManualPrescriptions = async () => {
    const token = localStorage.getItem("token");
    const role  = localStorage.getItem("role");
    if (!token) { setError("Please login to continue."); navigate("/login"); return; }
    if (role && role !== "pharmacy" && role !== "admin") {
      setError("Access denied for this account."); setLoading(false); return;
    }
    try {
      const res = await axios.get("http://localhost:5000/api/pharmacy/manual-prescriptions", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPrescriptions(res.data || []);
      setError("");
    } catch (e) {
      setError(e?.response?.data?.message || e?.response?.data?.error || "Failed to load manual prescriptions.");
      if (e?.response?.status === 401) navigate("/login");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchManualPrescriptions(); }, []); // eslint-disable-line

  const handleChange = (pid, field, value) =>
    setFormState((prev) => ({ ...prev, [pid]: { ...(prev[pid] || {}), [field]: value } }));

  const parseUnavailableMedicines = (value) =>
    [...new Set(String(value || "").split(",").map((s) => s.trim()).filter(Boolean))];

  const submitResponse = async (pid) => {
    const entry   = formState[pid] || {};
    const selMeds = selectedMedicinesById[pid] || [];
    const calc    = calculatedPriceById[pid] || {};
    const medicines = selMeds.length > 0
      ? selMeds.map((m) => m.name).filter(Boolean)
      : String(entry.availableMedicines || "").split(",").map((s) => s.trim()).filter(Boolean);
    const billItems = Array.isArray(calc.pricedItems) && calc.pricedItems.length > 0
      ? calc.pricedItems.map((m) => ({ name: m.name, dosage: m.dosage || "", quantity: Number(m.quantity || 0), unitPrice: Number(m.unitPrice || 0), linePrice: Number(m.linePrice || 0) }))
      : selMeds.map((m) => ({ name: m.name, dosage: m.dosage || "", quantity: Number(m.quantity || 0), unitPrice: 0, linePrice: 0 }));
    if (medicines.length === 0) { alert("Enter at least one medicine."); return; }
    const token = localStorage.getItem("token");
    if (!token) { alert("Please login again."); navigate("/login"); return; }
    try {
      await axios.post("http://localhost:5000/api/pharmacy/respond",
        { prescriptionId: pid, availableMedicines: medicines, unavailableMedicines: parseUnavailableMedicines(entry.notes || ""), billItems, price: Number(entry.price || 0), deliveryTime: entry.deliveryTime || "", notes: entry.notes || "" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchManualPrescriptions();
      alert("Response submitted successfully!");
    } catch (e) {
      alert(e?.response?.data?.message || e?.response?.data?.error || "Failed to submit response.");
    }
  };

  const reportFakePrescription = async (pid) => {
    const token = localStorage.getItem("token");
    if (!token) { alert("Please login again."); navigate("/login"); return; }
    const proceed = window.confirm("Report this prescription as potentially fake to admin and patient?");
    if (!proceed) return;
    const reason = window.prompt("Add a short reason (optional):", "") || "";

    setReportingById((prev) => ({ ...prev, [pid]: true }));
    try {
      await axios.post(
        "http://localhost:5000/api/pharmacy/report-fake",
        { prescriptionId: pid, reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchManualPrescriptions();
      alert("Reported to admin and patient.");
    } catch (e) {
      alert(e?.response?.data?.message || e?.response?.data?.error || "Failed to report prescription.");
    } finally {
      setReportingById((prev) => ({ ...prev, [pid]: false }));
    }
  };

  const searchMedicines = async (pid, query) => {
    setSearchQueryById((p) => ({ ...p, [pid]: query }));
    if (!query || query.trim().length < 2) { setSearchResultsById((p) => ({ ...p, [pid]: [] })); return; }
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`http://localhost:5000/api/medicine-catalog/search?q=${encodeURIComponent(query)}`, { headers: { Authorization: `Bearer ${token}` } });
      setSearchResultsById((p) => ({ ...p, [pid]: res.data || [] }));
    } catch { setSearchResultsById((p) => ({ ...p, [pid]: [] })); }
  };

  const selectMedicine = (pid, med) => {
    setSelectedMedicineById((p) => ({ ...p, [pid]: { medicineId: med._id, name: med.name, dosage: med.dosage || "", quantity: "" } }));
    setSearchResultsById((p) => ({ ...p, [pid]: [] }));
    setSearchQueryById((p) => ({ ...p, [pid]: `${med.name} ${med.dosage || ""}`.trim() }));
  };

  const setDraftQty = (pid, qty) =>
    setSelectedMedicineById((p) => ({ ...p, [pid]: { ...(p[pid] || {}), quantity: qty } }));

  const addMedicine = (pid) => {
    const draft = selectedMedicineById[pid];
    if (!draft?.name) return;
    const qty = Number(draft.quantity || 0);
    if (!qty || qty <= 0) { alert("Enter a valid quantity."); return; }
    setSelectedMedicinesById((p) => {
      const next = [...(p[pid] || []), { medicineId: draft.medicineId, name: draft.name, dosage: draft.dosage || "", quantity: qty }];
      calculateSuggestedPrice(pid, next);
      return { ...p, [pid]: next };
    });
    setSelectedMedicineById((p) => ({ ...p, [pid]: { medicineId: "", name: "", dosage: "", quantity: "" } }));
    setSearchQueryById((p) => ({ ...p, [pid]: "" }));
  };

  const removeMedicine = (pid, idx) => {
    setSelectedMedicinesById((p) => {
      const next = (p[pid] || []).filter((_, i) => i !== idx);
      if (next.length > 0) calculateSuggestedPrice(pid, next);
      else {
        setCalculatedPriceById((c) => ({ ...c, [pid]: null }));
        handleChange(pid, "price", "");
        handleChange(pid, "availableMedicines", "");
        setPriceErrorById((e) => ({ ...e, [pid]: "" }));
      }
      return { ...p, [pid]: next };
    });
  };

  const calculateSuggestedPrice = async (pid, override = null) => {
    const meds = Array.isArray(override) ? override : (selectedMedicinesById[pid] || []);
    if (meds.length === 0) { setPriceErrorById((p) => ({ ...p, [pid]: "Add medicines first." })); return; }
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("http://localhost:5000/api/pharmacy/calculate-price", { medicines: meds }, { headers: { Authorization: `Bearer ${token}` } });
      setCalculatedPriceById((p) => ({ ...p, [pid]: res.data }));
      setPriceErrorById((p) => ({ ...p, [pid]: "" }));
      handleChange(pid, "price", res.data?.totalPrice || 0);
      handleChange(pid, "availableMedicines", (res.data?.availableMedicines || []).join(", "));
    } catch (e) {
      setPriceErrorById((p) => ({ ...p, [pid]: e?.response?.data?.message || "Failed to calculate price." }));
    }
  };

  const searchUnavailable = async (pid, value) => {
    handleChange(pid, "notes", value);
    const parts = String(value || "").split(",");
    const token = String(parts[parts.length - 1] || "").trim();
    if (!token || token.length < 2) { setNotesSearchResultsById((p) => ({ ...p, [pid]: [] })); return; }
    try {
      const authToken = localStorage.getItem("token");
      const res = await axios.get(`http://localhost:5000/api/medicine-catalog/search?q=${encodeURIComponent(token)}`, { headers: { Authorization: `Bearer ${authToken}` } });
      const selected = selectedMedicinesById[pid] || [];
      const selNames = new Set(selected.map((m) => m.name.trim().toLowerCase()));
      const noteParts = String(value || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
      const filtered = (res.data || []).filter((m) => {
        const n = m.name.trim().toLowerCase();
        return !selNames.has(n) && !noteParts.includes(n);
      });
      setNotesSearchResultsById((p) => ({ ...p, [pid]: filtered }));
    } catch { setNotesSearchResultsById((p) => ({ ...p, [pid]: [] })); }
  };

  const selectUnavailable = (pid, med) => {
    const label   = `${med.name}${med.dosage ? ` ${med.dosage}` : ""}`.trim();
    const current = String(formState[pid]?.notes || "");
    const parts   = current.split(",");
    const prefix  = parts.slice(0, -1).map((s) => s.trim()).filter(Boolean);
    const exists  = prefix.some((s) => s.toLowerCase() === label.toLowerCase());
    const next    = exists ? prefix : [...prefix, label];
    handleChange(pid, "notes", `${next.join(", ")}${next.length > 0 ? ", " : ""}`);
    setNotesSearchResultsById((p) => ({ ...p, [pid]: [] }));
  };

  const totalSuggested = prescriptions.reduce((s, p) => s + Number(p.suggestedTotalPrice || 0), 0);

  return (
    <div className="phd-wrap">
      {/* Navbar */}
      <nav className="phd-nav">
        <div className="phd-nav-brand">
          <div className="phd-nav-mark"><IconPill /></div>
          <span className="phd-nav-name">Medi<em>Flow</em></span>
          <span className="phd-nav-badge">Pharmacy</span>
        </div>
        <div className="phd-nav-right">
          <button className="phd-nav-btn outline" onClick={() => navigate("/pharmacy-inventory")}>Inventory</button>
          <button className="phd-nav-btn outline" onClick={() => navigate("/pharmacy-orders")}>Orders</button>
          <button className="phd-nav-btn outline" onClick={() => { localStorage.clear(); window.location.href = "/"; }}>Sign Out</button>
        </div>
      </nav>

      <main className="phd-main">
        <div className="phd-header">
          <div className="phd-eyebrow">Pharmacy Portal</div>
          <h1 className="phd-header-title">Manual Prescription Review</h1>
          <p className="phd-header-sub">Review prescriptions, add available medicines and send your response to patients.</p>
        </div>

        <div className="phd-summary">
          <div className="phd-chip">
            <p className="phd-chip-label">Open Reviews</p>
            <p className="phd-chip-value">{loading ? "—" : prescriptions.length}</p>
          </div>
          <div className="phd-chip">
            <p className="phd-chip-label">Total Suggested</p>
            <p className="phd-chip-value" style={{ fontSize: 20 }}>Rs {totalSuggested.toFixed(2)}</p>
          </div>
        </div>

        {error && <div className="phd-error">⚠️ {error}</div>}

        {loading && (
          <div className="phd-state">
            <div className="phd-state-icon">⏳</div>
            <p className="phd-state-title">Loading…</p>
            <p>Fetching prescriptions for review.</p>
          </div>
        )}

        {!loading && prescriptions.length === 0 && !error && (
          <div className="phd-state">
            <div className="phd-state-icon">🎉</div>
            <p className="phd-state-title">All clear!</p>
            <p>No prescriptions pending review right now.</p>
          </div>
        )}

        <div className="phd-cards">
          {prescriptions.map((item) => {
            const selMeds   = selectedMedicinesById[item._id] || [];
            const searchRes = searchResultsById[item._id]     || [];
            const notesRes  = notesSearchResultsById[item._id] || [];
            const calc      = calculatedPriceById[item._id];
            const st        = getStatusStyle(item.status);

            return (
              <div className="phd-card" key={item._id}>
                <div className="phd-card-head">
                  <div>
                    <p className="phd-card-file">{item.file || "No file attached"}</p>
                  </div>
                  <div className="phd-card-meta">
                    <span className="phd-badge" style={{ background: st.bg, color: st.text, borderColor: st.border }}>{st.label}</span>
                    <span className="phd-price-chip">Rs {Number(item.suggestedTotalPrice || 0).toFixed(2)} suggested</span>
                  </div>
                </div>

                <div className="phd-card-body">
                  {/* Left col */}
                  <div className="phd-col">
                    <p className="phd-sub-heading">📋 Prescribed Medicines</p>
                    {Array.isArray(item.medicines) && item.medicines.length > 0 ? (
                      <div className="phd-pills" style={{ marginBottom: 20 }}>
                        {item.medicines.map((m, i) => (
                          <span className="phd-pill" key={i}>
                            {m.name || "Unknown"}{m.dosage ? ` · ${m.dosage}` : ""}{m.quantity ? ` × ${m.quantity}` : ""}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p style={{ color: "var(--slate)", fontSize: 13, marginBottom: 16 }}>No structured medicines available.</p>
                    )}

                    <p className="phd-sub-heading">🔍 Search and Add Available Medicines</p>
                    <div className="phd-field">
                      <label className="phd-label">Search Medicine</label>
                      <input
                        className="phd-input"
                        placeholder="Type medicine name (e.g. paracetamol)"
                        value={searchQueryById[item._id] || ""}
                        onChange={(e) => searchMedicines(item._id, e.target.value)}
                      />
                      {searchRes.length > 0 && (
                        <div className="phd-dropdown">
                          {searchRes.map((med) => (
                            <div key={med._id} className="phd-dropdown-item" onClick={() => selectMedicine(item._id, med)}>
                              {med.name} {med.dosage}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="phd-row">
                      <div>
                        <label className="phd-label">Selected Medicine</label>
                        <input
                          className="phd-input"
                          readOnly
                          placeholder="Select from search"
                          value={selectedMedicineById[item._id]?.name
                            ? `${selectedMedicineById[item._id].name} ${selectedMedicineById[item._id].dosage || ""}`.trim()
                            : ""}
                        />
                      </div>
                      <div>
                        <label className="phd-label">Qty</label>
                        <input
                          className="phd-input"
                          type="number" placeholder="0"
                          value={selectedMedicineById[item._id]?.quantity || ""}
                          onChange={(e) => setDraftQty(item._id, e.target.value)}
                        />
                      </div>
                      <div style={{ paddingTop: 20 }}>
                        <button className="phd-btn teal" onClick={() => addMedicine(item._id)}>+ Add</button>
                      </div>
                    </div>

                    {selMeds.length > 0 && (
                      <>
                        <p className="phd-sub-heading" style={{ marginTop: 8 }}>✅ Added Medicines</p>
                        {selMeds.map((med, idx) => (
                          <div className="phd-med-item" key={idx}>
                            <div>
                              <p className="phd-med-name">{med.name}{med.dosage ? ` (${med.dosage})` : ""}</p>
                              <p className="phd-med-meta">Qty: {med.quantity}</p>
                            </div>
                            <button className="phd-btn danger" onClick={() => removeMedicine(item._id, idx)}>Remove</button>
                          </div>
                        ))}
                      </>
                    )}

                    {(calc?.pricedItems || []).length > 0 && (
                      <>
                        <p className="phd-sub-heading" style={{ marginTop: 12 }}>💰 Price Breakdown</p>
                        {calc.pricedItems.map((p, i) => (
                          <div className="phd-priced-item" key={i}>
                            {p.name}{p.dosage ? ` (${p.dosage})` : ""} · Qty {p.quantity} · Rs {Number(p.linePrice || 0).toFixed(2)}
                          </div>
                        ))}
                      </>
                    )}
                  </div>

                  {/* Right col */}
                  <div className="phd-col">
                    <p className="phd-sub-heading">🖼 Prescription Image</p>
                    {item.fileUrl
                      ? <img src={item.fileUrl} alt="Prescription" className="phd-img" />
                      : <div className="phd-img-placeholder">No image available</div>}

                    <p className="phd-sub-heading">📝 OCR Text</p>
                    <div className="phd-ocr">{item.aiAnalysis?.ocrText || "Not available"}</div>
                  </div>
                </div>

                {/* Footer */}
                <div className="phd-card-foot">
                  <p className="phd-sub-heading">📨 Response Details</p>
                  <div className="phd-foot-grid">
                    <div className="phd-field">
                      <label className="phd-label">Available Medicines</label>
                      <input className="phd-input" placeholder="Comma separated"
                        value={formState[item._id]?.availableMedicines || ""}
                        onChange={(e) => handleChange(item._id, "availableMedicines", e.target.value)} />
                    </div>
                    <div className="phd-field">
                      <label className="phd-label">Total Price (Rs)</label>
                      <input className="phd-input" type="number" placeholder="0.00"
                        value={formState[item._id]?.price || ""}
                        onChange={(e) => handleChange(item._id, "price", e.target.value)} />
                    </div>
                    <div className="phd-field">
                      <label className="phd-label">Delivery Time</label>
                      <input className="phd-input" placeholder="e.g. 30 mins"
                        value={formState[item._id]?.deliveryTime || ""}
                        onChange={(e) => handleChange(item._id, "deliveryTime", e.target.value)} />
                    </div>
                  </div>

                  <div className="phd-field">
                    <label className="phd-label">Unavailable Medicines / Notes</label>
                    <input className="phd-input" placeholder="Type unavailable medicines, comma-separated"
                      value={formState[item._id]?.notes || ""}
                      onChange={(e) => searchUnavailable(item._id, e.target.value)} />
                    {notesRes.length > 0 && (
                      <div className="phd-dropdown">
                        {notesRes.map((med) => (
                          <div key={`notes-${med._id}`} className="phd-dropdown-item" onClick={() => selectUnavailable(item._id, med)}>
                            {med.name} {med.dosage}
                          </div>
                        ))}
                      </div>
                    )}
                    <p style={{ fontSize: 12, color: "var(--slate)", marginTop: 5 }}>Type and select from suggestions. Use commas to add multiple.</p>
                  </div>

                  <div className="phd-foot-actions">
                    <button className="phd-btn ghost" onClick={() => calculateSuggestedPrice(item._id)}>💡 Apply Suggested Price</button>
                    <button
                      className="phd-btn reject"
                      onClick={() => reportFakePrescription(item._id)}
                      disabled={Boolean(reportingById[item._id])}
                    >
                      {reportingById[item._id] ? "Reporting..." : "Report Fake Prescription"}
                    </button>
                    <button className="phd-btn primary" onClick={() => submitResponse(item._id)}>📤 Send Response</button>
                    {calc?.totalPrice != null && (
                      <span className="phd-total-badge">Suggested: Rs {Number(calc.totalPrice || 0).toFixed(2)}</span>
                    )}
                  </div>
                  {priceErrorById[item._id] && <p className="phd-price-err">⚠️ {priceErrorById[item._id]}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default PharmacyDashboard;
