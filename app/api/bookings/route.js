/* ============================================================
   API de agendamentos (Next.js App Router — Route Handler).
   Portada da funcao serverless dos templates originais.
   Grava num JSON no proprio repo do GitHub (via token em env).
   Se GITHUB_TOKEN/REPO nao existirem, o cliente cai em modo
   demonstracao (localStorage) — esta rota so serve producao.

   Env (Vercel):
     GITHUB_TOKEN   (obrigatorio) token fine-grained Contents: RW
     GITHUB_REPO    (obrigatorio) "usuario/repositorio"
     GITHUB_BRANCH  (opcional)    padrao "bookings-data"
     BOOKINGS_PATH  (opcional)    padrao "bookings.json"
     ADMIN_PASSWORD (opcional)    padrao "1234" — senha para remover
   ============================================================ */

export const dynamic = "force-dynamic";

const GH_API = "https://api.github.com";

function config() {
  return {
    token: process.env.GITHUB_TOKEN,
    repo: process.env.GITHUB_REPO,
    branch: process.env.GITHUB_BRANCH || "bookings-data",
    path: process.env.BOOKINGS_PATH || "bookings.json",
    adminPassword: process.env.ADMIN_PASSWORD || "1234",
  };
}

function ghHeaders(token) {
  return {
    Authorization: "Bearer " + token,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "acelera-agendamento-app",
  };
}

async function readBookings(cfg) {
  const url =
    GH_API + "/repos/" + cfg.repo + "/contents/" + encodeURIComponent(cfg.path) +
    "?ref=" + encodeURIComponent(cfg.branch) + "&_=" + Date.now();
  const res = await fetch(url, { headers: ghHeaders(cfg.token), cache: "no-store" });
  if (res.status === 404) return { list: [], sha: null };
  if (!res.ok) throw new Error("GitHub read " + res.status + ": " + (await res.text()));
  const data = await res.json();
  const content = Buffer.from(data.content, "base64").toString("utf8");
  let parsed;
  try { parsed = JSON.parse(content); } catch (_e) { parsed = { bookings: [] }; }
  return { list: Array.isArray(parsed.bookings) ? parsed.bookings : [], sha: data.sha };
}

async function writeBookings(cfg, list, sha, message) {
  const url = GH_API + "/repos/" + cfg.repo + "/contents/" + encodeURIComponent(cfg.path);
  const body = {
    message,
    content: Buffer.from(JSON.stringify({ bookings: list }, null, 2), "utf8").toString("base64"),
    branch: cfg.branch,
  };
  if (sha) body.sha = sha;
  return fetch(url, { method: "PUT", headers: ghHeaders(cfg.token), body: JSON.stringify(body) });
}

function sanitize(str, max) {
  return String(str == null ? "" : str).replace(/[\x00-\x1F\x7F]/g, "").trim().slice(0, max || 120);
}
function onlyDigits(str) { return String(str == null ? "" : str).replace(/\D/g, ""); }
function isValidDate(d) { return /^\d{4}-\d{2}-\d{2}$/.test(d); }
function isValidTime(t) { return /^\d{2}:\d{2}$/.test(t); }
function makeId() { return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7); }

async function commitWithRetry(cfg, transform, message) {
  let lastErr = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    const current = await readBookings(cfg);
    const result = transform(current.list);
    if (result.error) return { error: result.error, status: result.status || 400 };
    const res = await writeBookings(cfg, result.list, current.sha, message);
    if (res.ok) return { list: result.list, created: result.created };
    if (res.status === 409) { lastErr = "conflito de escrita"; continue; }
    return { error: "GitHub write " + res.status + ": " + (await res.text()), status: 502 };
  }
  return { error: "Não foi possível gravar após várias tentativas: " + lastErr, status: 409 };
}

function json(status, obj) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store, max-age=0" },
  });
}

function missingConfig(cfg) { return !cfg.token || !cfg.repo; }

export async function GET() {
  const cfg = config();
  if (missingConfig(cfg)) return json(500, { error: "Configuração ausente: defina GITHUB_TOKEN e GITHUB_REPO." });
  try {
    const listed = await readBookings(cfg);
    return json(200, { bookings: listed.list });
  } catch (err) {
    return json(500, { error: "Erro interno: " + (err && err.message ? err.message : err) });
  }
}

export async function POST(req) {
  const cfg = config();
  if (missingConfig(cfg)) return json(500, { error: "Configuração ausente: defina GITHUB_TOKEN e GITHUB_REPO." });
  try {
    const b = await req.json().catch(() => ({}));
    const date = sanitize(b.date, 10);
    const time = sanitize(b.time, 5);
    const name = sanitize(b.name, 80);
    const phone = onlyDigits(b.phone).slice(0, 15);
    const service = sanitize(b.service, 80);
    const barber = sanitize(b.barber, 40);

    if (!isValidDate(date) || !isValidTime(time)) return json(400, { error: "Data ou horário inválido." });
    if (name.length < 2) return json(400, { error: "Informe seu nome." });
    if (phone.length < 10) return json(400, { error: "Informe um WhatsApp válido com DDD." });

    const outcome = await commitWithRetry(
      cfg,
      (list) => {
        const taken = list.some((x) => x.date === date && x.time === time && (x.barber || "") === barber);
        if (taken) return { error: "Esse horário acabou de ser reservado. Escolha outro.", status: 409 };
        const booking = { id: makeId(), date, time, name, phone, service: service || "Serviço", barber, createdAt: new Date().toISOString() };
        return { list: list.concat([booking]), created: booking };
      },
      "Agendamento: " + name + " com " + (barber || "-") + " em " + date + " " + time
    );

    if (outcome.error) return json(outcome.status || 400, { error: outcome.error });
    return json(201, { booking: outcome.created });
  } catch (err) {
    return json(500, { error: "Erro interno: " + (err && err.message ? err.message : err) });
  }
}

export async function DELETE(req) {
  const cfg = config();
  if (missingConfig(cfg)) return json(500, { error: "Configuração ausente: defina GITHUB_TOKEN e GITHUB_REPO." });
  try {
    const db = await req.json().catch(() => ({}));
    const id = sanitize(db.id, 40);
    const password = String(db.password == null ? "" : db.password);
    if (password !== cfg.adminPassword) return json(401, { error: "Senha incorreta." });
    if (!id) return json(400, { error: "id ausente." });

    const del = await commitWithRetry(cfg, (list) => ({ list: list.filter((x) => x.id !== id) }), "Remover agendamento " + id);
    if (del.error) return json(del.status || 400, { error: del.error });
    return json(200, { ok: true });
  } catch (err) {
    return json(500, { error: "Erro interno: " + (err && err.message ? err.message : err) });
  }
}
