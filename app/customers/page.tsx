"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Customer } from "@/lib/mockData";
import Link from "next/link";

const palette = ["#4f7ef8", "#34c77b", "#f8a44f", "#a78bfa", "#e05252", "#4fc7c7"];
function avatarBg(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return palette[Math.abs(h) % palette.length];
}

const blank: Omit<Customer, "id"> = { company: "", contact: "", email: "", phone: "" };

const inputSt: React.CSSProperties = {
  backgroundColor: "#181c27", border: "1px solid #2a3045", borderRadius: 8,
  padding: "9px 12px", color: "#e8eaf0", fontSize: 13.5, outline: "none", width: "100%",
};
const labelSt: React.CSSProperties = {
  fontSize: 11, fontWeight: 700, color: "#8b93a8", textTransform: "uppercase",
  letterSpacing: "0.06em", marginBottom: 5, display: "block",
};

export default function CustomersPage() {
  const { customers, loading, addCustomer, updateCustomer, deleteCustomer } = useStore();

  const [search, setSearch]     = useState("");
  const [modal, setModal]       = useState<{ mode: "add" | "edit"; data: Omit<Customer, "id">; id?: string } | null>(null);
  const [errors, setErrors]     = useState<Partial<Record<keyof Omit<Customer, "id">, string>>>({});
  const [saving, setSaving]     = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast]       = useState<{ msg: string; ok: boolean } | null>(null);

  const q = search.toLowerCase();
  const filtered = customers.filter(
    (c) => c.company.toLowerCase().includes(q) || c.contact.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
  );

  function showToast(msg: string, ok: boolean) {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  }

  function openAdd() { setErrors({}); setModal({ mode: "add", data: { ...blank } }); }
  function openEdit(c: Customer) {
    setErrors({});
    setModal({ mode: "edit", data: { company: c.company, contact: c.contact, email: c.email, phone: c.phone }, id: c.id });
  }
  function closeModal() { setModal(null); setErrors({}); }
  function setField(field: keyof Omit<Customer, "id">, value: string) {
    setModal((m) => m ? { ...m, data: { ...m.data, [field]: value } } : m);
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function validate(data: Omit<Customer, "id">) {
    const errs: typeof errors = {};
    if (!data.company.trim()) errs.company = "Required";
    if (!data.contact.trim()) errs.contact = "Required";
    if (!data.email.trim()) errs.email = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errs.email = "Invalid email";
    return errs;
  }

  async function handleSave() {
    if (!modal) return;
    const errs = validate(modal.data);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true);
    try {
      if (modal.mode === "add") {
        await addCustomer(modal.data);
        showToast("🥔 Customer added!", true);
      } else if (modal.id) {
        await updateCustomer({ ...modal.data, id: modal.id });
        showToast("✅ Customer updated!", true);
      }
      closeModal();
    } catch (err: unknown) {
      showToast(`❌ ${err instanceof Error ? err.message : "Error saving"}`, false);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteCustomer(id);
      showToast("Deleted.", true);
    } catch (err: unknown) {
      showToast(`❌ ${err instanceof Error ? err.message : "Error deleting"}`, false);
    } finally {
      setDeleteId(null);
    }
  }

  if (loading) return <PageLoading label="Loading customers…" />;

  return (
    <div style={{ padding: "32px 36px", maxWidth: 1000 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#e8eaf0", margin: 0 }}>Customers</h1>
            <span style={{ fontSize: 20 }}>🏢</span>
          </div>
          <p style={{ fontSize: 13.5, color: "#8b93a8", margin: 0 }}>{customers.length} customers in your potato network</p>
        </div>
        <button onClick={openAdd} className="btn-primary" style={{ backgroundColor: "#4f7ef8", color: "white", border: "none", borderRadius: 9, padding: "9px 18px", fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}>
          + Add Customer
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{ backgroundColor: toast.ok ? "#0f2d1f" : "#2d1414", border: `1px solid ${toast.ok ? "#34c77b" : "#e05252"}`, borderRadius: 10, padding: "10px 16px", marginBottom: 16, color: toast.ok ? "#34c77b" : "#e05252", fontSize: 13.5 }}>
          {toast.msg}
        </div>
      )}

      {/* Search */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ position: "relative", maxWidth: 380 }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, pointerEvents: "none" }}>🔍</span>
          <input type="text" placeholder="Search company, contact, email…" value={search} onChange={(e) => setSearch(e.target.value)} className="field-input" style={{ ...inputSt, paddingLeft: 36, maxWidth: "100%" }} />
        </div>
      </div>

      {/* Table */}
      <div style={{ backgroundColor: "#1e2333", border: "1px solid #2a3045", borderRadius: 14, overflow: "hidden" }}>
        {filtered.length === 0 ? (
          <div style={{ padding: "48px 24px", textAlign: "center", color: "#8b93a8" }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>🥔</div>
            <div style={{ fontSize: 14 }}>{search ? `No customers match "${search}"` : "No customers yet. Add one!"}</div>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#181c27", borderBottom: "1px solid #2a3045" }}>
                {["Company", "Contact Person", "Email", "Phone", "Actions"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "12px 18px", fontSize: 11, fontWeight: 700, color: "#8b93a8", textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, idx) => (
                <tr key={c.id} className="trow" style={{ borderBottom: idx < filtered.length - 1 ? "1px solid #252c3f" : "none" }}>
                  <td style={{ padding: "13px 18px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: avatarBg(c.company), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "white", flexShrink: 0 }}>{c.company[0]}</div>
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: "#e8eaf0" }}>{c.company}</div>
                        <div style={{ fontSize: 11.5, color: "#8b93a8", marginTop: 1 }}>ID: {c.id.slice(0, 8)}…</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "13px 18px", fontSize: 13.5, color: "#cdd0db" }}>{c.contact}</td>
                  <td style={{ padding: "13px 18px" }}>
                    <a href={`mailto:${c.email}`} style={{ fontSize: 13.5, color: "#4f7ef8", textDecoration: "none" }}>{c.email}</a>
                  </td>
                  <td style={{ padding: "13px 18px", fontSize: 13.5, color: "#cdd0db" }}>{c.phone}</td>
                  <td style={{ padding: "13px 18px" }}>
                    {deleteId === c.id ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ fontSize: 12, color: "#e05252" }}>Delete?</span>
                        <button onClick={() => handleDelete(c.id)} style={{ fontSize: 12, fontWeight: 700, color: "white", backgroundColor: "#e05252", border: "none", padding: "4px 10px", borderRadius: 6, cursor: "pointer" }}>Yes</button>
                        <button onClick={() => setDeleteId(null)} style={{ fontSize: 12, color: "#8b93a8", backgroundColor: "#252c3f", border: "none", padding: "4px 10px", borderRadius: 6, cursor: "pointer" }}>No</button>
                      </div>
                    ) : (
                      <div style={{ display: "flex", gap: 6 }}>
                        <Link href={`/quotes/create?customer=${c.id}`} className="btn-primary" style={{ fontSize: 12, fontWeight: 600, color: "white", backgroundColor: "#4f7ef8", padding: "5px 12px", borderRadius: 7, textDecoration: "none" }}>✏️ Quote</Link>
                        <button onClick={() => openEdit(c)} className="btn-ghost" style={{ fontSize: 12, fontWeight: 500, color: "#8b93a8", backgroundColor: "#252c3f", border: "none", padding: "5px 12px", borderRadius: 7, cursor: "pointer" }}>Edit</button>
                        <button onClick={() => setDeleteId(c.id)} style={{ fontSize: 12, color: "#e05252", backgroundColor: "transparent", border: "1px solid #2d1414", padding: "5px 10px", borderRadius: 7, cursor: "pointer" }}>×</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <p style={{ fontSize: 12, color: "#8b93a8", marginTop: 12 }}>Showing {filtered.length} of {customers.length} customers 🥔</p>

      {/* Modal */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.65)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }} onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
          <div style={{ backgroundColor: "#1e2333", border: "1px solid #2a3045", borderRadius: 16, padding: 30, width: 480, maxWidth: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: "#e8eaf0", margin: 0 }}>
                {modal.mode === "add" ? "🥔 Add New Customer" : "✏️ Edit Customer"}
              </h2>
              <button onClick={closeModal} style={{ background: "none", border: "none", color: "#8b93a8", fontSize: 20, cursor: "pointer" }}>×</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {([
                { field: "company" as const, label: "Company Name *", placeholder: "e.g. Apex Manufacturing" },
                { field: "contact" as const, label: "Contact Person *", placeholder: "e.g. James Lim" },
                { field: "email"   as const, label: "Email *",          placeholder: "e.g. james@company.com" },
                { field: "phone"   as const, label: "Phone",             placeholder: "e.g. +60 12-345 6789" },
              ]).map(({ field, label, placeholder }) => (
                <div key={field}>
                  <label style={labelSt}>{label}</label>
                  <input type={field === "email" ? "email" : "text"} placeholder={placeholder} value={modal.data[field]} onChange={(e) => setField(field, e.target.value)} className="field-input" style={{ ...inputSt, borderColor: errors[field] ? "#e05252" : "#2a3045" }} />
                  {errors[field] && <span style={{ fontSize: 11.5, color: "#e05252", marginTop: 4, display: "block" }}>{errors[field]}</span>}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 24, justifyContent: "flex-end" }}>
              <button onClick={closeModal} className="btn-ghost" style={{ backgroundColor: "#252c3f", color: "#8b93a8", border: "none", borderRadius: 9, padding: "9px 18px", fontSize: 13.5, cursor: "pointer" }}>Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary" style={{ backgroundColor: saving ? "#2a3a5c" : "#4f7ef8", color: "white", border: "none", borderRadius: 9, padding: "9px 20px", fontSize: 13.5, fontWeight: 600, cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.7 : 1 }}>
                {saving ? "Saving…" : modal.mode === "add" ? "Add Customer" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PageLoading({ label }: { label: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400, gap: 12, color: "#8b93a8" }}>
      <div style={{ fontSize: 36 }}>🥔</div>
      <div style={{ fontSize: 13.5 }}>{label}</div>
    </div>
  );
}
