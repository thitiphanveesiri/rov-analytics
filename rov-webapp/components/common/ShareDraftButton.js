"use client";
import { useState } from "react";
import { Share2 } from "lucide-react";
import { C } from "@/lib/theme";
import { encodeDraft } from "@/lib/shareDraft";

export function ShareDraftButton({ draft }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = `${location.origin}/share#${encodeDraft(draft)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    } catch { window.prompt("คัดลอกลิงก์นี้", url); }
  }
  return (
    <button type="button" onClick={share}
      style={{display:"inline-flex",alignItems:"center",gap:6,background:C.bgCard,border:`1px solid ${C.border}`,
        color:C.textMuted,borderRadius:7,padding:"4px 12px",cursor:"pointer",fontSize:11,fontWeight:700}}>
      <Share2 size={13}/> <span aria-live="polite">{copied ? "คัดลอกลิงก์แล้ว" : "แชร์ดราฟต์"}</span>
    </button>
  );
}
