import React from "react";

export function Skeleton({ w="100%", h="14px", r="6px" }) {
  return (
    <div style={{
      width:w, height:h, borderRadius:r, flexShrink:0,
      background:"linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)",
      backgroundSize:"200% 100%", animation:"shimmer 1.4s ease-in-out infinite"
    }} />
  );
}
