"use client";
import { useState } from "react";
import { ArrowLeft, Users } from "lucide-react";
import { C, iStyle, alpha } from "@/lib/theme";
import { HERO_DATA, ROLE_COLOR } from "@/lib/heroes";
import { HeroCard, HeroChip } from "@/components/shared/HeroChip";
import { heroStats, autoTiers } from "@/lib/heroStats";
import { compareByConfidence, isLowSample } from "@/lib/stats";

const EMPTY = { games:0, wins:0, our:{games:0,wins:0}, enemy:{games:0,wins:0}, ourBans:0, enemyBans:0, vs:{} };
const wr = (s) => s.games ? `${Math.round(s.wins / s.games * 100)}%` : "-";
const panel = { background:C.bgPanel, border:`1px solid ${C.border}`, borderRadius:12, padding:14 };

export function HeroesPage({ allGames, heroTiers }) {
  const [selected, setSelected] = useState(null);
  const [other, setOther] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("All");
  const stats = heroStats(allGames);
  const tiers = { ...autoTiers(stats), ...heroTiers };

  if (!selected) {
    const list = HERO_DATA
      .filter(h => (role === "All" || h.role === role) && h.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => (stats[b.name]?.games || 0) - (stats[a.name]?.games || 0) || a.name.localeCompare(b.name));
    return (
      <div>
        <h2 style={{display:"flex",alignItems:"center",gap:10,margin:"0 0 12px",fontSize:24,fontWeight:800}}><Users size={24}/> Heroes</h2>
        <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>
          <input aria-label="ค้นหาฮีโร่" placeholder="ค้นหาฮีโร่..." value={search} onChange={e=>setSearch(e.target.value)} style={{...iStyle,width:220}}/>
          <select aria-label="ตำแหน่ง" value={role} onChange={e=>setRole(e.target.value)} style={{...iStyle,width:160}}>
            {["All", ...Object.keys(ROLE_COLOR)].map(r => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(92px,1fr))",gap:8}}>
          {list.map(h => {
            const s = stats[h.name] || EMPTY;
            return (
              <button key={h.name} type="button" onClick={()=>{setSelected(h.name);setOther("");}}
                style={{...panel,padding:6,cursor:"pointer",color:C.textMain,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                <HeroCard hero={h} size={72}/>
                <span style={{fontSize:11,color:C.textMuted}}>{s.games ? `${wr(s)} · ${s.games} เกม` : "ยังไม่มีข้อมูล"}</span>
                {tiers[h.name] && <span style={{fontSize:10,fontWeight:800,color:C.primaryLight}}>Tier {tiers[h.name]}</span>}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const columns = [selected, other].filter(Boolean);
  const s = stats[selected] || EMPTY;
  const matchups = Object.values(s.vs).filter(m => m.games >= 2);
  const best = matchups.filter(m => m.wins * 2 > m.games).sort(compareByConfidence).slice(0, 5);
  const worst = matchups.filter(m => m.wins * 2 < m.games)
    .sort((a, b) => compareByConfidence({ wins:a.games-a.wins, games:a.games }, { wins:b.games-b.wins, games:b.games })).slice(0, 5);
  const head = other && s.vs[other];

  return (
    <div className="page-enter" key={selected}>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>
        <button type="button" onClick={()=>setSelected(null)}
          style={{...panel,padding:"8px 14px",cursor:"pointer",color:C.textMain,display:"flex",alignItems:"center",gap:6}}>
          <ArrowLeft size={16}/> ฮีโร่ทั้งหมด
        </button>
        <select aria-label="เทียบกับฮีโร่" value={other} onChange={e=>setOther(e.target.value)} style={{...iStyle,width:220}}>
          <option value="">เทียบกับฮีโร่...</option>
          {HERO_DATA.filter(h=>h.name!==selected).map(h => <option key={h.name}>{h.name}</option>)}
        </select>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:12,marginBottom:12}}>
        {columns.map(name => {
          const h = stats[name] || EMPTY;
          return (
            <section key={name} style={panel}>
              <HeroChip name={name} size={48} fontSize={18}/>
              <div style={{fontSize:12,color:C.textMuted,margin:"6px 0 10px"}}>
                {HERO_DATA.find(x=>x.name===name)?.role} · Tier {tiers[name] || "-"}{h.games && isLowSample(h.games) ? " · ตัวอย่างน้อย" : ""}
              </div>
              {[["Win rate รวม", `${wr(h)} (${h.games} เกม)`], ["ทีมเราใช้", `${wr(h.our)} (${h.our.games})`],
                ["คู่แข่งใช้", `${wr(h.enemy)} (${h.enemy.games})`], ["เราแบน", h.ourBans], ["โดนคู่แข่งแบน", h.enemyBans]].map(([k,v])=>(
                <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderTop:`1px solid ${C.border}`,fontSize:13}}>
                  <span style={{color:C.textMuted}}>{k}</span><b>{v}</b>
                </div>
              ))}
            </section>
          );
        })}
      </div>

      {other ? (
        <div style={{...panel,background:alpha(C.primary,"15"),fontSize:14}}>
          {head ? <>เจอกัน {head.games} เกม — <b>{selected}</b> ชนะ {head.wins} ({wr(head)}) · <b>{other}</b> ชนะ {head.games-head.wins}</> : "สองตัวนี้ยังไม่เคยเจอกันในข้อมูลที่บันทึก"}
        </div>
      ) : (
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:12}}>
          {[["ชนะทาง", best, C.win], ["แพ้ทาง", worst, C.lose]].map(([title, rows, color]) => (
            <section key={title} style={panel}>
              <h3 style={{margin:"0 0 10px",fontSize:14,color}}>{title}</h3>
              {rows.length === 0 && <div style={{fontSize:12,color:C.textMuted}}>ยังมีข้อมูลไม่พอ (ต้องเจอกันอย่างน้อย 2 เกม)</div>}
              {rows.map(m => (
                <div key={m.name} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"4px 0"}}>
                  <HeroChip name={m.name} size={28}/>
                  <span style={{fontSize:12,color:C.textMuted}}>{wr(m)} · {m.games} เกม</span>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
