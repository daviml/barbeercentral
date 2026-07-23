/* Helpers de caminho de assets — puros, usaveis no servidor e no cliente.
   Assets de cada cliente vivem em /public/clientes/<slug>/assets/<arquivo>. */

export function assetUrl(slug, file) {
  if (!file) return "";
  // Ja e uma URL absoluta ou caminho pronto? devolve como veio.
  if (/^(https?:)?\/\//.test(file) || file.startsWith("/")) return file;
  return "/clientes/" + slug + "/assets/" + file;
}

export function iconUrl(slug, file) {
  if (!file) return "";
  if (/^(https?:)?\/\//.test(file) || file.startsWith("/")) return file;
  return "/clientes/" + slug + "/assets/icons/" + file;
}
