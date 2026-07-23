/* Rota de PREVIA: /demo/[slug]
   Carrega o cliente.config.json do slug e renderiza o tema resolvido,
   com a barra de troca quando o modo for "preview". */
import { notFound } from "next/navigation";
import { loadConfig, mostrarSeletor, resolveEstilo } from "@/lib/config";
import { assetUrl } from "@/lib/paths";
import SiteRenderer from "@/components/SiteRenderer";

export async function generateMetadata({ params }) {
  const config = loadConfig(params.slug);
  if (!config) return { title: "Cliente não encontrado" };
  const seo = config.seo || {};
  const marca = config.marca || {};
  const titulo = seo.title || marca.nome || "Agendamento";
  const ogImg = seo.dominio && seo.ogImage ? seo.dominio + assetUrl(config.slug, seo.ogImage) : undefined;
  return {
    title: titulo,
    description: seo.description,
    alternates: seo.dominio ? { canonical: seo.dominio } : undefined,
    openGraph: {
      siteName: marca.nome, title: titulo, description: seo.description,
      url: seo.dominio, type: "website", locale: "pt_BR",
      images: ogImg ? [{ url: ogImg, width: 1200, height: 630 }] : [],
    },
  };
}

export default function DemoPage({ params, searchParams }) {
  const config = loadConfig(params.slug);
  if (!config) notFound();
  const barra = mostrarSeletor(config);
  const estilo = resolveEstilo(config, searchParams && searchParams.estilo, barra);
  return <SiteRenderer config={config} estilo={estilo} mostrarBarra={barra} />;
}
