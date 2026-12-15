"use client";
import { useEffect, useState } from "react";
import { HeroChip } from "@/components/shared/HeroChip";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { decodeDraft } from "@/lib/shareDraft";
import { C } from "@/lib/theme";

export default function SharePage() {
  const [draft, setDraft] = useState(undefined);
  useEffect(() => {
    const read = () => setDraft(decodeDraft(location.hash.slice(1)));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  if (draft === undefined) return null;
  return (
    <main className="page-enter" style={{maxWidth:640,margin:"0 auto",padding:20,fontFamily:"'Segoe UI',sans-serif"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,marginBottom:16}}>
        <h1 style={{margin:0,fontSize:20}}>{draft ? draft.t || "ดราฟต์" : "ลิงก์ดราฟต์ไม่ถูกต้อง"}</h1>
        <ThemeToggle/>
      </div>
      {draft && (
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          {[["BLUE",C.blue,draft.bb,draft.bp],["RED",C.red,draft.rb,draft.rp]].map(([label,color,bans,picks])=>(
            <section key={label} style={{background:C.bgPanel,border:`1px solid ${C.border}`,borderTop:`3px solid ${color}`,borderRadius:12,padding:12}}>
              <h2 style={{margin:"0 0 10px",fontSize:14,color}}>{label}</h2>
              {[["PICK",picks,1],["BAN",bans,0.55]].map(([kind,list,opacity])=>(
                <div key={kind} style={{marginBottom:12}}>
                  <div style={{fontSize:11,color:C.textMuted,marginBottom:6}}>{kind}</div>
                  <div style={{display:"flex",flexDirection:"column",gap:6,opacity}}>
                    {list.map((n,i)=> n ? <HeroChip key={i} name={n} size={32}/> : <span key={i} style={{color:C.textMuted}}>—</span>)}
                  </div>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
