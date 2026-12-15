import assert from "node:assert/strict";
import { heroStats, autoTiers } from "@/lib/heroStats";

const pick = (...n) => n.map(name => ({ hero: { name } }));
const win = { result: "WIN", ourPicks: pick("A"), enemyPicks: pick("B"), ourBans: [{ name: "C" }, null], enemyBans: [] };
const s = heroStats([...Array(6).fill(win), { result: "", ourPicks: pick("A") }]);
assert.deepEqual(s.A.our, { games: 6, wins: 6 });
assert.deepEqual(s.B.enemy, { games: 6, wins: 0 });
assert.deepEqual(s.A.vs.B, { name: "B", games: 6, wins: 6 });
assert.equal(s.C.ourBans, 6);
const t = autoTiers(s);
assert.equal(t.A, "S"); assert.equal(t.B, "C"); assert.equal(t.C, undefined, "ตัวอย่างน้อยต้องไม่จัด tier");
console.log("heroStats tests ok");
