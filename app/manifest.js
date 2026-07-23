/* Manifest do PWA (dinamico). Reflete o cliente ATIVO na raiz "/"
   (NEXT_PUBLIC_CLIENTE_SLUG). E o app instalavel de producao. */
import { loadConfig } from "@/lib/config";

export default function manifest() {
  const slug = process.env.NEXT_PUBLIC_CLIENTE_SLUG || "barbearia-central";
  const cfg = loadConfig(slug) || {};
  const marca = cfg.marca || {};
  const cores = cfg.cores || {};
  const base = "/clientes/" + slug + "/assets/icons/icon.svg";
  const nome = marca.nome || "Agendamento";

  return {
    name: nome,
    short_name: marca.nomeCurto || nome,
    description: (cfg.seo && cfg.seo.description) || (nome + " — agende online."),
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0b0b0d",
    theme_color: cores.primary || "#0b0b0d",
    icons: [
      { src: base, sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: base, sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
    shortcuts: [{ name: "Agendar horário", short_name: "Agendar", url: "/?estilo=" + (cfg.temaPadrao || "classico") }],
  };
}
