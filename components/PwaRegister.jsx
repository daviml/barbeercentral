"use client";
/* Registra o service worker (PWA). Guarda o evento de instalacao em
   window.__deferredInstall e marca body.can-install para os temas
   mostrarem o botao "Instalar app". */
import { useEffect } from "react";

export default function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    function onPrompt(e) {
      e.preventDefault();
      window.__deferredInstall = e;
      document.body.classList.add("can-install");
      window.dispatchEvent(new Event("acelera:can-install"));
    }
    function onInstalled() {
      window.__deferredInstall = null;
      document.body.classList.remove("can-install");
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  return null;
}
