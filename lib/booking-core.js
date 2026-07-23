/* ============================================================
   CORE do agendamento — funcoes PURAS (sem React, sem window).
   Compartilhado pelos dois temas via o hook useBooking.
   Portado da logica identica dos dois templates originais.
   ============================================================ */
import { assetUrl } from "./paths";

export const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export const DIAS_MINI = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export const DIAS_LONGOS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
export const MESES_LONGOS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export function pad(n) { return n < 10 ? "0" + n : "" + n; }

export function dateKey(d) {
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}
export function hojeKey() { return dateKey(new Date()); }

export function formatarDataLonga(key) {
  const p = key.split("-");
  const d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  return DIAS_SEMANA[d.getDay()] + ", " + Number(p[2]) + " de " + MESES[Number(p[1]) - 1];
}
export function formatarDataAgenda(key) {
  const p = key.split("-");
  const d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  return DIAS_LONGOS[d.getDay()] + ", " + Number(p[2]) + " de " + MESES_LONGOS[Number(p[1]) - 1];
}

export function formatarTelefone(v) {
  const d = String(v || "").replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
  if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
  return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
}

export function waUrl(phone) {
  const p = String(phone || "").replace(/\D/g, "");
  return "https://wa.me/" + (p.length > 11 ? p : "55" + p);
}

/* ------------------------------------------------------------
   Normaliza o cliente.config.json para o formato que o motor
   de agendamento consome. Resolve fotos para URLs de assets.
   ------------------------------------------------------------ */
export function normalizeConfig(config) {
  const slug = config.slug;
  const servicosDefault = (config.servicos || []).map((s) => ({
    nome: s.nome, icone: s.icone || "•", preco: s.preco, duracao: s.duracao, categoria: s.categoria || "Serviços",
  }));

  const profissionais = (config.profissionais || []).map((p) => ({
    id: p.id,
    nome: p.nome,
    sub: p.sub || "",
    foto: assetUrl(slug, p.foto),
    servicos: p.servicos && p.servicos.length ? p.servicos : servicosDefault,
  }));

  const h = config.horarios || {};
  return {
    slug,
    servicosDefault,
    profissionais,
    whatsapp: (config.contato && config.contato.whatsapp) || "",
    instagramUrl: (config.contato && config.contato.instagramUrl) || "#",
    senhaAdmin: (config.admin && config.admin.senha) || "1234",
    demoKey: (config.deploy && config.deploy.demoKey) || (slug + "_demo"),
    diasAbertos: h.diasAbertos || [1, 2, 3, 4, 5, 6],
    horaAbre: h.horaAbre != null ? h.horaAbre : 9,
    horaFecha: h.horaFecha != null ? h.horaFecha : 19,
    horaFechaSab: h.horaFechaSab != null ? h.horaFechaSab : null,
    duracaoMin: h.duracaoMin != null ? h.duracaoMin : 60,
    mesesAFrente: h.mesesAFrente != null ? h.mesesAFrente : 2,
  };
}

export function nomeBarbeiro(nc, id) {
  const b = nc.profissionais.find((x) => x.id === id);
  return b ? b.nome : (id || "");
}
export function fotoBarbeiro(nc, id) {
  const b = nc.profissionais.find((x) => x.id === id);
  return b ? b.foto : (nc.profissionais[0] && nc.profissionais[0].foto) || "";
}
export function servicosDoBarbeiro(nc, id) {
  const b = nc.profissionais.find((x) => x.id === id);
  return b ? b.servicos : nc.servicosDefault;
}

/* ---------- Calendario ---------- */
export function mesIndex(ano, mes) { return ano * 12 + mes; }

export function limitesMeses(mesesAFrente) {
  const base = new Date();
  const min = mesIndex(base.getFullYear(), base.getMonth());
  return { min, max: min + mesesAFrente };
}

// Devolve as celulas do mes (inclui vazios de alinhamento como {vazio:true}).
export function construirGrade(ano, mes, diasAbertos, selectedKey) {
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const cells = [];
  const inicioSemana = new Date(ano, mes, 1).getDay();
  const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  for (let i = 0; i < inicioSemana; i++) cells.push({ vazio: true, key: "v" + i });
  for (let dia = 1; dia <= diasNoMes; dia++) {
    const d = new Date(ano, mes, dia);
    const key = dateKey(d);
    const fechado = diasAbertos.indexOf(d.getDay()) === -1;
    const passado = d < hoje;
    cells.push({
      dia, key,
      fechado, passado,
      disabled: fechado || passado,
      hoje: key === hojeKey(),
      active: key === selectedKey,
    });
  }
  return cells;
}

export function horaFechaDoDia(key, horaFecha, horaFechaSab) {
  if (!key) return horaFecha;
  const p = key.split("-");
  const d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  if (d.getDay() === 6 && horaFechaSab != null) return horaFechaSab;
  return horaFecha;
}

// Lista de horarios (slot FIXO de duracaoMin) para o dia selecionado.
export function horariosDoDia(dataKey, nc) {
  const horas = [];
  const fecha = horaFechaDoDia(dataKey, nc.horaFecha, nc.horaFechaSab);
  for (let h = nc.horaAbre; h < fecha; h += nc.duracaoMin / 60) {
    horas.push(pad(Math.floor(h)) + ":" + pad((h % 1) * 60));
  }
  return horas;
}

export function slotOcupado(bookings, data, hora, barber) {
  return bookings.some((b) => b.date === data && b.time === hora && b.barber === barber);
}

export function bookingsDoDia(bookings, key) {
  return bookings
    .filter((b) => b.date === key)
    .sort((a, c) => (a.time < c.time ? -1 : a.time > c.time ? 1 : 0));
}

/* Mensagem de confirmacao pro WhatsApp (api.whatsapp.com preserva emoji). */
export function confirmWhatsUrl(booking, whatsapp, nomeProf) {
  const E = {
    barber: String.fromCodePoint(0x1f488), cal: String.fromCodePoint(0x1f4c5),
    clock: String.fromCodePoint(0x23f0), scissors: String.fromCodePoint(0x2702, 0xfe0f),
    pray: String.fromCodePoint(0x1f64f), person: String.fromCodePoint(0x1f464),
  };
  const texto =
    "Olá! Acabei de agendar pelo app " + E.barber + "\n\n" +
    E.scissors + " " + booking.service + "\n" +
    E.barber + " Profissional: " + nomeProf + "\n" +
    E.cal + " " + formatarDataLonga(booking.date) + "\n" +
    E.clock + " " + booking.time + "\n" +
    E.person + " Cliente: " + booking.name + "\n\n" +
    "Pode confirmar pra mim? " + E.pray;
  return "https://api.whatsapp.com/send?phone=" + whatsapp + "&text=" + encodeURIComponent(texto);
}
