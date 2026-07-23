/* Escolhe qual TEMA renderizar (mesmo config) e, na previa,
   mostra a barra de troca de estilo. Server component. */
import ThemeSwitchBar from "./ThemeSwitchBar";
import ClassicoApp from "@/themes/classico/ClassicoApp";
import CleanApp from "@/themes/clean/CleanApp";

export default function SiteRenderer({ config, estilo, mostrarBarra }) {
  const Theme = estilo === "clean" ? CleanApp : ClassicoApp;
  return (
    <>
      {mostrarBarra && <ThemeSwitchBar estiloAtual={estilo} marca={config.marca && config.marca.nome} />}
      <Theme config={config} />
    </>
  );
}
