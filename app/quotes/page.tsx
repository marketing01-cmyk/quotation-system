"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { QuoteStatus } from "@/lib/mockData";
import Link from "next/link";

const statusConfig: Record<QuoteStatus, { bg: string; text: string; dot: string; emoji: string }> = {
  Draft:    { bg: "#252c3f", text: "#8b93a8", dot: "#8b93a8", emoji: "📝" },
  Sent:     { bg: "#1a2d4f", text: "#4f9ef8", dot: "#4f9ef8", emoji: "📤" },
  Accepted: { bg: "#0f2d1f", text: "#34c77b", dot: "#34c77b", emoji: "✅" },
  Rejected: { bg: "#2d1414", text: "#e05252", dot: "#e05252", emoji: "❌" },
};

const allStatuses: QuoteStatus[] = ["Draft", "Sent", "Accepted", "Rejected"];

export default function QuoteRecordsPage() {
  const { quotes } = useStore();
  const [activeFilter, setActiveFilter] = useState<QuoteStatus | "All">("All");

  const filtered = activeFilter === "All" ? quotes : quotes.filter((q) => q.status === activeFilter);
  const totalValue = quotes.reduce((s, q) => s + q.total, 0);

  return (
    <div style={{ padding: "32px 36px", maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "#e8eaf0", margin: 0 }}>Quote Records</h1>
            <span style={{ fontSize: 20 }}>📋</span>
          </div>
          <p style={{ fontSize: 13.5, color: "#8b93a8", margin: 0 }}>
            {quotes.length} quotes · RM {totalValue.toLocaleString()} total value
          </p>
        </div>
        <Link href="/quotes/create" className="btn-primary" style={{ backgroundColor: "#4f7ef8", color: "white", borderRadius: 9, padding: "9px 18px", fontSize: 13.5, fontWeight: 600, textDecoration: "none", display: "flex", alignItems: "center", gap: 6 }}>
          ✏️ New Quote
        </Link>
      </div>

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 7, marginBottom: 18, flexWrap: "wrap" }}>
        <FilterTab label="All" count={quotes.length} active={activeFilter === "All"} onClick={() => setActiveFilter("All")} />
        {allStatuses.map((s) => (
          <FilterTab
            key={s}
            label={`${statusConfig[s].emoji} ${s}`}
            count={quotes.filter((q) => q.status === s).length}
            active={activeFilter === s}
            onClick={() => setActiveFilter(s)}
            color={statusConfig[s].text}
          />
        ))}
      </div>

      {/* Table */}
      <div style={{ backgroundColor: "#1e2333", border: "1px solid #2a3045", borderRadius: 14, overflow: "hidden", marginBottom: 16 }}>
        {filtered.length === 0 ? (
          <div style={{ padding: "48px 24px", textAlign: "center", color: "#8b93a8" }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>🥔</div>
            <div style={{ fontSize: 14 }}>No {activeFilter !== "All" ? activeFilter.toLowerCase() : ""} quotes yet.</div>
            <Link href="/quotes/create" style={{ display: "inline-block", marginTop: 12, color: "#4f7ef8", fontSize: 13.5, textDecoration: "none" }}>Create one →</Link>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#181c27", borderBottom: "1px solid #2a3045" }}>
                {["Quote #", "Customer", "Salesperson", "Items", "Total", "Status", "Date", "Actions"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "12px 16px", fontSize: 11, fontWeight: 700, color: "#8b93a8", textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((q, idx) => {
                const sc = statusConfig[q.status];
                return (
                  <tr key={q.id} className="trow" style={{ borderBottom: idx < filtered.length - 1 ? "1px solid #252c3f" : "none" }}>
                    <td style={{ padding: "13px 16px", fontSize: 13, fontWeight: 700, color: "#4f7ef8", whiteSpace: "nowrap" }}>{q.quoteNumber}</td>
                    <td style={{ padding: "13px 16px", fontSize: 13.5, fontWeight: 500, color: "#e8eaf0" }}>{q.customerName}</td>
                    <td style={{ padding: "13px 16px", fontSize: 13, color: "#8b93a8" }}>{q.salesperson || "—"}</td>
                    <td style={{ padding: "13px 16px", textAlign: "center" }}>
                      <span style={{ backgroundColor: "#252c3f", color: "#8b93a8", padding: "2px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{q.items.length}</span>
                    </td>
                    <td style={{ padding: "13px 16px", fontSize: 13.5, fontWeight: 700, color: "#e8eaf0", whiteSpace: "nowrap" }}>RM {q.total.toLocaleString()}</td>
                    <td style={{ padding: "13px 16px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, backgroundColor: sc.bg, color: sc.text, fontSize: 12, fontWeight: 600, padding: "4px 10px", borderRadius: 20, whiteSpace: "nowrap" }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: sc.dot, flexShrink: 0 }} />
                        {q.status}
                      </span>
                    </td>
                    <td style={{ padding: "13px 16px", fontSize: 12, color: "#8b93a8", whiteSpace: "nowrap" }}>{q.createdAt}</td>
                    <td style={{ padding: "13px 16px" }}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <Link href={`/quotes/${q.id}`} className="btn-primary" style={{ fontSize: 12, fontWeight: 600, color: "white", backgroundColor: "#4f7ef8", padding: "5px 12px", borderRadius: 7, textDecoration: "none" }}>
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Summary footer */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {allStatuses.map((s) => {
          const count = quotes.filter((q) => q.status === s).length;
          const val = quotes.filter((q) => q.status === s).reduce((sum, q) => sum + q.total, 0);
          const sc = statusConfig[s];
          return (
            <div key={s} className="card-lift" style={{ backgroundColor: "#1e2333", border: "1px solid #2a3045", borderRadius: 12, padding: "14px 18px", cursor: "pointer" }} onClick={() => setActiveFilter(s)}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: "#8b93a8", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>{s}</span>
                <span style={{ fontSize: 16 }}>{sc.emoji}</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: sc.text }}>{count}</div>
              <div style={{ fontSize: 11.5, color: "#8b93a8", marginTop: 4 }}>RM {val.toLocaleString()}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FilterTab({ label, count, active, onClick, color }: { label: string; count: number; active: boolean; onClick: () => void; color?: string }) {
  return (
    <button
      onClick={onClick}
      className={active ? "" : "btn-ghost"}
      style={{ backgroundColor: active ? "#4f7ef8" : "#1e2333", color: active ? "white" : color ?? "#8b93a8", border: `1px solid ${active ? "#4f7ef8" : "#2a3045"}`, borderRadius: 8, padding: "6px 14px", fontSize: 12.5, fontWeight: active ? 600 : 500, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}
    >
      {label}
      <span style={{ backgroundColor: active ? "rgba(255,255,255,0.22)" : "#252c3f", color: active ? "white" : "#8b93a8", fontSize: 11, fontWeight: 700, padding: "1px 7px", borderRadius: 10 }}>
        {count}
      </span>
    </button>
  );
}
