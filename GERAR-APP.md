# GERAR-APP — do template ao app do cliente

Este repositório é **um único template config-driven** que renderiza **dois temas
visuais** (Clássico e Clean) a partir do **mesmo** `cliente.config.json`.

> **Ideia central:** cada cliente é **um arquivo** (`cliente.config.json`) + **uma
> pasta de assets**. Os dois temas leem esse mesmo arquivo. Cliente novo = preencher
> o config + colocar as imagens → os dois designs renderizam. Você **não edita código**.

---

## 0. Como rodar

```bash
npm install
npm run dev
```

Abra:
- **Prévia (escolher estilo):** `http://localhost:3000/demo/barbearia-exemplo`
- **Raiz (app do cliente ativo):** `http://localhost:3000/`

Alterna o estilo pela barra do topo **ou** por query: `?estilo=classico` / `?estilo=clean`.

---

## 1. Estrutura do projeto

```
clientes/<slug>/cliente.config.json     ← FONTE DA VERDADE (dados do cliente)
public/clientes/<slug>/assets/          ← imagens do cliente (logo, hero, galeria, fotos…)
public/clientes/<slug>/assets/icons/    ← ícone do PWA (icon.svg)

lib/                 ← CORE compartilhado (mesma lógica p/ os 2 temas)
  config.js            carrega o cliente.config.json (servidor)
  booking-core.js      funções puras: calendário, horários, slots, formatação
  use-booking.js       hook React com TODO o estado/ações do agendamento
  api-client.js        fala com /api/bookings; fallback demo (localStorage)
  paths.js             monta URLs de assets

themes/classico/     ← SÓ A VIEW muda por tema
themes/clean/

components/          ← SiteRenderer, ThemeSwitchBar (barra da prévia), PWA
app/
  demo/[slug]/page   ← rota de PRÉVIA (barra de troca quando modo = preview)
  page.jsx           ← RAIZ "/" = cliente ativo (produção)
  api/bookings/route ← API de agendamentos (grava no GitHub via token)
  manifest.js        ← manifest do PWA (do cliente ativo)
```

> **Dados/lógica são compartilhados; só a VIEW muda por tema.** O schema do config é
> **idêntico** para os dois temas. Se um campo existe, os dois sabem usá-lo.

---

## 2. Adicionar um cliente novo (passo a passo)

1. **Crie a pasta do config:** `clientes/<slug>/` e copie o `cliente.config.json` do
   `barbearia-exemplo` como ponto de partida.
2. **Crie a pasta de assets:** `public/clientes/<slug>/assets/` (e `.../assets/icons/`).
3. **Preencha o `cliente.config.json`** com os dados do cliente (veja o dicionário na
   seção 4). Campos que começam com `_` são comentários e são ignorados.
4. **Coloque as imagens** em `public/clientes/<slug>/assets/` com os **mesmos nomes**
   que você referenciou no config (`marca.logo`, `hero.imagens[]`, `galeria[]`,
   `profissionais[].foto`, `sobre.imagem`, `seo.ogImage`) e o `icons/icon.svg`.
5. **Pré-visualize:** acesse `http://localhost:3000/demo/<slug>` → os **dois temas**
   já renderizam. Use a barra do topo para alternar e mostrar ao cliente.

Pronto. Nenhum código foi tocado.

### Imagens (nomes livres — você escolhe no config)
Diferente do template antigo, aqui **os nomes vêm do config** (não são fixos). Sugestão
de proporção:

| Campo no config | Uso | Proporção sugerida |
|---|---|---|
| `marca.logo` | Header/footer (fica redondo) | 1:1 |
| `hero.imagens[]` | Capa (Clássico usa a 1ª; Clean faz carrossel) | ~16:10 |
| `sobre.imagem` | Seção "Sobre" | ~4:3 |
| `galeria[]` | Galeria | 3:4 (retrato) |
| `profissionais[].foto` | Foto de cada profissional (fica redondo) | 1:1 |
| `seo.ogImage` | Compartilhamento (link no WhatsApp) | 1200×630 |
| `assets/icons/icon.svg` | Ícone do PWA | 1:1 (arte centralizada) |

---

## 3. Os DOIS modos de geração

O comportamento é controlado por **dois campos** no config:

- `modo`: `"preview"` ou `"producao"` (**mestre**).
- `mostrarSeletorTema`: `true`/`false` (**override opcional**). Se ausente, vale
  `modo === "preview"`.

### Caso A — Mostrar os DOIS estilos pro cliente escolher
```jsonc
{ "modo": "preview", "temaPadrao": "classico" }   // mostrarSeletorTema pode ficar de fora
```
- A **barra de troca** aparece no topo (`[ Clássico ] [ Clean ]`).
- Funciona também por query: `?estilo=classico` / `?estilo=clean`.
- Envie ao cliente o link `…/demo/<slug>` para ele decidir.

### Caso B — Entregar SÓ UM estilo (produção, app limpo)
```jsonc
{ "modo": "producao", "temaPadrao": "clean" }     // ou "classico"
```
- **Sem barra de troca.** O app renderiza só o `temaPadrao`.
- A query `?estilo=…` é **ignorada** (o app fica travado no estilo escolhido).
- É a entrega final: single-theme, limpo, sem botão de trocar estilo.

### Caso C — Prévia de UM estilo só (sem barra, mas ainda é prévia)
```jsonc
{ "modo": "preview", "mostrarSeletorTema": false, "temaPadrao": "classico" }
```
- Mostra um estilo só, sem a barra — útil pra mandar uma prévia "fechada".

> **Fixar o tema pra produção = trocar 1 linha no config** (`modo:"producao"` +
> `temaPadrao`). Sem tocar em código, sem remover componentes.

---

## 4. Dicionário do `cliente.config.json`

| Campo | O que é |
|---|---|
| `slug` | Identificador (igual ao nome da pasta em `clientes/`). |
| `modo` | `"preview"` (mostra 2 temas + barra) ou `"producao"` (só o `temaPadrao`). |
| `temaPadrao` | `"classico"` ou `"clean"`. Estilo inicial / o único em produção. |
| `mostrarSeletorTema` | Override opcional da barra. Default = `modo === "preview"`. |
| `marca` | `nome`, `nomeCurto`, `destaque` (palavra em dourado no Clássico), `slogan`, `cidade`, `uf`, `logo`. |
| `cores` | `primary` (acento), `secundaria`, `primaryRgb` (mesma cor em R,G,B). |
| `hero` | `kicker`, `titulo`, `destaqueTitulo`, `subtitulo`, `imagens[]`. |
| `sobre` | `titulo`, `texto`, `imagem`, `bullets[]`. |
| `nota` | `estrelas`, `avaliacoes` (badges + prova social). |
| `provaSocial` | `seguidoresInstagram`, `anosDeCasa`. |
| `servicos[]` | `nome`, `icone` (emoji), `preco` (**texto**), `duracao` (min, exibida), `categoria`. |
| `profissionais[]` | `id` (**estável, não trocar**), `nome`, `sub`, `foto`, `servicos` (`null` = usa a tabela geral). |
| `galeria[]` | Lista de nomes de imagem. |
| `horarios` | `diasAbertos` (0=Dom…6=Sáb), `horaAbre`, `horaFecha`, `horaFechaSab`, `duracaoMin`, `mesesAFrente`, `textoSemanal`, `textoSabado`. |
| `contato` | `whatsapp` (só dígitos, com 55), `instagramHandle`, `instagramUrl`, `endereco{rua,bairro,cidade,uf,cep,mapsEmbed,mapsLink}`. |
| `toggles` | `mostrarGaleria`, `mostrarSobre`, `mostrarMapa`, `mostrarProvaSocial`, `mostrarInstagramFloat`. |
| `admin.senha` | **APENAS default de demonstração.** Em produção use `ADMIN_PASSWORD` (env). |
| `seo` | `dominio`, `title`, `description`, `ogImage`. |
| `deploy` | `cacheName`, `demoKey` (namespace do modo demo no localStorage). |

### Preço é TEXTO (de propósito)
`servicos[].preco` é texto ("R$ 40,00", "a partir de R$ 160", "consultar"), porque
salão tem preço variável. `servicos[].duracao` é **só exibição**.

### Duração do slot é FIXA
O calendário gera horários de `horaAbre` a `horaFecha` em passos de
`horarios.duracaoMin` (ex.: 1h em 1h). Cada slot `(dia, hora, profissional)` = 1
agendamento, **independente do serviço**. O `servicos[].duracao` aparece no card mas
**não** bloqueia a grade. *(Bloqueio por duração real do serviço — combo de 60min
ocupar 2 slots — é um upgrade futuro; hoje é slot fixo, como nos templates de origem.)*

---

## 5. Requisitos preservados (o que já existia continua existindo)

- **PWA instalável** — `app/manifest.js` (dinâmico, do cliente ativo) + `public/sw.js`
  + botão "Instalar app" nos dois temas (aparece quando o navegador permite).
- **Painel do dono protegido por senha** — Clássico: modal `🔒 Gerenciar`; Clean: view
  "Área do profissional" (acesso pelo drawer/rodapé, **fora** do tabbar).
- **Confirmação via WhatsApp** — após agendar, abre mensagem pronta em `api.whatsapp.com`
  (preserva emoji).
- **Seções de marketing/SEO** — tabela de serviços, galeria, sobre, localização/mapa —
  redesenhadas por tema, **todas vindas do config** (SSR → bom p/ Google).
- **Tema Clean** — footer nav (Início · Agendar · Contato), agendamento em etapas
  horizontais (troca de "tela" por etapa), confirmação e painel do dono polidos,
  "Agendar" em destaque (FAB no footer), acesso do dono por rota discreta + senha.

---

## 6. Publicar em produção (1 deploy por cliente)

Cada cliente final é **um deploy próprio** (Vercel) com **sua branch de dados**.

1. `modo: "producao"` + `temaPadrao` no `cliente.config.json`.
2. Environment Variables na Vercel (ver `.env.example`):
   - `NEXT_PUBLIC_CLIENTE_SLUG` = o slug do cliente (a raiz `/` renderiza ele).
   - `GITHUB_TOKEN`, `GITHUB_REPO`, `GITHUB_BRANCH`, `BOOKINGS_PATH` — agendamento real.
   - `ADMIN_PASSWORD` — **senha real do painel do dono** (tem prioridade sobre
     `admin.senha` do config). **Nunca** commite a senha real no JSON.
3. Deploy. O `/` já é o app do cliente, single-theme, PWA instalável.

> **Sem `GITHUB_TOKEN`/`GITHUB_REPO`**, o app funciona em **modo demonstração**
> (salva no `localStorage` do navegador) — ótimo pra apresentar, não persiste de verdade.

### Segurança da senha
- `admin.senha` no config = **PIN de visualização** da agenda (fica no repo, então use
  um código simples, **não** um segredo).
- A **remoção** de agendamentos é validada no servidor contra `ADMIN_PASSWORD` (env) —
  essa é a proteção real. Mantenha o segredo só na env.

---

## 7. Checklist antes de entregar

- [ ] `clientes/<slug>/cliente.config.json` preenchido (sem `Barbearia Exemplo`, `Sua Cidade`, `5599999999999` sobrando).
- [ ] Imagens em `public/clientes/<slug>/assets/` com os nomes do config + `icons/icon.svg`.
- [ ] Prévia OK nos dois temas em `/demo/<slug>` (fluxo de agendar ponta a ponta).
- [ ] `whatsapp` só dígitos com 55; `mapsEmbed`/`mapsLink` corretos.
- [ ] `seo.dominio` = domínio real (canonical + Open Graph).
- [ ] Para entregar: `modo: "producao"` + `temaPadrao` definidos.
- [ ] Vercel: `NEXT_PUBLIC_CLIENTE_SLUG`, token/repo/branch, `ADMIN_PASSWORD`.
