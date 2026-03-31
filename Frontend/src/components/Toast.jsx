import React from "react";

export function Toast({ toasts }) {
  return (
    <div style={{ position:"fixed", bottom:"1.5rem", right:"1.5rem", display:"flex", flexDirection:"column", gap:"8px", zIndex:9999, maxWidth:"320px" }}>
      {toasts.map((t) => (
        <div key={t.id} style={{
          background: t.type === "error" ? "#fff0f0" : "#f0fdf4",
          border: `1px solid ${t.type === "error" ? "#fca5a5" : "#86efac"}`,
          color: t.type === "error" ? "#dc2626" : "#16a34a",
          padding:"12px 16px", borderRadius:"12px", fontSize:"13px",
          fontFamily:"'DM Sans',sans-serif", fontWeight:500,
          animation:"toastIn 0.3s cubic-bezier(0.34,1.56,0.64,1)",
          display:"flex", alignItems:"center", gap:"10px",
          boxShadow:"0 4px 24px rgba(0,0,0,0.08)",
        }}>
          <span style={{ fontSize:"15px", flexShrink:0 }}>{t.type === "error" ? "✕" : "✓"}</span>
          {t.message}
        </div>
      ))}
    </div>
  );
}
