"use client";
/* Barra FIXA no topo (so na previa) para alternar Classico / Clean.
   Alterna por query ?estilo=classico|clean (o servidor re-renderiza
   o tema). Some completamente em producao (nao e renderizada). */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function ThemeSwitchBar({ estiloAtual, marca }) {
  const pathname = usePathname();

  useEffect(() => {
    document.body.classList.add("has-preview-bar");
    return () => document.body.classList.remove("has-preview-bar");
  }, []);

  const href = (e) => pathname + "?estilo=" + e;

  return (
    <div className="preview-bar">
      <span className="preview-bar__tag">Prévia Acelera</span>
      <span className="preview-bar__label">Estilo{marca ? <> · <b>{marca}</b></> : ""}:</span>
      <div className="preview-bar__switch">
        <Link href={href("classico")} scroll={false} prefetch={false}
          className={"preview-bar__opt" + (estiloAtual === "classico" ? " is-active" : "")}>Clássico</Link>
        <Link href={href("clean")} scroll={false} prefetch={false}
          className={"preview-bar__opt" + (estiloAtual === "clean" ? " is-active" : "")}>Clean</Link>
      </div>
      <span className="preview-bar__spacer"></span>
    </div>
  );
}
