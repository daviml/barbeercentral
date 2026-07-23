/* ============================================================
   Cliente da API de agendamentos (lado do navegador).
   Fala com /api/bookings; se a API nao responder (dev estatico,
   sem token na Vercel) cai em "modo demonstracao" no localStorage,
   com namespace por cliente (demoKey).
   ============================================================ */
const API = "/api/bookings";

function demoLoad(key) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : []; }
  catch (e) { return []; }
}
function demoSave(key, list) {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) {}
}
function makeId() {
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
}

// -> { bookings, demo }
export async function listar(demoKey) {
  try {
    const r = await fetch(API, { headers: { Accept: "application/json" }, cache: "no-store" });
    if (!r.ok) throw new Error("status " + r.status);
    const data = await r.json();
    return { bookings: Array.isArray(data.bookings) ? data.bookings : [], demo: false };
  } catch (e) {
    return { bookings: demoLoad(demoKey), demo: true };
  }
}

// -> { booking } | { error }, e sempre { demo }
export async function criar(demoKey, demo, payload) {
  if (!demo) {
    try {
      const r = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await r.json();
      if (!r.ok) return { error: data.error || "Falha ao agendar.", demo: false };
      return { booking: data.booking, demo: false };
    } catch (e) { /* caiu -> segue em demo */ }
  }
  const list = demoLoad(demoKey);
  if (list.some((b) => b.date === payload.date && b.time === payload.time && b.barber === payload.barber)) {
    return { error: "Esse horário acabou de ser reservado. Escolha outro.", demo: true };
  }
  const booking = { id: makeId(), ...payload, createdAt: new Date().toISOString() };
  list.push(booking);
  demoSave(demoKey, list);
  return { booking, demo: true };
}

// -> { ok:true } | { error }, e sempre { demo }
export async function remover(demoKey, demo, id, senha, senhaAdminDemo) {
  if (!demo) {
    try {
      const r = await fetch(API, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, password: senha }),
      });
      const data = await r.json();
      if (!r.ok) return { error: data.error || "Falha ao remover.", demo: false };
      return { ok: true, demo: false };
    } catch (e) { /* caiu -> demo */ }
  }
  if (senha !== senhaAdminDemo) return { error: "Senha incorreta.", demo: true };
  demoSave(demoKey, demoLoad(demoKey).filter((b) => b.id !== id));
  return { ok: true, demo: true };
}
