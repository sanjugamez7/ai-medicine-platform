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

  .amed-wrap { min-height: 100vh; background: var(--off-white); font-family: 'Outfit', sans-serif; }

  /* ── Navbar ── */
  .amed-nav {
    background: var(--navy); padding: 0 32px; height: 64px;
    display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 100;
    box-shadow: 0 2px 20px rgba(10,22,40,0.22);
  }
  .amed-nav-brand { display: flex; align-items: center; gap: 10px; }
  .amed-nav-logo {
    width: 36px; height: 36px;
    background: linear-gradient(135deg, var(--teal), #00a389);
    border-radius: 10px; display: flex; align-items: center; justify-content: center;
    box-shadow: 0 2px 10px rgba(0,201,167,0.35);
  }
  .amed-nav-wordmark { font-family: 'Playfair Display', serif; font-size: 19px; font-weight: 700; color: #fff; letter-spacing: -0.3px; }
  .amed-nav-wordmark em { color: var(--teal); font-style: normal; }
  .amed-nav-badge { background: rgba(99,102,241,0.22); border: 1px solid rgba(99,102,241,0.35); color: #a5b4fc; border-radius: 999px; padding: 3px 12px; font-size: 11px; font-weight: 700; margin-left: 6px; text-transform: uppercase; letter-spacing: 0.5px; }
  .amed-nav-right { display: flex; align-items: center; gap: 10px; }
  .amed-nav-back {
    background: transparent; border: 1px solid rgba(255,255,255,0.16);
    color: rgba(255,255,255,0.65); border-radius: 8px; padding: 7px 16px;
    font-size: 13px; font-weight: 500; cursor: pointer; font-family: 'Outfit', sans-serif;
    transition: all 0.2s;
  }
  .amed-nav-back:hover { border-color: rgba(255,255,255,0.35); color: #fff; background: rgba(255,255,255,0.06); }

  /* ── Header strip ── */
  .amed-header-strip {
    background: var(--navy); padding: 28px 32px 36px;
    position: relative; overflow: hidden;
  }
  .amed-header-strip::before {
    content: ''; position: absolute; inset: 0;
    background-image: linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
    background-size: 48px 48px; pointer-events: none;
  }
  .amed-header-blob {
    position: absolute; top: -50px; right: -50px;
    width: 220px; height: 220px; border-radius: 50%;
    background: radial-gradient(circle, rgba(0,201,167,0.14) 0%, transparent 70%);
    pointer-events: none;
  }
  .amed-header-inner { max-width: 1160px; margin: 0 auto; position: relative; z-index: 1; display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 16px; }
  .amed-page-title { font-family: 'Playfair Display', serif; font-size: 30px; font-weight: 800; color: #fff; letter-spacing: -0.5px; margin-bottom: 5px; }
  .amed-page-title em { color: var(--teal); font-style: normal; }
  .amed-page-sub { color: rgba(255,255,255,0.38); font-size: 14px; font-weight: 300; }
  .amed-add-btn {
    background: linear-gradient(135deg, var(--teal), #00a389);
    border: none; color: #fff; border-radius: 11px; padding: 11px 22px;
    font-size: 14px; font-weight: 600; cursor: pointer;
    font-family: 'Outfit', sans-serif;
    transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
    box-shadow: 0 3px 14px rgba(0,201,167,0.4);
    display: flex; align-items: center; gap: 7px;
    white-space: nowrap;
  }
  .amed-add-btn:hover { opacity: 0.92; transform: translateY(-1px); box-shadow: 0 5px 20px rgba(0,201,167,0.45); }

  /* ── Main ── */
  .amed-main { max-width: 1160px; margin: 0 auto; padding: 32px; }

  /* Filter Bar */
  .amed-filter-bar {
    display: flex; gap: 10px; align-items: center; margin-bottom: 24px; flex-wrap: wrap;
    background: #fff; border: 1px solid var(--border); border-radius: 14px;
    padding: 14px 18px; box-shadow: var(--card-shadow);
  }
  .amed-search {
    flex: 1; min-width: 200px; max-width: 300px;
    border: 1.5px solid var(--border); border-radius: 10px;
    padding: 9px 14px 9px 38px; font-family: 'Outfit', sans-serif;
    font-size: 13px; color: var(--navy);
    background: var(--off-white) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='15' height='15' fill='none' stroke='%238A95A8' stroke-width='2' viewBox='0 0 24 24'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cpath d='m21 21-4.35-4.35'/%3E%3C/svg%3E") no-repeat 12px center;
    outline: none; transition: border-color 0.18s;
  }
  .amed-search:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(0,201,167,0.10); }
  .amed-filter-select {
    border: 1.5px solid var(--border); border-radius: 10px;
    padding: 9px 14px; font-family: 'Outfit', sans-serif; font-size: 13px; color: var(--navy);
    background: var(--off-white); outline: none; cursor: pointer; transition: border-color 0.18s;
  }
  .amed-filter-select:focus { border-color: var(--teal); }
  .amed-count { font-size: 13px; color: var(--slate); font-weight: 500; margin-left: auto; }

  /* Medicine Grid */
  .amed-med-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(285px, 1fr)); gap: 15px; }
  .amed-med-card {
    background: #fff; border: 1px solid var(--border); border-radius: 16px;
    box-shadow: var(--card-shadow); transition: box-shadow 0.2s, transform 0.2s;
    overflow: hidden;
  }
  .amed-med-card:hover { box-shadow: var(--card-hover); transform: translateY(-1px); }
  .amed-med-card-top-accent { height: 3px; background: linear-gradient(90deg, var(--teal), #00a389); }
  .amed-med-card-inner { padding: 18px; }

  .amed-med-card-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 13px; }
  .amed-med-icon { width: 42px; height: 42px; border-radius: 11px; background: #EFF6FF; display: flex; align-items: center; justify-content: center; font-size: 18px; }
  .amed-med-name { font-family: 'Playfair Display', serif; font-size: 14px; font-weight: 700; color: var(--navy); margin-bottom: 2px; }
  .amed-med-cat { font-size: 11px; color: var(--slate); font-weight: 500; text-transform: uppercase; letter-spacing: 0.4px; }
  .amed-med-divider { border: none; border-top: 1px solid var(--border); margin: 12px 0; }
  .amed-med-detail { display: flex; justify-content: space-between; font-size: 12px; color: #475569; margin-bottom: 6px; }
  .amed-med-detail-label { font-weight: 600; color: var(--slate); }
  .amed-med-price { font-family: 'Playfair Display', serif; font-size: 19px; font-weight: 800; color: var(--navy); }
  .amed-med-stock { font-size: 12px; font-weight: 600; }
  .amed-med-stock-ok  { color: #166534; }
  .amed-med-stock-low { color: #D97706; }
  .amed-med-stock-out { color: #DC2626; }
  .amed-med-actions { display: flex; gap: 6px; margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--border); }

  .amed-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; }
  .amed-badge-active   { background: #DCFCE7; color: #166534; }
  .amed-badge-inactive { background: #FEE2E2; color: #991B1B; }
  .amed-badge-rx       { background: #EFF6FF; color: #1E40AF; }
  .amed-badge-otc      { background: #F0FDF4; color: #15803D; }

  /* Buttons */
  .amed-btn { border: none; border-radius: 10px; padding: 9px 18px; font-family: 'Outfit', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.18s; display: inline-flex; align-items: center; gap: 6px; }
  .amed-btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .amed-btn-primary { background: var(--navy); color: #fff; }
  .amed-btn-primary:hover:not(:disabled) { background: #1A2D6D; box-shadow: 0 4px 12px rgba(10,22,40,0.25); }
  .amed-btn-success { background: #DCFCE7; color: #166534; border: 1px solid #BBF7D0; }
  .amed-btn-success:hover:not(:disabled) { background: #BBF7D0; }
  .amed-btn-danger  { background: #FEE2E2; color: #991B1B; border: 1px solid #FECACA; }
  .amed-btn-danger:hover:not(:disabled)  { background: #FECACA; }
  .amed-btn-ghost   { background: var(--off-white); color: #475569; border: 1px solid var(--border); }
  .amed-btn-ghost:hover:not(:disabled)   { background: #EEF1F7; }

  /* Modal */
  .amed-modal-overlay {
    position: fixed; inset: 0;
    background: rgba(10,22,40,0.45);
    display: flex; align-items: center; justify-content: center;
    z-index: 1000; padding: 16px;
    backdrop-filter: blur(4px);
    animation: amedFadeIn 0.18s ease;
  }
  @keyframes amedFadeIn { from { opacity: 0; } to { opacity: 1; } }
  .amed-modal {
    background: #fff; border-radius: 22px; padding: 0;
    max-width: 520px; width: 100%;
    box-shadow: 0 24px 64px rgba(10,22,40,0.28);
    max-height: 90vh; overflow-y: auto;
    animation: amedSlideUp 0.22s ease;
  }
  @keyframes amedSlideUp { from { transform: translateY(16px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  .amed-modal-header {
    padding: 22px 26px 18px;
    border-bottom: 1px solid var(--border);
    display: flex; justify-content: space-between; align-items: center;
    position: sticky; top: 0; background: #fff; z-index: 1;
    border-radius: 22px 22px 0 0;
  }
  .amed-modal-title { font-family: 'Playfair Display', serif; font-size: 18px; font-weight: 700; color: var(--navy); }
  .amed-modal-close {
    background: var(--off-white); border: none; font-size: 15px; cursor: pointer;
    color: var(--slate); line-height: 1; padding: 7px 9px; border-radius: 8px;
    transition: all 0.15s;
  }
  .amed-modal-close:hover { background: var(--border); color: var(--navy); }
  .amed-modal-body { padding: 22px 26px; }
  .amed-modal-footer { padding: 16px 26px; border-top: 1px solid var(--border); display: flex; gap: 8px; justify-content: flex-end; background: var(--off-white); border-radius: 0 0 22px 22px; }

  /* Form */
  .amed-form-row { margin-bottom: 16px; }
  .amed-form-label { font-size: 12px; font-weight: 600; color: var(--navy); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 7px; display: block; }
  .amed-form-input {
    width: 100%; border: 1.5px solid var(--border); border-radius: 11px;
    padding: 11px 14px; font-family: 'Outfit', sans-serif; font-size: 14px; color: var(--navy);
    outline: none; transition: border-color 0.18s; background: var(--off-white);
  }
  .amed-form-input:focus { border-color: var(--teal); background: #fff; box-shadow: 0 0 0 3px rgba(0,201,167,0.10); }
  .amed-form-two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .amed-form-checks { display: flex; gap: 18px; margin-top: 4px; }
  .amed-check-label { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13px; font-weight: 500; color: var(--navy); }
  .amed-check-label input[type="checkbox"] { accent-color: var(--teal); width: 15px; height: 15px; }

  /* States */
  .amed-error   { background: #FFF5F5; border: 1px solid #FCC; color: #C53030; border-radius: 10px; padding: 12px 16px; font-size: 14px; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
  .amed-success { background: #F0FDF4; border: 1px solid #BBF7D0; color: #166534; border-radius: 10px; padding: 12px 16px; font-size: 14px; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
  .amed-empty { background: #fff; border: 1px solid var(--border); border-radius: 18px; padding: 64px 24px; text-align: center; box-shadow: var(--card-shadow); }
  .amed-empty-icon { font-size: 44px; margin-bottom: 14px; }
  .amed-empty-title { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: var(--navy); margin-bottom: 7px; }
  .amed-empty-sub { color: var(--slate); font-size: 14px; font-weight: 300; }
  .amed-skeleton { background: linear-gradient(90deg, #e8edf5 25%, #f5f7fc 50%, #e8edf5 75%); background-size: 200% 100%; animation: amedSkel 1.4s infinite; border-radius: 8px; }
  @keyframes amedSkel { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

  @media(max-width:600px) {
    .amed-main { padding: 20px 16px; }
    .amed-nav { padding: 0 16px; }
    .amed-header-strip { padding: 20px 16px 28px; }
    .amed-form-two { grid-template-columns: 1fr; }
  }
`;

const PILL_SVG = (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <rect x="2" y="7" width="16" height="6" rx="3" fill="rgba(255,255,255,0.9)"/>
    <rect x="2" y="7" width="8" height="6" rx="3" fill="rgba(255,255,255,0.4)"/>
  </svg>
);

const EMPTY_FORM = { name: "", category: "", dosage: "", manufacturer: "", price: "", stock: "", requiresPrescription: false, isActive: true };

function AdminMedicines() {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState({});

  if (!document.getElementById("mf-amed-css")) {
    const el = document.createElement("style");
    el.id = "mf-amed-css";
    el.textContent = styles;
    document.head.appendChild(el);
  }

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/admin/medicines", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMedicines(res.data || []);
      setError("");
    } catch {
      setError("Failed to load medicines.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMedicines(); }, []);

  const openAdd = () => { setForm(EMPTY_FORM); setEditingId(null); setShowModal(true); };
  const openEdit = (med) => {
    setForm({
      name: med.name || "",
      category: med.category || "",
      dosage: med.dosage || "",
      manufacturer: med.manufacturer || "",
      price: med.price ?? "",
      stock: med.stock ?? "",
      requiresPrescription: !!med.requiresPrescription,
      isActive: med.isActive !== false,
    });
    setEditingId(med._id);
    setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setEditingId(null); };

  const handleSave = async () => {
    if (!form.name.trim()) return alert("Medicine name is required.");
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const payload = { ...form, price: Number(form.price) || 0, stock: Number(form.stock) || 0 };
      if (editingId) {
        await axios.patch(`http://localhost:5000/api/admin/medicines/${editingId}`, payload, { headers: { Authorization: `Bearer ${token}` } });
        setSuccess("Medicine updated successfully.");
      } else {
        await axios.post("http://localhost:5000/api/admin/medicines", payload, { headers: { Authorization: `Bearer ${token}` } });
        setSuccess("Medicine added successfully.");
      }
      closeModal();
      await fetchMedicines();
      setTimeout(() => setSuccess(""), 3000);
    } catch {
      alert("Failed to save medicine.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this medicine?")) return;
    setDeleting((p) => ({ ...p, [id]: true }));
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/admin/medicines/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setSuccess("Medicine deleted.");
      await fetchMedicines();
      setTimeout(() => setSuccess(""), 3000);
    } catch {
      alert("Failed to delete medicine.");
    } finally {
      setDeleting((p) => ({ ...p, [id]: false }));
    }
  };

  const categories = ["all", ...Array.from(new Set(medicines.map((m) => m.category).filter(Boolean)))];
  const filtered = medicines.filter((m) => {
    const q = search.toLowerCase();
    const matchSearch = !q || m.name?.toLowerCase().includes(q) || m.category?.toLowerCase().includes(q) || m.manufacturer?.toLowerCase().includes(q);
    const matchCat = categoryFilter === "all" || m.category === categoryFilter;
    return matchSearch && matchCat;
  });

  const stockLabel = (stock) => {
    if (stock == null) return null;
    if (stock === 0) return <span className="amed-med-stock amed-med-stock-out">Out of stock</span>;
    if (stock < 10) return <span className="amed-med-stock amed-med-stock-low">Low ({stock})</span>;
    return <span className="amed-med-stock amed-med-stock-ok">In stock ({stock})</span>;
  };

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <div className="amed-wrap">
      <nav className="amed-nav">
        <div className="amed-nav-brand">
          <div className="amed-nav-logo">{PILL_SVG}</div>
          <span className="amed-nav-wordmark">Medi<em>Flow</em></span>
          <span className="amed-nav-badge">Admin</span>
        </div>
        <div className="amed-nav-right">
          <button className="amed-nav-back" onClick={() => navigate("/admin-dashboard")}>← Dashboard</button>
        </div>
      </nav>

      {/* Header strip */}
      <div className="amed-header-strip">
        <div className="amed-header-blob" />
        <div className="amed-header-inner">
          <div>
            <h1 className="amed-page-title">Medicine <em>Catalogue</em></h1>
            <p className="amed-page-sub">Manage the platform medicine database</p>
          </div>
          <button className="amed-add-btn" onClick={openAdd}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
            Add Medicine
          </button>
        </div>
      </div>

      <main className="amed-main">
        {error   && <div className="amed-error">⚠️ {error}</div>}
        {success && <div className="amed-success">✅ {success}</div>}

        <div className="amed-filter-bar">
          <input
            className="amed-search"
            placeholder="Search medicines…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="amed-filter-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            {categories.map((c) => (
              <option key={c} value={c}>{c === "all" ? "All Categories" : c}</option>
            ))}
          </select>
          {!loading && <span className="amed-count">{filtered.length} medicine{filtered.length !== 1 ? "s" : ""}</span>}
        </div>

        {loading ? (
          <div className="amed-med-grid">
            {Array(6).fill(null).map((_, i) => (
              <div key={i} className="amed-med-card">
                <div className="amed-med-card-inner">
                  <div className="amed-skeleton" style={{ height: 42, width: 42, borderRadius: 11, marginBottom: 12 }} />
                  <div className="amed-skeleton" style={{ height: 13, width: "70%", marginBottom: 8 }} />
                  <div className="amed-skeleton" style={{ height: 10, width: "40%" }} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="amed-empty">
            <div className="amed-empty-icon">💊</div>
            <p className="amed-empty-title">{search || categoryFilter !== "all" ? "No matching medicines" : "No medicines yet"}</p>
            <p className="amed-empty-sub">{search || categoryFilter !== "all" ? "Adjust your search or filter." : "Add your first medicine to get started."}</p>
          </div>
        ) : (
          <div className="amed-med-grid">
            {filtered.map((med) => (
              <div className="amed-med-card" key={med._id}>
                <div className="amed-med-card-top-accent" />
                <div className="amed-med-card-inner">
                  <div className="amed-med-card-top">
                    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                      <div className="amed-med-icon">💊</div>
                      <div>
                        <p className="amed-med-name">{med.name}</p>
                        <p className="amed-med-cat">{med.category || "Uncategorised"}</p>
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "flex-end" }}>
                      <span className={`amed-badge amed-badge-${med.isActive !== false ? "active" : "inactive"}`}>
                        {med.isActive !== false ? "Active" : "Inactive"}
                      </span>
                      <span className={`amed-badge amed-badge-${med.requiresPrescription ? "rx" : "otc"}`}>
                        {med.requiresPrescription ? "Rx" : "OTC"}
                      </span>
                    </div>
                  </div>
                  <hr className="amed-med-divider" />
                  {med.dosage && (
                    <div className="amed-med-detail">
                      <span className="amed-med-detail-label">Dosage</span>
                      <span>{med.dosage}</span>
                    </div>
                  )}
                  {med.manufacturer && (
                    <div className="amed-med-detail">
                      <span className="amed-med-detail-label">Manufacturer</span>
                      <span>{med.manufacturer}</span>
                    </div>
                  )}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                    <p className="amed-med-price">
                      {med.price != null ? `₹${Number(med.price).toFixed(2)}` : "—"}
                    </p>
                    {stockLabel(med.stock)}
                  </div>
                  <div className="amed-med-actions">
                    <button className="amed-btn amed-btn-ghost" style={{ flex: 1 }} onClick={() => openEdit(med)}>✏️ Edit</button>
                    <button className="amed-btn amed-btn-danger" onClick={() => handleDelete(med._id)} disabled={deleting[med._id]}>
                      {deleting[med._id] ? "…" : "🗑"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <div className="amed-modal-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="amed-modal">
            <div className="amed-modal-header">
              <span className="amed-modal-title">{editingId ? "Edit Medicine" : "Add Medicine"}</span>
              <button className="amed-modal-close" onClick={closeModal}>✕</button>
            </div>
            <div className="amed-modal-body">
              <div className="amed-form-row">
                <label className="amed-form-label">Medicine Name *</label>
                <input className="amed-form-input" placeholder="e.g. Paracetamol" value={form.name} onChange={(e) => setField("name", e.target.value)} />
              </div>
              <div className="amed-form-two">
                <div className="amed-form-row">
                  <label className="amed-form-label">Category</label>
                  <input className="amed-form-input" placeholder="e.g. Analgesic" value={form.category} onChange={(e) => setField("category", e.target.value)} />
                </div>
                <div className="amed-form-row">
                  <label className="amed-form-label">Dosage</label>
                  <input className="amed-form-input" placeholder="e.g. 500mg" value={form.dosage} onChange={(e) => setField("dosage", e.target.value)} />
                </div>
              </div>
              <div className="amed-form-row">
                <label className="amed-form-label">Manufacturer</label>
                <input className="amed-form-input" placeholder="e.g. Sun Pharma" value={form.manufacturer} onChange={(e) => setField("manufacturer", e.target.value)} />
              </div>
              <div className="amed-form-two">
                <div className="amed-form-row">
                  <label className="amed-form-label">Price (₹)</label>
                  <input className="amed-form-input" type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={(e) => setField("price", e.target.value)} />
                </div>
                <div className="amed-form-row">
                  <label className="amed-form-label">Stock Qty</label>
                  <input className="amed-form-input" type="number" min="0" placeholder="0" value={form.stock} onChange={(e) => setField("stock", e.target.value)} />
                </div>
              </div>
              <div className="amed-form-checks">
                <label className="amed-check-label">
                  <input type="checkbox" checked={form.requiresPrescription} onChange={(e) => setField("requiresPrescription", e.target.checked)} />
                  Requires Prescription
                </label>
                <label className="amed-check-label">
                  <input type="checkbox" checked={form.isActive} onChange={(e) => setField("isActive", e.target.checked)} />
                  Active
                </label>
              </div>
            </div>
            <div className="amed-modal-footer">
              <button className="amed-btn amed-btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="amed-btn amed-btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "Saving…" : editingId ? "Save Changes" : "Add Medicine"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminMedicines;