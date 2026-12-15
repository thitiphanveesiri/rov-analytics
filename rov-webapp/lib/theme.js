// lib/theme.js
// Color palette + shared input style. Values are CSS variables (defined per theme in
// app/globals.css), so light/dark switch without re-rendering.

export const C = {
  bgBase:"var(--bg)", bgPanel:"var(--panel)", bgCard:"var(--card)", border:"var(--border)",
  primary:"var(--primary)", primaryLight:"var(--accent)",
  win:"var(--win)", lose:"var(--lose)", ban:"#ff4757",
  blue:"#2196f3", red:"#f44336",
  textMain:"var(--text)", textMuted:"var(--muted)",
};

// color + 2-digit hex alpha, for both theme variables and plain #rrggbb
export function alpha(color, hex) {
  const v = /^var\((--[\w-]+)\)$/.exec(color);
  return v ? `rgba(var(${v[1]}-rgb),${+(parseInt(hex, 16) / 255).toFixed(3)})` : color + hex;
}

export const iStyle = {
  width:"100%", background:C.bgCard, border:`1px solid ${C.border}`,
  color:C.textMain, borderRadius:8, padding:"9px 12px", fontSize:14,
  boxSizing:"border-box", outline:"none",
};
