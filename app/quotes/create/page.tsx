"use client";

import { useState, useEffect, Suspense } from "react";
import { useStore } from "@/lib/store";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

type LineItem = { id: number; description: string; quantity: number; unitPrice: number };
let _nextId = 1;

const inputSt: React.CSSProperties = {
  backgroundColor: "#181c27", border: "1px solid #2a3045", borderRadius: 8,
  padding: "9px 12px", color: "#e8eaf0", fontSize: 13.5, outline: "none", width: "100%",
};
const labelSt: React.CSSProperties = {
  fontSize: 11, fontWeight: 700, color: "#8b93a8", textTransform: "uppercase",
  letterSpacing: "0.06em", marginBottom: 6, display: "block",
};

export default function CreateQuotePage() {
  return (
    <Suspense fallback={<div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 400, flexDirection: "column", gap: 12, color: "#8b93a8" }}><div style={{ fontSize: 36 }}>🥔</div><div style={{ fontSize: 13.5 }}>Loading…</div></div>}>
      <CreateQuoteInner />
    </Suspense>
  );
}

function CreateQuoteInner() {
  const { customers, loading, addQuote } = useStore();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedCustomer, setSelectedCustomer] = useState(searchParams.get("customer") ?? "");
  const [salesperson, setSalesperson]           = useState("");
  const [quoteDate, setQuoteDate]               = useState("2026-05-16");
  const [validUntil, setValidUntil]             = useState("2026-06-16");
  const [items, setItems]                       = useState<LineItem[]>([{ id: _nextId++, description: "", quantity: 1, unitPrice: 0 }]);
  const [saving, setSaving]                     = useState(false);
  const [toast, setToast]                       = useState<{ msg: string; ok: boolean } | null>(null);

  useEffect(() => {
    const cid = searchParams.get("customer");
    if (cid) setSelectedCustomer(cid);
  }, [searchParams]);

  const addItem    = () => setItems((p) => [...p, { id: _nextId++, description: "", quantity: 1, unitPrice: 0 }]);
  const removeItem = (id: number) => { if (items.length > 1) setItems((p) => p.filter((i) => i.id !== id)); };
  const updateItem = (id: number, field: keyof Omit<LineItem, "id">, value: string | number) =>
    setItems((p) => p.map((i) => (i.id === id ? { ...i, [field]: value } : i)));

  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const tax      = subtotal * 0.06;
  const total    = subtotal + tax;

  function showToast(msg: string, ok: boolean) {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  }

  async function handleSave(status: "Draft" | "Sent") {
    if (!selectedCustomer) { showToast("Please select a customer 🥔", false); return; }
    const validItems = items.filter((i) => i.description.trim());
    if (validItems.length === 0) { showToast("Add at least one item", false); return; }

    setSaving(true);
    try {
      const cust = customers.find((c) => c.id === selectedCustomer)!;
      const quote = await addQuote({
        customerId: selectedCustomer,
        customerName: cust.company,
        salesperson,
        items: validItems.map((i) => ({ id: String(i.id), description: i.description, quantity: i.quantity, unitPrice: i.unitPrice })),
        total: Math.round(total * 100) / 100,
        status,
      });
      showToast(status === "Sent" ? `🥔 ${quote.quoteNumber} saved & sent!` : `📝 ${quote.quoteNumber} saved as draft.`, true);
      setTimeout(() => router.push("/quotes"), 1400);
    } catch (err: unknown) {
      showToast(`❌ ${err instanceof Error ? err.message : "Error saving quote"}`, false);
      setSaving(false);
    }
  }

  const selectedCust = customers.find((c) => c.id === selectedCustomer);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 400, flexDirection: "column", gap: 12, color: "#8b93a8" }}>
        <div style={{ fontSize: 36 }}>🥔</div>
        <div style={{ fontSize: 13.5 }}>Loading customers…</div>
      </div>
    );
  }

  return (
    <div style={{ padding: "32px 36px", maxWidth: 920 }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
          <Link href="/quotes" style={{ color: "#8b93a8", fontSize: 12.5, textDecoration: "none" }}>Quote Records</Link>
          <span style={{ color: "#8b93a8" }}>/</span>
          <span style={{ color: "#e8eaf0", fontSize: 12.5 }}>New Quote</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#e8eaf0", margin: 0 }}>Create New Quote</h1>
          <span style={{ fontSize: 20 }}>✏️</span>
        </div>
        <p style={{ fontSize: 13.5, color: "#8b93a8", margin: "5px 0 0" }}>Fill in the details — your potato sales team is counting on you.</p>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{ backgroundColor: toast.ok ? "#0f2d1f" : "#2d1414", border: `1px solid ${toast.ok ? "#34c77b" : "#e05252"}`, borderRadius: 10, padding: "11px 16px", marginBottom: 18, color: toast.ok ? "#34c77b" : "#e05252", fontSize: 13.5, fontWeight: 500 }}>
          {toast.msg}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 284px", gap: 16 }}>
        {/* Left */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Details */}
          <div style={{ backgroundColor: "#1e2333", border: "1px solid #2a3045", borderRadius: 14, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 18 }}>
              <h2 style={{ fontSize: 14, fontWeight: 700, color: "#e8eaf0", margin: 0 }}>Quote Details</h2>
              <span>📄</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div>
                <label style={labelSt}>Customer *</label>
                <select value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)} className="field-input" style={{ ...inputSt, cursor: "pointer" }}>
                  <option value="">Select a customer…</option>
                  {customers.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}
                </select>
              </div>
              <div>
                <label style={labelSt}>Salesperson</label>
                <input type="text" placeholder="e.g. Alice Yap" value={salesperson} onChange={(e) => setSalesperson(e.target.value)} className="field-input" style={inputSt} />
              </div>
              <div>
                <label style={labelSt}>Quote Date</label>
                <input type="date" value={quoteDate} onChange={(e) => setQuoteDate(e.target.value)} className="field-input" style={inputSt} />
              </div>
              <div>
                <label style={labelSt}>Valid Until</label>
                <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="field-input" style={inputSt} />
              </div>
            </div>
            {selectedCust && (
              <div style={{ marginTop: 12, padding: "10px 14px", backgroundColor: "#181c27", borderRadius: 9, border: "1px solid #2a3045", display: "flex", gap: 20, flexWrap: "wrap" }}>
                <InfoPill label="Contact" value={selectedCust.contact} />
                <InfoPill label="Email"   value={selectedCust.email} />
                <InfoPill label="Phone"   value={selectedCust.phone} />
              </div>
            )}
          </div>

          {/* Line items */}
          <div style={{ backgroundColor: "#1e2333", border: "1px solid #2a3045", borderRadius: 14, padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 16 }}>
              <h2 style={{ fontSize: 14, fontWeight: 700, color: "#e8eaf0", margin: 0 }}>Line Items</h2>
              <span>📦</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 120px 96px 32px", gap: 10, marginBottom: 8 }}>
              {["Description", "Qty", "Unit Price (RM)", "Amount", ""].map((h) => (
                <div key={h} style={{ fontSize: 10.5, fontWeight: 700, color: "#8b93a8", textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</div>
              ))}
            </div>
            {items.map((item, idx) => {
              const amount = item.quantity * item.unitPrice;
              return (
                <div key={item.id} style={{ display: "grid", gridTemplateColumns: "1fr 80px 120px 96px 32px", gap: 10, marginBottom: 9, alignItems: "center" }}>
                  <input type="text" placeholder={`Item ${idx + 1}`} value={item.description} onChange={(e) => updateItem(item.id, "description", e.target.value)} className="field-input" style={inputSt} />
                  <input type="number" min={1} value={item.quantity} onChange={(e) => updateItem(item.id, "quantity", Math.max(1, parseInt(e.target.value) || 1))} className="field-input" style={{ ...inputSt, textAlign: "center" }} />
                  <input type="number" min={0} step={0.01} value={item.unitPrice || ""} onChange={(e) => updateItem(item.id, "unitPrice", parseFloat(e.target.value) || 0)} className="field-input" style={{ ...inputSt, textAlign: "right" }} placeholder="0.00" />
                  <div style={{ fontSize: 13, color: amount > 0 ? "#e8eaf0" : "#8b93a8", textAlign: "right", fontWeight: amount > 0 ? 600 : 400, padding: "9px 0" }}>
                    {amount > 0 ? `RM ${amount.toLocaleString("en-MY", { minimumFractionDigits: 2 })}` : "—"}
                  </div>
                  <button onClick={() => removeItem(item.id)} disabled={items.length === 1} style={{ width: 28, height: 28, border: "1px solid #2a3045", borderRadius: 7, backgroundColor: "transparent", color: items.length === 1 ? "#2a3045" : "#e05252", cursor: items.length === 1 ? "not-allowed" : "pointer", fontSize: 17, display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}>×</button>
                </div>
              );
            })}
            <button onClick={addItem}
              style={{ marginTop: 6, backgroundColor: "transparent", border: "1px dashed #2a3045", borderRadius: 9, color: "#8b93a8", fontSize: 13, padding: "9px 16px", cursor: "pointer", width: "100%" }}
              onMouseEnter={(e) => { (e.target as HTMLElement).style.borderColor = "#4f7ef8"; (e.target as HTMLElement).style.color = "#4f7ef8"; }}
              onMouseLeave={(e) => { (e.target as HTMLElement).style.borderColor = "#2a3045"; (e.target as HTMLElement).style.color = "#8b93a8"; }}
            >
              + Add Line Item
            </button>
          </div>
        </div>

        {/* Right: summary */}
        <div>
          <div style={{ backgroundColor: "#1e2333", border: "1px solid #2a3045", borderRadius: 14, padding: 22, position: "sticky", top: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 18 }}>
              <h2 style={{ fontSize: 14, fontWeight: 700, color: "#e8eaf0", margin: 0 }}>Summary</h2>
              <span>💰</span>
            </div>
            <SummaryRow label="Subtotal" value={`RM ${subtotal.toLocaleString("en-MY", { minimumFractionDigits: 2 })}`} />
            <SummaryRow label="SST (6%)" value={`RM ${tax.toLocaleString("en-MY", { minimumFractionDigits: 2 })}`} />
            <div style={{ borderTop: "1px solid #2a3045", paddingTop: 14, display: "flex", justifyContent: "space-between", alignItems: "baseline", margin: "14px 0 20px" }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#e8eaf0" }}>Total</span>
              <span style={{ fontSize: 18, fontWeight: 800, color: "#4f7ef8" }}>RM {total.toLocaleString("en-MY", { minimumFractionDigits: 2 })}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              <button onClick={() => handleSave("Sent")} disabled={saving} className="btn-primary" style={{ backgroundColor: saving ? "#2a3a5c" : "#4f7ef8", color: "white", border: "none", borderRadius: 9, padding: "11px 0", fontSize: 13.5, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", width: "100%", opacity: saving ? 0.7 : 1 }}>
                {saving ? "⏳ Saving…" : "📤 Save & Send"}
              </button>
              <button onClick={() => handleSave("Draft")} disabled={saving} className="btn-ghost" style={{ backgroundColor: "#252c3f", color: "#8b93a8", border: "none", borderRadius: 9, padding: "10px 0", fontSize: 13.5, cursor: saving ? "not-allowed" : "pointer", width: "100%", opacity: saving ? 0.7 : 1 }}>
                📝 Save as Draft
              </button>
            </div>
            <div style={{ marginTop: 14, padding: "12px 14px", backgroundColor: "#181c27", borderRadius: 9, border: "1px solid #2a3045", fontSize: 12.5, color: "#8b93a8", lineHeight: 1.7 }}>
              <div>Items: <strong style={{ color: "#e8eaf0" }}>{items.filter(i => i.description.trim()).length}</strong></div>
              <div>Customer: <strong style={{ color: "#e8eaf0" }}>{selectedCust?.company ?? "—"}</strong></div>
              <div>Salesperson: <strong style={{ color: "#e8eaf0" }}>{salesperson || "—"}</strong></div>
            </div>
            <div style={{ marginTop: 12, textAlign: "center", fontSize: 12, color: "#8b93a8" }}>🥔 You&apos;re doing great, keep mashing!</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
      <span style={{ fontSize: 13, color: "#8b93a8" }}>{label}</span>
      <span style={{ fontSize: 13, color: "#e8eaf0" }}>{value}</span>
    </div>
  );
}
function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <span style={{ fontSize: 12.5, color: "#8b93a8" }}>
      <span style={{ color: "#4f7ef8", fontWeight: 600 }}>{label}:</span> {value}
    </span>
  );
}
