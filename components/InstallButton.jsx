"use client";
/* Botao "Instalar app" — aparece so quando o navegador permite instalar.
   Cada tema passa sua propria className/label. */
import { useEffect, useState } from "react";

export default function InstallButton({ className, children }) {
  const [pode, setPode] = useState(false);

  useEffect(() => {
    if (window.__deferredInstall) setPode(true);
    const on = () => setPode(!!window.__deferredInstall);
    window.addEventListener("acelera:can-install", on);
    window.addEventListener("appinstalled", () => setPode(false));
    return () => window.removeEventListener("acelera:can-install", on);
  }, []);

  if (!pode) return null;

  async function instalar() {
    const dp = window.__deferredInstall;
    if (!dp) return;
    dp.prompt();
    try { await dp.userChoice; } catch (e) {}
    window.__deferredInstall = null;
    setPode(false);
  }

  return (
    <button type="button" className={className} onClick={instalar}>
      {children || "📲 Instalar app"}
    </button>
  );
}
