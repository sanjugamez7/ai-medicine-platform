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

  .phi-wrap { min-height: 100vh; background: var(--off-white); font-family: 'Outfit', sans-serif; }

  /* ── Navbar ── */
  .phi-nav {
    background: var(--navy); padding: 0 32px; height: 64px;
    display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 100;
    box-shadow: 0 2px 24px rgba(10,22,40,0.28);
    border-bottom: 1px solid var(--border);
    position: relative;
  }
  .phi-nav::after {
    content: '';
    position: absolute;
    bottom: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, var(--teal), #007AFF);
    pointer-events: none;
  }
  .phi-nav-brand { display: flex; align-items: center; gap: 12px; }
  .phi-nav-mark {
    width: 36px; height: 36px;
    background: linear-gradient(135deg, var(--teal), #009f88);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 0 1px rgba(0,201,167,0.4), 0 4px 14px rgba(0,201,167,0.22);
  }
  .phi-nav-mark svg { width: 18px; height: 18px; }
  .phi-nav-name {
    font-family: 'Playfair Display', serif;
    font-size: 20px; font-weight: 700; color: var(--white);
  }
  .phi-nav-name em { font-style: normal; color: var(--teal); }
  .phi-nav-badge {
    background: var(--teal-dim); border: 1px solid rgba(0,201,167,0.3);
    color: var(--teal); border-radius: 999px; padding: 3px 12px;
    font-size: 11px; font-weight: 700; letter-spacing: 0.4px;
    margin-left: 4px; text-transform: uppercase;
  }
  .phi-nav-right { display: flex; align-items: center; gap: 8px; }
  .phi-nav-btn {
    border-radius: 9px; padding: 7px 16px;
    font-size: 13px; font-weight: 600; cursor: pointer;
    font-family: 'Outfit', sans-serif; transition: all 0.2s; border: none;
  }
  .phi-nav-btn.outline {
    background: rgba(255,255,255,0.07); border: 1px solid var(--border);
    color: rgba(255,255,255,0.65);
  }
  .phi-nav-btn.outline:hover { background: rgba(255,255,255,0.13); color: #fff; }

  /* ── Main ── */
  .phi-main { max-width: 1160px; margin: 0 auto; padding: 36px 24px; }

  .phi-header { margin-bottom: 28px; }
  .phi-eyebrow { font-size: 11px; font-weight: 700; color: var(--teal); text-transform: uppercase; letter-spacing: 1.1px; margin-bottom: 6px; }
  .phi-header-title { font-family: 'Playfair Display', serif; font-size: 30px; font-weight: 700; color: var(--navy); letter-spacing: -0.5px; margin-bottom: 5px; }
  .phi-header-sub { color: var(--slate); font-size: 14px; font-weight: 300; }

  /* Summary chips */
  .phi-summary { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 32px; }
  .phi-chip {
    background: var(--white); border: 1.5px solid #E0E4EE;
    border-radius: 14px; padding: 16px 22px;
    box-shadow: 0 2px 12px rgba(10,22,40,0.05); min-width: 138px;
    transition: box-shadow 0.2s;
  }
  .phi-chip:hover { box-shadow: 0 6px 22px rgba(10,22,40,0.09); }
  .phi-chip-label { font-size: 11px; font-weight: 700; color: var(--slate); text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 5px; }
  .phi-chip-value { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 700; color: var(--navy); }

  /* Form Card */
  .phi-form-card {
    background: var(--white); border: 1.5px solid #E0E4EE;
    border-radius: 20px; box-shadow: 0 4px 20px rgba(10,22,40,0.07);
    overflow: hidden; margin-bottom: 32px;
  }
  .phi-form-head {
    background: #F7F9FC; border-bottom: 1.5px solid #E0E4EE;
    padding: 16px 24px; display: flex; align-items: center; justify-content: space-between;
  }
  .phi-form-title { font-family: 'Playfair Display', serif; font-size: 15px; font-weight: 700; color: var(--navy); }
  .phi-form-body { padding: 24px; }

  /* Form row */
  .phi-row { display: grid; grid-template-columns: 1fr 120px 120px 110px auto; gap: 12px; align-items: end; }
  @media (max-width: 860px) { .phi-row { grid-template-columns: 1fr 1fr; } }
  @media (max-width: 540px) { .phi-row { grid-template-columns: 1fr; } }

  .phi-field {}
  .phi-label { font-size: 12px; font-weight: 600; color: var(--navy); margin-bottom: 6px; display: block; }
  .phi-input {
    width: 100%; border: 1.5px solid #DDE1EA; border-radius: 10px; padding: 11px 14px;
    font-size: 14px; color: var(--navy); outline: none;
    background: var(--off-white); font-family: 'Outfit', sans-serif; transition: border-color 0.2s, box-shadow 0.2s;
  }
  .phi-input:focus { border-color: var(--teal); background: #fff; box-shadow: 0 0 0 3px rgba(0,201,167,0.12); }
  .phi-input::placeholder { color: #B8C0CE; }

  /* Search bar */
  .phi-search-bar { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
  .phi-search-wrap { position: relative; flex: 1; min-width: 180px; max-width: 320px; }
  .phi-search-wrap svg { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); pointer-events: none; }
  .phi-search {
    width: 100%; border: 1.5px solid #DDE1EA; border-radius: 10px; padding: 10px 14px 10px 36px;
    font-family: 'Outfit', sans-serif; font-size: 13px; color: var(--navy);
    background: var(--white); outline: none; transition: border-color 0.2s, box-shadow 0.2s;
  }
  .phi-search:focus { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(0,201,167,0.12); }
  .phi-count { font-size: 13px; color: var(--slate); font-weight: 600; margin-left: auto; }

  /* Medicine grid */
  .phi-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }

  .phi-med-card {
    background: var(--white); border: 1.5px solid #E0E4EE;
    border-radius: 18px; overflow: hidden;
    box-shadow: 0 2px 12px rgba(10,22,40,0.05);
    transition: box-shadow 0.2s, border-color 0.2s;
  }
  .phi-med-card:hover   { box-shadow: 0 6px 24px rgba(10,22,40,0.10); }
  .phi-med-card.editing { border-color: var(--teal); box-shadow: 0 0 0 3px rgba(0,201,167,0.15); }

  .phi-med-head { padding: 14px 18px 12px; background: #F7F9FC; border-bottom: 1px solid #ECEEF3; display: flex; justify-content: space-between; align-items: flex-start; }
  .phi-med-name { font-family: 'Playfair Display', serif; font-size: 15px; font-weight: 700; color: var(--navy); margin-bottom: 3px; }
  .phi-med-dosage { font-size: 12px; color: var(--slate); }

  .phi-med-body { padding: 14px 18px; }
  .phi-med-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
  .phi-med-row:last-child { margin-bottom: 0; }
  .phi-med-key { font-size: 11px; font-weight: 700; color: var(--slate); text-transform: uppercase; letter-spacing: 0.5px; }
  .phi-med-val { font-weight: 600; color: var(--navy); font-size: 13px; }
  .phi-med-price { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: var(--navy); }

  .phi-stock-ok  { color: #0D9373; font-size: 12px; font-weight: 700; }
  .phi-stock-low { color: #D97706; font-size: 12px; font-weight: 700; }
  .phi-stock-out { color: #DC2626; font-size: 12px; font-weight: 700; }

  .phi-med-foot { padding: 12px 18px; background: #F7F9FC; border-top: 1px solid #ECEEF3; display: flex; gap: 8px; }

  /* Buttons */
  .phi-btn {
    border-radius: 10px; padding: 10px 16px;
    font-size: 13px; font-weight: 700; cursor: pointer;
    font-family: 'Outfit', sans-serif; border: none; transition: all 0.2s;
    display: inline-flex; align-items: center; gap: 6px;
  }
  .phi-btn:disabled { opacity: 0.55; cursor: not-allowed; }
  .phi-btn.primary { background: linear-gradient(135deg, var(--navy), #1e3a6e); color: #fff; box-shadow: 0 4px 14px rgba(10,22,40,0.2); }
  .phi-btn.primary:hover:not(:disabled) { box-shadow: 0 6px 22px rgba(10,22,40,0.3); transform: translateY(-1px); }
  .phi-btn.teal   { background: linear-gradient(135deg, var(--teal), #009f88); color: #fff; box-shadow: 0 3px 12px rgba(0,201,167,0.3); }
  .phi-btn.teal:hover:not(:disabled)   { box-shadow: 0 5px 18px rgba(0,201,167,0.4); transform: translateY(-1px); }
  .phi-btn.ghost  { background: var(--off-white); color: var(--navy); border: 1.5px solid #DDE1EA; }
  .phi-btn.ghost:hover:not(:disabled)  { border-color: var(--navy); }
  .phi-btn.danger { background: #FFF5F5; color: #C53030; border: 1px solid #FCC; }
  .phi-btn.danger:hover:not(:disabled) { background: #FCC; }

  /* States */
  .phi-error   { display: flex; align-items: center; gap: 9px; background: #FFF5F5; border: 1px solid #FCC; color: #C53030; border-radius: 10px; padding: 12px 16px; font-size: 13.5px; margin-bottom: 20px; font-weight: 500; }
  .phi-success { background: #F0FDF9; border: 1px solid #99F6E4; color: #0D9373; border-radius: 10px; padding: 12px 16px; font-size: 13.5px; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; font-weight: 500; }
  .phi-state { background: var(--white); border: 1.5px solid #E0E4EE; border-radius: 18px; padding: 56px 24px; text-align: center; color: var(--slate); font-size: 15px; box-shadow: 0 2px 12px rgba(10,22,40,0.05); }
  .phi-state-icon  { font-size: 40px; margin-bottom: 14px; }
  .phi-state-title { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: var(--navy); margin-bottom: 6px; }

  /* Skeleton */
  .phi-skel { background: linear-gradient(90deg,#E0E4EE 25%,#F0F2F7 50%,#E0E4EE 75%); background-size: 200% 100%; animation: phiSkel 1.4s infinite; border-radius: 8px; }
  @keyframes phiSkel { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

  @media (max-width: 600px) { .phi-main { padding: 16px; } .phi-nav { padding: 0 16px; } }
`;

const IconPill = () => <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:18,height:18}}><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/></svg>;

const EMPTY = { name: "", dosage: "", price: "", stock: "" };

function PharmacyInventory() {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [form, setForm]           = useState(EMPTY);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [deleting, setDeleting]   = useState({});
  const [error, setError]         = useState("");
  const [success, setSuccess]     = useState("");
  const [search, setSearch]       = useState("");

  if (!document.getElementById("mf-phi-css")) {
    const el = document.createElement("style");
    el.id = "mf-phi-css";
    el.textContent = styles;
    document.head.appendChild(el);
  }

  const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });

  const fetchMedicines = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) { navigate("/login"); return; }
      const res = await axios.get("http://localhost:5000/api/pharmacy/medicines", auth());
      setMedicines(res.data || []);
      setError("");
    } catch (err) {
      setMedicines([]);
      setError(err?.response?.data?.message || err?.response?.data?.error || "Failed to load inventory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMedicines(); }, []); // eslint-disable-line

  const setField  = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const resetForm = () => { setForm(EMPTY); setEditingId(""); };
  const flash     = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(""), 3000); };

  const submit = async () => {
    if (!form.name.trim()) { alert("Medicine name is required."); return; }
    setSaving(true);
    const payload = { name: form.name.trim(), dosage: form.dosage.trim(), price: Number(form.price || 0), stock: Number(form.stock || 0) };
    try {
      if (editingId) {
        await axios.patch(`http://localhost:5000/api/pharmacy/medicine/${editingId}`, payload, auth());
        flash("✅ Medicine updated successfully.");
      } else {
        await axios.post("http://localhost:5000/api/pharmacy/medicine", payload, auth());
        flash("✅ Medicine added successfully.");
      }
      resetForm();
      await fetchMedicines();
    } catch { alert("Failed to save medicine."); }
    finally { setSaving(false); }
  };

  const editMedicine = (item) => {
    setEditingId(item._id);
    setForm({ name: item.name || "", dosage: item.dosage || "", price: String(item.price ?? ""), stock: String(item.stock ?? "") });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const removeMedicine = async (id) => {
    if (!window.confirm("Remove this medicine from your inventory?")) return;
    setDeleting((p) => ({ ...p, [id]: true }));
    try {
      await axios.delete(`http://localhost:5000/api/pharmacy/medicine/${id}`, auth());
      flash("✅ Medicine removed.");
      await fetchMedicines();
    } catch { alert("Failed to delete medicine."); }
    finally { setDeleting((p) => ({ ...p, [id]: false })); }
  };

  const filtered  = medicines.filter((m) => {
    const q = search.toLowerCase();
    return !q || m.name?.toLowerCase().includes(q) || m.dosage?.toLowerCase().includes(q);
  });

  const fmt      = (v) => `₹${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
  const totalVal = medicines.reduce((s, m) => s + Number(m.price || 0) * Number(m.stock || 0), 0);
  const lowStock = medicines.filter((m) => Number(m.stock || 0) < 10 && Number(m.stock || 0) > 0).length;
  const outStock = medicines.filter((m) => Number(m.stock || 0) === 0).length;

  const StockLabel = ({ stock }) => {
    const n = Number(stock ?? -1);
    if (n < 0) return null;
    if (n === 0) return <span className="phi-stock-out">Out of stock</span>;
    if (n < 10)  return <span className="phi-stock-low">Low · {n}</span>;
    return <span className="phi-stock-ok">In stock · {n}</span>;
  };

  return (
    <div className="phi-wrap">
      <nav className="phi-nav">
        <div className="phi-nav-brand">
          <div className="phi-nav-mark"><IconPill /></div>
          <span className="phi-nav-name">Medi<em>Flow</em></span>
          <span className="phi-nav-badge">Pharmacy</span>
        </div>
        <div className="phi-nav-right">
          <button className="phi-nav-btn outline" onClick={() => navigate("/pharmacy-dashboard")}>Manual Review</button>
          <button className="phi-nav-btn outline" onClick={() => navigate("/pharmacy-orders")}>Orders</button>
          <button className="phi-nav-btn outline" onClick={() => { localStorage.clear(); window.location.href = "/"; }}>Sign Out</button>
        </div>
      </nav>

      <main className="phi-main">
        <div className="phi-header">
          <div className="phi-eyebrow">Pharmacy Portal</div>
          <h1 className="phi-header-title">Medicine Inventory</h1>
          <p className="phi-header-sub">Manage your pharmacy's medicine catalogue, stock levels and pricing.</p>
        </div>

        <div className="phi-summary">
          <div className="phi-chip">
            <p className="phi-chip-label">Total SKUs</p>
            <p className="phi-chip-value">{loading ? "—" : medicines.length}</p>
          </div>
          <div className="phi-chip">
            <p className="phi-chip-label">Inventory Value</p>
            <p className="phi-chip-value" style={{ fontSize: 18 }}>{loading ? "—" : fmt(totalVal)}</p>
          </div>
          {lowStock > 0 && (
            <div className="phi-chip">
              <p className="phi-chip-label">Low Stock</p>
              <p className="phi-chip-value" style={{ color: "#D97706" }}>{lowStock}</p>
            </div>
          )}
          {outStock > 0 && (
            <div className="phi-chip">
              <p className="phi-chip-label">Out of Stock</p>
              <p className="phi-chip-value" style={{ color: "#DC2626" }}>{outStock}</p>
            </div>
          )}
        </div>

        {error   && <div className="phi-error">⚠️ {error}</div>}
        {success && <div className="phi-success">{success}</div>}

        {/* Add / Edit Form */}
        <div className="phi-form-card">
          <div className="phi-form-head">
            <p className="phi-form-title">{editingId ? "✏️ Edit Medicine" : "➕ Add New Medicine"}</p>
            {editingId && (
              <button className="phi-btn ghost" style={{ padding: "6px 12px", fontSize: 12 }} onClick={resetForm}>✕ Cancel</button>
            )}
          </div>
          <div className="phi-form-body">
            <div className="phi-row">
              <div className="phi-field">
                <label className="phi-label">Medicine Name *</label>
                <input className="phi-input" placeholder="e.g. Paracetamol" value={form.name} onChange={(e) => setField("name", e.target.value)} />
              </div>
              <div className="phi-field">
                <label className="phi-label">Dosage</label>
                <input className="phi-input" placeholder="e.g. 500mg" value={form.dosage} onChange={(e) => setField("dosage", e.target.value)} />
              </div>
              <div className="phi-field">
                <label className="phi-label">Price (₹)</label>
                <input className="phi-input" type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={(e) => setField("price", e.target.value)} />
              </div>
              <div className="phi-field">
                <label className="phi-label">Stock Qty</label>
                <input className="phi-input" type="number" min="0" placeholder="0" value={form.stock} onChange={(e) => setField("stock", e.target.value)} />
              </div>
              <div style={{ paddingTop: 20 }}>
                <button className="phi-btn teal" onClick={submit} disabled={saving}>
                  {saving ? "⏳ Saving…" : editingId ? "💾 Save" : "➕ Add"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Search bar */}
        <div className="phi-search-bar">
          <div className="phi-search-wrap">
            <svg width="14" height="14" fill="none" stroke="#8A95A8" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input className="phi-search" placeholder="Search medicines…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {!loading && <span className="phi-count">{filtered.length} medicine{filtered.length !== 1 ? "s" : ""}</span>}
        </div>

        {/* Medicine Grid */}
        {loading ? (
          <div className="phi-grid">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="phi-med-card" style={{ padding: 20 }}>
                <div className="phi-skel" style={{ height: 14, width: "60%", marginBottom: 8 }} />
                <div className="phi-skel" style={{ height: 10, width: "35%", marginBottom: 18 }} />
                <div className="phi-skel" style={{ height: 10, width: "80%" }} />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="phi-state">
            <div className="phi-state-icon">💊</div>
            <p className="phi-state-title">{search ? "No medicines found" : "No medicines yet"}</p>
            <p>{search ? "Try a different search term." : "Add your first medicine using the form above."}</p>
          </div>
        ) : (
          <div className="phi-grid">
            {filtered.map((item) => (
              <div className={`phi-med-card${editingId === item._id ? " editing" : ""}`} key={item._id}>
                <div className="phi-med-head">
                  <div>
                    <p className="phi-med-name">{item.name}</p>
                    <p className="phi-med-dosage">{item.dosage || "No dosage specified"}</p>
                  </div>
                  <StockLabel stock={item.stock} />
                </div>
                <div className="phi-med-body">
                  <div className="phi-med-row">
                    <span className="phi-med-key">Price</span>
                    <span className="phi-med-price">{fmt(item.price)}</span>
                  </div>
                  <div className="phi-med-row">
                    <span className="phi-med-key">Stock</span>
                    <span className="phi-med-val">{item.stock ?? "—"} units</span>
                  </div>
                  <div className="phi-med-row">
                    <span className="phi-med-key">Stock Value</span>
                    <span className="phi-med-val">{fmt(Number(item.price || 0) * Number(item.stock || 0))}</span>
                  </div>
                </div>
                <div className="phi-med-foot">
                  <button className="phi-btn ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => editMedicine(item)}>
                    ✏️ Edit
                  </button>
                  <button className="phi-btn danger" onClick={() => removeMedicine(item._id)} disabled={deleting[item._id]}>
                    {deleting[item._id] ? "…" : "🗑"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default PharmacyInventory;