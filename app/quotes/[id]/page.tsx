"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { QuoteStatus } from "@/lib/mockData";
import Link from "next/link";

const statusConfig: Record<QuoteStatus, { bg: string; text: string; dot: string }> = {
  Draft:    { bg: "#252c3f", text: "#8b93a8", dot: "#8b93a8" },
  Sent:     { bg: "#1a2d4f", text: "#4f9ef8", dot: "#4f9ef8" },
  Accepted: { bg: "#0f2d1f", text: "#34c77b", dot: "#34c77b" },
  Rejected: { bg: "#2d1414", text: "#e05252", dot: "#e05252" },
};

export default function QuoteDetailPage() {
  const { id }     = useParams<{ id: string }>();
  const { quotes, customers, loading, updateQuoteStatus } = useStore();
  const router     = useRouter();

  const quote    = quotes.find((q) => q.id === id);
  const customer = quote ? customers.find((c) => c.id === quote.customerId) : undefined;

  const [sending,  setSending]  = useState(false);
  const [updating, setUpdating] = useState(false);
  const [toast,    setToast]    = useState<{ msg: string; ok: boolean } | null>(null);

  function showToast(msg: string, ok: boolean) {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 4000);
  }

  async function handleSendQuote() {
    if (!quote || !customer) return;
    setSending(true);
    try {
      const res  = await fetch("/api/send-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quoteNumber:   quote.quoteNumber,
          customerName:  quote.customerName,
          customerEmail: customer.email,
          contactPerson: customer.contact,
          salesperson:   quote.salesperson,
          items:         quote.items,
          total:         quote.total,
          createdAt:     quote.createdAt,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Unknown error");
      await updateQuoteStatus(quote.id, "Sent");
      showToast(`📤 Email sent to ${customer.email}! Status updated to Sent.`, true);
    } catch (err: unknown) {
      showToast(`❌ ${err instanceof Error ? err.message : String(err)}`, false);
    } finally {
      setSending(false);
    }
  }

  async function handleStatusChange(status: QuoteStatus) {
    if (!quote) return;
    setUpdating(true);
    try {
      await updateQuoteStatus(quote.id, status);
      showToast(`Status updated to ${status} 🥔`, true);
    } catch (err: unknown) {
      showToast(`❌ ${err instanceof Error ? err.message : "Error updating status"}`, false);
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400, gap: 12, color: "#8b93a8" }}>
        <div style={{ fontSize: 36 }}>🥔</div>
        <div style={{ fontSize: 13.5 }}>Loading quote…</div>
      </div>
    );
  }

  if (!quote) {
    return (
      <div style={{ padding: "80px 36px", textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>🥔</div>
        <div style={{ fontSize: 16, color: "#8b93a8", marginBottom: 16 }}>Quote not found.</div>
        <Link href="/quotes" style={{ color: "#4f7ef8", textDecoration: "none" }}>← Back to Quote Records</Link>
      </div>
    );
  }

  const sc       = statusConfig[quote.status];
  const subtotal = quote.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const tax      = subtotal * 0.06;

  return (
    <div style={{ padding: "32px 36px", maxWidth: 860 }}>
      {/* Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 20 }}>
        <Link href="/quotes" style={{ color: "#8b93a8", fontSize: 12.5, textDecoration: "none" }}>Quote Records</Link>
        <span style={{ color: "#8b93a8" }}>/</span>
        <span style={{ color: "#e8eaf0", fontSize: 12.5, fontWeight: 500 }}>{quote.quoteNumber}</span>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{ backgroundColor: toast.ok ? "#0f2d1f" : "#2d1414", border: `1px solid ${toast.ok ? "#34c77b" : "#e05252"}`, borderRadius: 10, padding: "11px 16px", marginBottom: 18, color: toast.ok ? "#34c77b" : "#e05252", fontSize: 13.5, fontWeight: 500 }}>
          {toast.msg}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 272px", gap: 16 }}>
        {/* Left */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Header card */}
          <div style={{ backgroundColor: "#1e2333", border: "1px solid #2a3045", borderRadius: 14, padding: 26 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#e8eaf0", marginBottom: 6 }}>{quote.quoteNumber}</div>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, backgroundColor: sc.bg, color: sc.text, fontSize: 12.5, fontWeight: 600, padding: "4px 12px", borderRadius: 20 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: sc.dot }} />
                  {quote.status}
                </span>
              </div>
              <div style={{ textAlign: "right", fontSize: 12.5, color: "#8b93a8", lineHeight: 1.8 }}>
                <div>Date: <strong style={{ color: "#e8eaf0" }}>{quote.createdAt}</strong></div>
                {quote.salesperson && <div>Salesperson: <strong style={{ color: "#e8eaf0" }}>{quote.salesperson}</strong></div>}
              </div>
            </div>
            <div style={{ padding: "14px 16px", backgroundColor: "#181c27", borderRadius: 10, border: "1px solid #2a3045" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#8b93a8", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Bill To</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#e8eaf0", marginBottom: 6 }}>{quote.customerName}</div>
              {customer && (
                <div style={{ fontSize: 13, color: "#8b93a8", lineHeight: 1.7 }}>
                  <div>{customer.contact}</div>
                  <div style={{ color: "#4f7ef8" }}>{customer.email}</div>
                  <div>{customer.phone}</div>
                </div>
              )}
            </div>
          </div>

          {/* Items table */}
          <div style={{ backgroundColor: "#1e2333", border: "1px solid #2a3045", borderRadius: 14, overflow: "hidden" }}>
            <div style={{ padding: "16px 22px 0", display: "flex", alignItems: "center", gap: 6 }}>
              <h2 style={{ fontSize: 14, fontWeight: 700, color: "#e8eaf0", margin: "0 0 16px" }}>Line Items</h2>
              <span style={{ marginBottom: 16 }}>📦</span>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#181c27", borderTop: "1px solid #2a3045", borderBottom: "1px solid #2a3045" }}>
                  {["Description", "Qty", "Unit Price", "Amount"].map((h) => (
                    <th key={h} style={{ textAlign: h === "Description" ? "left" : "right", padding: "11px 20px", fontSize: 11, fontWeight: 700, color: "#8b93a8", textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {quote.items.map((item, idx) => {
                  const amt = item.quantity * item.unitPrice;
                  return (
                    <tr key={item.id} className="trow" style={{ borderBottom: idx < quote.items.length - 1 ? "1px solid #252c3f" : "none" }}>
                      <td style={{ padding: "13px 20px", fontSize: 13.5, color: "#e8eaf0" }}>{item.description}</td>
                      <td style={{ padding: "13px 20px", fontSize: 13.5, color: "#8b93a8", textAlign: "right" }}>{item.quantity}</td>
                      <td style={{ padding: "13px 20px", fontSize: 13.5, color: "#8b93a8", textAlign: "right" }}>RM {item.unitPrice.toLocaleString("en-MY", { minimumFractionDigits: 2 })}</td>
                      <td style={{ padding: "13px 20px", fontSize: 13.5, fontWeight: 600, color: "#e8eaf0", textAlign: "right" }}>RM {amt.toLocaleString("en-MY", { minimumFractionDigits: 2 })}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div style={{ borderTop: "1px solid #2a3045", padding: "16px 20px" }}>
              <TotalRow label="Subtotal" value={`RM ${subtotal.toLocaleString("en-MY", { minimumFractionDigits: 2 })}`} />
              <TotalRow label="SST (6%)" value={`RM ${tax.toLocaleString("en-MY", { minimumFractionDigits: 2 })}`} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, paddingTop: 10, borderTop: "1px solid #2a3045" }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: "#e8eaf0" }}>Total</span>
                <span style={{ fontSize: 18, fontWeight: 800, color: "#4f7ef8" }}>RM {quote.total.toLocaleString("en-MY", { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: actions */}
        <div>
          <div style={{ backgroundColor: "#1e2333", border: "1px solid #2a3045", borderRadius: 14, padding: 22, position: "sticky", top: 24 }}>
            <h2 style={{ fontSize: 14, fontWeight: 700, color: "#e8eaf0", margin: "0 0 16px" }}>Actions</h2>

            <button onClick={handleSendQuote} disabled={sending} className="btn-primary"
              style={{ backgroundColor: sending ? "#2a3a5c" : "#4f7ef8", color: "white", border: "none", borderRadius: 9, padding: "11px 0", fontSize: 13.5, fontWeight: 700, cursor: sending ? "not-allowed" : "pointer", width: "100%", marginBottom: 10, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: sending ? 0.7 : 1 }}>
              {sending ? "⏳ Sending…" : "📤 Send Quote Email"}
            </button>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 18 }}>
              {(["Draft", "Sent", "Accepted", "Rejected"] as QuoteStatus[])
                .filter((s) => s !== quote.status)
                .map((s) => {
                  const sc2 = statusConfig[s];
                  return (
                    <button key={s} onClick={() => handleStatusChange(s)} disabled={updating}
                      style={{ backgroundColor: sc2.bg, color: sc2.text, border: "none", borderRadius: 8, padding: "8px 0", fontSize: 12.5, fontWeight: 600, cursor: updating ? "not-allowed" : "pointer", width: "100%", opacity: updating ? 0.6 : 1 }}>
                      {updating ? "Updating…" : `Mark as ${s}`}
                    </button>
                  );
                })}
            </div>

            <div style={{ borderTop: "1px solid #2a3045", paddingTop: 16 }}>
              <button onClick={() => router.push("/quotes")} className="btn-ghost"
                style={{ backgroundColor: "#252c3f", color: "#8b93a8", border: "none", borderRadius: 9, padding: "9px 0", fontSize: 13, cursor: "pointer", width: "100%" }}>
                ← Back to Records
              </button>
            </div>

            <div style={{ marginTop: 14, padding: "10px 12px", backgroundColor: "#181c27", borderRadius: 9, border: "1px solid #2a3045", fontSize: 11.5, color: "#8b93a8", lineHeight: 1.6 }}>
              🥔 <strong style={{ color: "#e8eaf0" }}>Email tip:</strong> Add{" "}
              <code style={{ backgroundColor: "#252c3f", padding: "1px 5px", borderRadius: 4, fontSize: 11 }}>RESEND_API_KEY</code>{" "}
              to <code style={{ backgroundColor: "#252c3f", padding: "1px 5px", borderRadius: 4, fontSize: 11 }}>.env.local</code> to enable sending.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TotalRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
      <span style={{ fontSize: 13, color: "#8b93a8" }}>{label}</span>
      <span style={{ fontSize: 13, color: "#e8eaf0" }}>{value}</span>
    </div>
  );
}
