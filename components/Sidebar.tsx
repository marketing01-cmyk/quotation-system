"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  {
    href: "/",
    label: "Dashboard",
    emoji: "📊",
    icon: (
      <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    href: "/customers",
    label: "Customers",
    emoji: "🏢",
    icon: (
      <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    href: "/quotes/create",
    label: "Create Quote",
    emoji: "✏️",
    icon: (
      <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="12" y1="11" x2="12" y2="17" />
        <line x1="9" y1="14" x2="15" y2="14" />
      </svg>
    ),
  },
  {
    href: "/quotes",
    label: "Quote Records",
    emoji: "📋",
    icon: (
      <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
        <rect x="9" y="3" width="6" height="4" rx="1" />
        <line x1="9" y1="12" x2="15" y2="12" />
        <line x1="9" y1="16" x2="13" y2="16" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: 224,
        minHeight: "100vh",
        backgroundColor: "#181c27",
        borderRight: "1px solid #2a3045",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
      }}
    >
      {/* Logo */}
      <div style={{ padding: "22px 18px 18px", borderBottom: "1px solid #2a3045" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* Potato mascot logo */}
          <div
            style={{
              width: 36,
              height: 36,
              backgroundColor: "#1e2333",
              border: "1px solid #2a3045",
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              flexShrink: 0,
              lineHeight: 1,
            }}
          >
            🥔
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#e8eaf0", letterSpacing: "0.01em" }}>
              QuoteDesk
            </div>
            <div style={{ fontSize: 10.5, color: "#8b93a8", marginTop: 1 }}>
              Powered by potatoes 🥔
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: "14px 10px", flex: 1 }}>
        <div
          style={{
            fontSize: 10,
            fontWeight: 600,
            color: "#8b93a8",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            padding: "0 8px 10px",
          }}
        >
          Navigation
        </div>

        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : item.href === "/quotes"
              ? pathname === "/quotes"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className="nav-link"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "9px 10px",
                borderRadius: 9,
                marginBottom: 2,
                textDecoration: "none",
                color: isActive ? "#e8eaf0" : "#8b93a8",
                backgroundColor: isActive ? "#252c3f" : "transparent",
                fontWeight: isActive ? 600 : 400,
                fontSize: 13.5,
                position: "relative",
              }}
            >
              {/* Active indicator bar */}
              {isActive && (
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    top: "20%",
                    height: "60%",
                    width: 3,
                    backgroundColor: "#4f7ef8",
                    borderRadius: "0 3px 3px 0",
                  }}
                />
              )}
              <span style={{ color: isActive ? "#4f7ef8" : "#8b93a8", flexShrink: 0 }}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Help blurb */}
      <div
        style={{
          margin: "0 10px 10px",
          padding: "12px",
          backgroundColor: "#1e2333",
          border: "1px solid #2a3045",
          borderRadius: 10,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 22, marginBottom: 6 }}>🥔</div>
        <div style={{ fontSize: 12, color: "#8b93a8", lineHeight: 1.5 }}>
          Your quotes are in good hands.
        </div>
      </div>

      {/* User */}
      <div
        style={{
          padding: "14px 16px",
          borderTop: "1px solid #2a3045",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            backgroundColor: "#252c3f",
            border: "1px solid #2a3045",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 17,
            flexShrink: 0,
          }}
        >
          🥔
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#e8eaf0" }}>Admin</div>
          <div style={{ fontSize: 11, color: "#8b93a8" }}>Owner · Boss Potato</div>
        </div>
      </div>
    </aside>
  );
}
