/* ============================================================
   Carregamento do cliente.config.json (SERVIDOR).
   Le /clientes/<slug>/cliente.config.json em tempo de request.
   ============================================================ */
import fs from "fs";
import path from "path";

export function clientesDir() {
  return path.join(process.cwd(), "clientes");
}

export function loadConfig(slug) {
  try {
    const file = path.join(clientesDir(), slug, "cliente.config.json");
    const raw = fs.readFileSync(file, "utf8");
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

export function listSlugs() {
  try {
    return fs
      .readdirSync(clientesDir(), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
  } catch (e) {
    return [];
  }
}

/* A barra de troca aparece? Override explicito vence; senao (modo === "preview"). */
export function mostrarSeletor(config) {
  if (config && typeof config.mostrarSeletorTema === "boolean") return config.mostrarSeletorTema;
  return (config && config.modo) === "preview";
}

const ESTILOS = ["classico", "clean"];

/* Estilo efetivo. A query so troca quando o seletor esta ativo (preview);
   em producao o app fica travado no temaPadrao. */
export function resolveEstilo(config, queryEstilo, seletorAtivo) {
  const padrao = ESTILOS.indexOf(config && config.temaPadrao) !== -1 ? config.temaPadrao : "classico";
  if (seletorAtivo && ESTILOS.indexOf(queryEstilo) !== -1) return queryEstilo;
  return padrao;
}

export { ESTILOS };
