import React, { useState } from "react";
import { getImageUrl } from "../utils/api";

export function CartRow({ item, products, onUpdate, onRemove }) {
  const product = products.find(p => String(p.product_id) === String(item.product_id));
  const [imgErr,   setImgErr]   = useState(false);
  const [updating, setUpdating] = useState(false);

  const handleUpdate = async (qty) => {
    setUpdating(true);
    await onUpdate(item.product_id, qty);
    setUpdating(false);
  };

  return (
    <div style={{ display:"flex", gap:"12px", padding:"14px 0", borderBottom:"1px solid #f3f4f6" }}>
      <div style={{ width:"56px", height:"56px", borderRadius:"10px", overflow:"hidden", flexShrink:0, background:"#f8f8f8", border:"1px solid #f0f0f0" }}>
        {product?.image_url && !imgErr ? (
          <img src={getImageUrl(product.image_url)} alt={product.product_name} style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }} onError={() => setImgErr(true)} />
        ) : (
          <div style={{ width:"100%", height:"100%", display:"flex", alignItems:"center", justifyContent:"center", color:"#d1d5db" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          </div>
        )}
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <p style={{ fontSize:"13px", fontWeight:700, color:"#111827", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", fontFamily:"'DM Sans',sans-serif" }}>
          {product ? product.product_name : `Product ${item.product_id}`}
        </p>
        <p style={{ fontSize:"11px", color:"#9ca3af", marginTop:"2px" }}>
          &#8377;{Number(item.price).toLocaleString("en-IN")} &times; {item.quantity}
          {" = "}<span style={{ color:"#111827", fontWeight:700 }}>&#8377;{Number(item.total_Price).toLocaleString("en-IN")}</span>
        </p>
        <div style={{ display:"flex", alignItems:"center", gap:"6px", marginTop:"8px" }}>
          {["-","+"].map((sym, idx) => (
            <button key={sym}
              onClick={() => handleUpdate(item.quantity + (idx === 0 ? -1 : 1))}
              disabled={updating}
              style={{ width:"26px", height:"26px", border:"1.5px solid #e5e7eb", borderRadius:"6px", background:"#fff", cursor:"pointer", color:"#374151", fontSize:"15px", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, flexShrink:0, WebkitAppearance:"none", transition:"background 0.1s" }}>
              {sym}
            </button>
          ))}
          <span style={{ fontSize:"13px", fontWeight:700, minWidth:"22px", textAlign:"center", color:"#111827", fontFamily:"'DM Sans',sans-serif" }}>
            {updating ? "·" : item.quantity}
          </span>
          <button onClick={() => onRemove(item.product_id)}
            style={{ marginLeft:"auto", fontSize:"11px", color:"#dc2626", cursor:"pointer", border:"none", background:"none", padding:"4px 6px", fontFamily:"'DM Sans',sans-serif", fontWeight:700, letterSpacing:"0.04em", WebkitAppearance:"none" }}>
            REMOVE
          </button>
        </div>
      </div>
    </div>
  );
}
