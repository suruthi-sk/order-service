import React from "react";

export function Pagination({ page, total, pageSize, onChange }) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  const btnBase = {
    width:"38px", height:"38px", border:"1.5px solid #e5e7eb", borderRadius:"10px",
    cursor:"pointer", fontSize:"13px", fontFamily:"'DM Sans',sans-serif", fontWeight:600,
    display:"flex", alignItems:"center", justifyContent:"center",
    transition:"all 0.15s ease", WebkitAppearance:"none",
  };

  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:"6px", padding:"2.5rem 0 3rem", flexWrap:"wrap" }}>
      {/* Prev */}
      <button onClick={() => onChange(page - 1)} disabled={page === 1}
        style={{ ...btnBase, width:"auto", padding:"0 14px", gap:"6px", background: page === 1 ? "#f9fafb" : "#fff", color: page === 1 ? "#d1d5db" : "#374151", cursor: page === 1 ? "not-allowed" : "pointer" }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
        Prev
      </button>

      {pages.map((p, i) => (
        p === "..." ? (
          <span key={`dots${i}`} style={{ width:"38px", textAlign:"center", color:"#9ca3af", fontSize:"13px" }}>···</span>
        ) : (
          <button key={p} onClick={() => onChange(p)}
            style={{ ...btnBase, background: page === p ? "#111827" : "#fff", color: page === p ? "#fff" : "#374151", borderColor: page === p ? "#111827" : "#e5e7eb" }}>
            {p}
          </button>
        )
      ))}

      {/* Next */}
      <button onClick={() => onChange(page + 1)} disabled={page === totalPages}
        style={{ ...btnBase, width:"auto", padding:"0 14px", gap:"6px", background: page === totalPages ? "#f9fafb" : "#fff", color: page === totalPages ? "#d1d5db" : "#374151", cursor: page === totalPages ? "not-allowed" : "pointer" }}>
        Next
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>
  );
}
