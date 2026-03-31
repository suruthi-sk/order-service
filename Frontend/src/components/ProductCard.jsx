import React, { useState } from "react";
import { Stars } from "./Stars";
import { getImageUrl } from "../utils/api";

export function ProductCard({ product, cartQty, onAdd }) {
  const [adding, setAdding] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const [hover,  setHover]  = useState(false);
  const inCart = cartQty > 0;

  const handleAdd = async () => {
    if (adding || product.stock === 0) return;
    setAdding(true);
    await onAdd(product);
    setAdding(false);
  };

  const rating = ((Number(product.product_id) % 2) + 3.5) | 0;

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background:"#fff",
        border: inCart ? "1.5px solid #16a34a" : "1.5px solid #f0f0f0",
        borderRadius:"16px", overflow:"hidden",
        transition:"transform 0.22s ease, box-shadow 0.22s ease, border-color 0.2s",
        transform: hover ? "translateY(-5px)" : "translateY(0)",
        boxShadow: hover ? "0 16px 48px rgba(0,0,0,0.12)" : "0 2px 8px rgba(0,0,0,0.04)",
        position:"relative", display:"flex", flexDirection:"column",
        WebkitTapHighlightColor:"transparent", cursor:"pointer",
      }}
    >
      {/* Badge */}
      {inCart && (
        <div style={{ position:"absolute", top:"10px", left:"10px", zIndex:2, background:"#16a34a", borderRadius:"99px", padding:"3px 10px", fontSize:"11px", color:"#fff", fontFamily:"'DM Sans',sans-serif", fontWeight:700, letterSpacing:"0.04em" }}>
          IN CART ×{cartQty}
        </div>
      )}
      {product.stock === 0 && (
        <div style={{ position:"absolute", top:"10px", right:"10px", zIndex:2, background:"#fee2e2", borderRadius:"99px", padding:"3px 10px", fontSize:"11px", color:"#dc2626", fontFamily:"'DM Sans',sans-serif", fontWeight:700 }}>
          OUT OF STOCK
        </div>
      )}

      {/* Image */}
      <div style={{ height:"200px", background:"#f8f8f8", overflow:"hidden", position:"relative", flexShrink:0 }}>
        {product.image_url && !imgErr ? (
          <img
            src={getImageUrl(product.image_url)}
            alt={product.product_name}
            loading="lazy"
            style={{ width:"100%", height:"100%", objectFit:"cover", display:"block", transition:"transform 0.4s ease", transform: hover ? "scale(1.07)" : "scale(1)" }}
            onError={() => setImgErr(true)}
          />
        ) : (
          <div style={{ width:"100%", height:"100%", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:"10px", color:"#d1d5db" }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
            </svg>
            <span style={{ fontSize:"11px", color:"#d1d5db" }}>No image</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ padding:"14px 16px 16px", display:"flex", flexDirection:"column", flex:1 }}>
        <span style={{ fontSize:"10px", color:"#9ca3af", textTransform:"uppercase", letterSpacing:"0.12em", fontFamily:"'DM Sans',sans-serif", fontWeight:500, marginBottom:"5px" }}>
          {product.category}
        </span>
        <p style={{ fontSize:"14px", fontWeight:700, color:"#111827", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", fontFamily:"'DM Sans',sans-serif", marginBottom:"5px" }}>
          {product.product_name}
        </p>
        <div style={{ display:"flex", alignItems:"center", gap:"6px", marginBottom:"6px" }}>
          <Stars n={rating} />
          <span style={{ fontSize:"11px", color:"#9ca3af" }}>({20 + (Number(product.product_id) % 80)})</span>
        </div>
        <p style={{ fontSize:"12px", color:"#9ca3af", lineHeight:"1.5", overflow:"hidden", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", marginBottom:"12px", flex:1 }}>
          {product.description}
        </p>

        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:"8px" }}>
          <div>
            <span style={{ fontSize:"18px", fontWeight:800, color:"#111827", fontFamily:"'DM Sans',sans-serif", letterSpacing:"-0.02em" }}>
              &#8377;{Number(product.price).toLocaleString("en-IN")}
            </span>
            <div style={{ fontSize:"11px", color: product.stock > 0 ? "#16a34a" : "#dc2626", marginTop:"2px", fontWeight:500 }}>
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </div>
          </div>
          <button
            onClick={handleAdd}
            disabled={adding || product.stock === 0}
            style={{
              border: inCart ? "1.5px solid #16a34a" : "1.5px solid #e5e7eb",
              borderRadius:"10px", padding:"8px 16px", fontSize:"12px",
              fontFamily:"'DM Sans',sans-serif", fontWeight:700,
              cursor: adding || product.stock === 0 ? "not-allowed" : "pointer",
              background: product.stock === 0 ? "#f9fafb" : inCart ? "#f0fdf4" : "#111827",
              color: product.stock === 0 ? "#d1d5db" : inCart ? "#16a34a" : "#fff",
              transition:"all 0.15s ease",
              opacity: product.stock === 0 ? 0.6 : 1,
              transform: adding ? "scale(0.95)" : "scale(1)",
              whiteSpace:"nowrap", flexShrink:0,
              WebkitAppearance:"none",
            }}>
            {adding ? "..." : product.stock === 0 ? "Sold out" : inCart ? "+ More" : "Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
