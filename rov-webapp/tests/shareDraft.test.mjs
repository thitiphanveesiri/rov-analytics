import assert from "node:assert/strict";
import { encodeDraft, decodeDraft } from "@/lib/shareDraft";

const code = encodeDraft({ title: "ทีมเรา vs คู่แข่ง", blueBans: [{ name: "Airi" }, null], redBans: [], bluePicks: [{ hero: { name: "Nakroth" } }, { hero: null }], redPicks: [] });
assert.deepEqual(decodeDraft(code), { t: "ทีมเรา vs คู่แข่ง", bb: ["Airi", ""], rb: [], bp: ["Nakroth", ""], rp: [] });
assert.equal(decodeDraft("%%%"), null);
assert.equal(decodeDraft(""), null);
assert.equal(decodeDraft(btoa(JSON.stringify({ bb: Array(99).fill({}) }))).bb.length, 5);
console.log("shareDraft tests ok");
