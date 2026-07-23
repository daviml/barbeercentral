# Acelera · App de Agendamento — Template Unificado (2 temas)

Um **único codebase** (Next.js, App Router) que gera apps de agendamento para
barbearia/salão. Cada cliente é definido por **um arquivo** (`cliente.config.json`) +
uma pasta de assets, e **dois temas visuais** consomem o **mesmo** config:

- **Clássico** — landing escura (preto & prata), página única, wizard vertical.
- **Clean** — app-shell claro (formato "celular"), views + tabbar (Início · Agendar ·
  Contato), wizard horizontal em etapas.

> Dados e lógica são **compartilhados**; só a **view** muda por tema. O schema do
> config é **idêntico** para os dois.

## Rodar

```bash
npm install
npm run dev
```

- Prévia (escolher estilo, com barra de troca): `http://localhost:3000/demo/barbearia-exemplo`
- Raiz (app do cliente ativo — produção): `http://localhost:3000/`
- Alternar estilo: barra do topo ou `?estilo=classico` / `?estilo=clean`.

## Como funciona

- `clientes/<slug>/cliente.config.json` — **fonte única da verdade**.
- `public/clientes/<slug>/assets/` — imagens do cliente.
- `lib/` — core compartilhado (agendamento, calendário, API, hook de estado).
- `themes/classico` e `themes/clean` — apenas a **view** de cada tema.
- `app/demo/[slug]` — rota de prévia (barra de troca no modo `preview`).
- `app/page.jsx` — raiz "/", renderiza o cliente ativo (`NEXT_PUBLIC_CLIENTE_SLUG`).

## Dois modos

- **Prévia:** `modo: "preview"` → mostra os 2 temas + barra de troca (cliente escolhe).
- **Produção:** `modo: "producao"` + `temaPadrao` → single-theme, **sem** barra.

Passo a passo completo (adicionar cliente, fixar tema, publicar, PWA, senha por env):
veja **[GERAR-APP.md](GERAR-APP.md)**.

## Requisitos preservados

PWA instalável · painel do dono protegido por senha · confirmação via WhatsApp ·
seções de marketing/SEO (SSR, config-driven) · API de agendamento (GitHub) com
fallback demo em `localStorage`.

> Dados default são **fictícios** (placeholder). Troque tudo antes de entregar.
