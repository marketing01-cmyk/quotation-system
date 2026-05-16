import { quotes } from "@/lib/mockData";
import Link from "next/link";

const statusColor: Record<string, { bg: string; text: string }> = {
  Draft:    { bg: "#252c3f", text: "#8b93a8" },
  Sent:     { bg: "#1a2d4f", text: "#4f9ef8" },
  Accepted: { bg: "#0f2d1f", text: "#34c77b" },
  Rejected: { bg: "#2d1414", text: "#e05252" },
};

const statIcons: Record<string, string> = {
  "Quotes This Month": "📅",
  "Accepted": "✅",
  "Pending": "⏳",
  "Revenue": "💰",
};

export default function DashboardPage() {
  const thisMonth = "2026-05";
  const monthQuotes = quotes.filter((q) => q.createdAt.startsWith(thisMonth));
  const totalThisMonth = monthQuotes.length;
  const accepted = quotes.filter((q) => q.status === "Accepted").length;
  const pending = quotes.filter((q) => q.status === "Sent" || q.status === "Draft").length;
  const totalValue = quotes
    .filter((q) => q.status === "Accepted")
    .reduce((sum, q) => sum + q.total, 0);
  const recent = [...quotes].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  return (
    <div style={{ padding: "32px 36px", maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#e8eaf0", margin: 0 }}>
            Dashboard
          </h1>
          <span style={{ fontSize: 22 }}>🥔</span>
        </div>
        <p style={{ fontSize: 13.5, color: "#8b93a8", margin: 0 }}>
          Welcome back, Admin! Here&apos;s the potato report for May 2026.
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 28 }}>
        <StatCard icon={statIcons["Quotes This Month"]} label="Quotes This Month" value={totalThisMonth} sub="May 2026" accent="#4f7ef8" />
        <StatCard icon={statIcons["Accepted"]}          label="Accepted"          value={accepted}       sub="All time"      accent="#34c77b" />
        <StatCard icon={statIcons["Pending"]}           label="Pending"           value={pending}        sub="Draft + Sent"  accent="#f8a44f" />
        <StatCard icon={statIcons["Revenue"]}           label="Revenue"           value={`RM ${totalValue.toLocaleString()}`} sub="Accepted quotes" accent="#a78bfa" />
      </div>

      {/* Main + sidebar */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 296px", gap: 16 }}>
        {/* Recent quotes table */}
        <div
          style={{
            backgroundColor: "#1e2333",
            border: "1px solid #2a3045",
            borderRadius: 14,
            padding: 24,
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <div>
              <span style={{ fontSize: 15, fontWeight: 600, color: "#e8eaf0" }}>Recent Quotes</span>
              <span style={{ fontSize: 13, color: "#8b93a8", marginLeft: 8 }}>· last 5</span>
            </div>
            <Link
              href="/quotes"
              style={{ fontSize: 12.5, color: "#4f7ef8", textDecoration: "none", fontWeight: 500 }}
            >
              View all →
            </Link>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #2a3045" }}>
                {["Quote #", "Customer", "Amount", "Status", "Date"].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: "left",
                      padding: "0 12px 11px 0",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "#8b93a8",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map((q) => {
                const sc = statusColor[q.status];
                return (
                  <tr key={q.id} className="trow" style={{ borderBottom: "1px solid #252c3f" }}>
                    <td style={{ padding: "12px 12px 12px 0", fontSize: 13, color: "#4f7ef8", fontWeight: 600 }}>
                      {q.quoteNumber}
                    </td>
                    <td style={{ padding: "12px 12px 12px 0", fontSize: 13, color: "#e8eaf0" }}>
                      {q.customerName}
                    </td>
                    <td style={{ padding: "12px 12px 12px 0", fontSize: 13, color: "#e8eaf0", fontWeight: 500 }}>
                      RM {q.total.toLocaleString()}
                    </td>
                    <td style={{ padding: "12px 12px 12px 0" }}>
                      <span
                        style={{
                          backgroundColor: sc.bg,
                          color: sc.text,
                          fontSize: 11.5,
                          fontWeight: 600,
                          padding: "3px 10px",
                          borderRadius: 20,
                        }}
                      >
                        {q.status}
                      </span>
                    </td>
                    <td style={{ padding: "12px 0", fontSize: 12, color: "#8b93a8" }}>
                      {q.createdAt}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Status breakdown */}
          <div
            style={{
              backgroundColor: "#1e2333",
              border: "1px solid #2a3045",
              borderRadius: 14,
              padding: 22,
            }}
          >
            <h2 style={{ fontSize: 14, fontWeight: 600, color: "#e8eaf0", margin: "0 0 18px" }}>
              Status Breakdown
            </h2>
            {(["Draft", "Sent", "Accepted", "Rejected"] as const).map((s) => {
              const count = quotes.filter((q) => q.status === s).length;
              const pct = Math.round((count / quotes.length) * 100);
              const sc = statusColor[s];
              return (
                <div key={s} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: 12.5, color: "#cdd0db" }}>{s}</span>
                    <span style={{ fontSize: 12, color: "#8b93a8" }}>{count}</span>
                  </div>
                  <div style={{ height: 5, backgroundColor: "#252c3f", borderRadius: 3, overflow: "hidden" }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${pct}%`,
                        backgroundColor: sc.text,
                        borderRadius: 3,
                        transition: "width 0.6s ease",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick actions */}
          <div
            style={{
              backgroundColor: "#1e2333",
              border: "1px solid #2a3045",
              borderRadius: 14,
              padding: 22,
            }}
          >
            <h2 style={{ fontSize: 14, fontWeight: 600, color: "#e8eaf0", margin: "0 0 14px" }}>
              Quick Actions
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Link
                href="/quotes/create"
                className="btn-primary"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  backgroundColor: "#4f7ef8",
                  color: "white",
                  padding: "10px 0",
                  borderRadius: 9,
                  fontSize: 13.5,
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                <span>✏️</span> New Quote
              </Link>
              <Link
                href="/customers"
                className="btn-ghost"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  backgroundColor: "#252c3f",
                  color: "#8b93a8",
                  padding: "10px 0",
                  borderRadius: 9,
                  fontSize: 13.5,
                  fontWeight: 500,
                  textDecoration: "none",
                }}
              >
                <span>🏢</span> View Customers
              </Link>
            </div>

            {/* Little potato tip */}
            <div
              style={{
                marginTop: 16,
                padding: "10px 12px",
                backgroundColor: "#181c27",
                borderRadius: 9,
                border: "1px solid #2a3045",
                fontSize: 12,
                color: "#8b93a8",
                lineHeight: 1.55,
                textAlign: "center",
              }}
            >
              🥔 <strong style={{ color: "#e8eaf0" }}>Tip:</strong> Follow up on{" "}
              <strong style={{ color: "#f8a44f" }}>{pending}</strong> pending quotes — potatoes don&apos;t wait!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: string;
  label: string;
  value: string | number;
  sub: string;
  accent: string;
}) {
  return (
    <div
      className="card-lift"
      style={{
        backgroundColor: "#1e2333",
        border: "1px solid #2a3045",
        borderRadius: 14,
        padding: "20px 20px 18px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <div style={{ fontSize: 12, color: "#8b93a8", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>
          {label}
        </div>
        <div style={{ fontSize: 18 }}>{icon}</div>
      </div>
      <div className="stat-value" style={{ fontSize: 28, fontWeight: 700, color: accent, lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: 11.5, color: "#8b93a8", marginTop: 8 }}>{sub}</div>
    </div>
  );
}
