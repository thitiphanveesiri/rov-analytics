// lib/heroStats.js — สถิติรายฮีโร่จากเกมที่ทีมบันทึก (pure, ไม่มี React)
import { wilsonLower, isLowSample } from "./stats.js";

const names = (list) => (list || []).map(x => (x?.hero?.name ?? x?.name)).filter(Boolean);

export function heroStats(games) {
  const out = {};
  const get = (n) => (out[n] ||= { name: n, our: { games: 0, wins: 0 }, enemy: { games: 0, wins: 0 }, ourBans: 0, enemyBans: 0, vs: {} });
  for (const g of games) {
    if (g.result !== "WIN" && g.result !== "LOSE") continue;
    const ourWin = g.result === "WIN";
    const ours = names(g.ourPicks), theirs = names(g.enemyPicks);
    for (const n of names(g.ourBans)) get(n).ourBans++;
    for (const n of names(g.enemyBans)) get(n).enemyBans++;
    for (const [side, mine, other, win] of [["our", ours, theirs, ourWin], ["enemy", theirs, ours, !ourWin]]) {
      for (const n of mine) {
        const h = get(n);
        h[side].games++; if (win) h[side].wins++;
        for (const o of other) {
          const m = (h.vs[o] ||= { name: o, games: 0, wins: 0 });
          m.games++; if (win) m.wins++;
        }
      }
    }
  }
  for (const h of Object.values(out)) {
    h.games = h.our.games + h.enemy.games;
    h.wins = h.our.wins + h.enemy.wins;
  }
  return out;
}

// Tier จาก Wilson lower bound ของทุกเกมที่ฮีโร่ลง (ทั้งสองฝั่ง) — ตัวอย่างน้อยไม่จัดให้, S+ ให้โค้ชตั้งเอง
export function autoTiers(stats) {
  const tiers = {};
  for (const h of Object.values(stats)) {
    if (isLowSample(h.games)) continue;
    const w = wilsonLower(h.wins, h.games);
    tiers[h.name] = w >= 0.5 ? "S" : w >= 0.35 ? "A" : w >= 0.25 ? "B" : "C";
  }
  return tiers;
}
