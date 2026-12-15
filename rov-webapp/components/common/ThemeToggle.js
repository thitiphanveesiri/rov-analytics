"use client";
import { Sun, Moon } from "lucide-react";
import { C } from "@/lib/theme";

export function ThemeToggle({ style }) {
  function toggle() {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
  }
  // ไอคอนสลับด้วย CSS (ดู globals.css) จึงไม่มี state ที่ทำให้ SSR ไม่ตรงกับ client
  return (
    <button type="button" onClick={toggle} aria-label="สลับโหมดสว่าง/มืด" title="สลับโหมดสว่าง/มืด"
      style={{background:"transparent",border:`1px solid ${C.border}`,color:C.textMain,borderRadius:8,
        minWidth:44,minHeight:44,cursor:"pointer",display:"grid",placeItems:"center",...style}}>
      <Sun className="on-dark" size={18}/><Moon className="on-light" size={18}/>
    </button>
  );
}
