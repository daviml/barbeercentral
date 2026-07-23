/* RAIZ "/" — app do cliente ATIVO (producao, 1 deploy por cliente).
   O cliente ativo vem de NEXT_PUBLIC_CLIENTE_SLUG.
   Renderiza no modo definido pelo proprio cliente.config.json:
   em producao (modo:"producao") NAO mostra a barra de troca. */
import { loadConfig, mostrarSeletor, resolveEstilo } from "@/lib/config";
import { assetUrl } from "@/lib/paths";
import SiteRenderer from "@/components/SiteRenderer";

const SLUG = process.env.NEXT_PUBLIC_CLIENTE_SLUG || "barbearia-central";

export async function generateMetadata() {
  const config = loadConfig(SLUG);
  if (!config) return { title: "Configure NEXT_PUBLIC_CLIENTE_SLUG" };
  const seo = config.seo || {};
  const marca = config.marca || {};
  const titulo = seo.title || marca.nome || "Agendamento";
  const ogImg = seo.dominio && seo.ogImage ? seo.dominio + assetUrl(config.slug, seo.ogImage) : undefined;
  return {
    metadataBase: seo.dominio ? new URL(seo.dominio) : undefined,
    title: titulo,
    description: seo.description,
    alternates: seo.dominio ? { canonical: seo.dominio } : undefined,
    openGraph: {
      siteName: marca.nome,
      title: titulo,
      description: seo.description,
      url: seo.dominio,
      type: "website",
      locale: "pt_BR",
      images: ogImg ? [{ url: ogImg, width: 1200, height: 630, alt: titulo }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: titulo,
      description: seo.description,
      images: ogImg ? [ogImg] : [],
    },
  };
}

export default function Home({ searchParams }) {
  const config = loadConfig(SLUG);
  if (!config) {
    return (
      <main style={{ padding: 40, fontFamily: "system-ui", color: "#f4f4f7", background: "#0b0b0d", minHeight: "100vh" }}>
        <h1>Nenhum cliente ativo</h1>
        <p>Defina <code>NEXT_PUBLIC_CLIENTE_SLUG</code> apontando para uma pasta em <code>/clientes</code>.</p>
        <p>Ou pré-visualize um cliente em <code>/demo/&lt;slug&gt;</code>.</p>
      </main>
    );
  }
  const barra = mostrarSeletor(config);
  const estilo = resolveEstilo(config, searchParams && searchParams.estilo, barra);
  return <SiteRenderer config={config} estilo={estilo} mostrarBarra={barra} />;
}
