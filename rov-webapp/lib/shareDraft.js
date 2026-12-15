// lib/shareDraft.js — ดราฟต์เข้ารหัสใน URL hash (ไม่ต้องใช้ database; hash ไม่ถูกส่งขึ้น server)
const str = (v) => (typeof v === "string" ? v.slice(0, 40) : "");
const list = (v) => (Array.isArray(v) ? v.slice(0, 5).map(str) : []);
const heroes = (slots) => (slots || []).map(s => s?.hero?.name ?? s?.name ?? "");
const clean = (d) => ({ t: str(d?.t), bb: list(d?.bb), rb: list(d?.rb), bp: list(d?.bp), rp: list(d?.rp) });

export function encodeDraft({ title, blueBans, redBans, bluePicks, redPicks }) {
  const d = clean({ t: title, bb: heroes(blueBans), rb: heroes(redBans), bp: heroes(bluePicks), rp: heroes(redPicks) });
  const bytes = new TextEncoder().encode(JSON.stringify(d));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeDraft(text) {
  try {
    if (!text || text.length > 4000) return null;
    const bin = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
    return clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)))));
  } catch { return null; }
}
