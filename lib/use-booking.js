"use client";
/* ============================================================
   useBooking(config) — ESTADO + ACOES do agendamento.
   E o unico ponto de logica; os dois temas (Classico e Clean)
   sao apenas VIEWS que consomem este hook.
   ============================================================ */
import { useCallback, useEffect, useMemo, useState } from "react";
import * as api from "./api-client";
import * as core from "./booking-core";

export function useBooking(config) {
  const nc = useMemo(() => core.normalizeConfig(config), [config]);

  const [bookings, setBookings] = useState([]);
  const [demo, setDemo] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [msg, setMsg] = useState({ text: "", tipo: null });

  const [barbeiro, setBarbeiroState] = useState(null);
  const [servicos, setServicos] = useState([]);
  const [data, setData] = useState(null);
  const [hora, setHora] = useState(null);
  const [nome, setNome] = useState("");
  const [whats, setWhatsState] = useState("");

  const now = new Date();
  const [calAno, setCalAno] = useState(now.getFullYear());
  const [calMes, setCalMes] = useState(now.getMonth());

  const [sucesso, setSucesso] = useState(null); // booking confirmado (abre modal)

  // ---- admin ----
  const [adminAuth, setAdminAuth] = useState(false);
  const [adminDia, setAdminDia] = useState(core.hojeKey());
  const [adminBarbeiro, setAdminBarbeiro] = useState(null);

  // ---- detalhe de slot ocupado ----
  const [detalheSlot, setDetalheSlot] = useState(null); // {date, hora, barber}
  const [detalheAuth, setDetalheAuth] = useState(false);

  /* ---------- carregar agendamentos ---------- */
  const recarregar = useCallback(async () => {
    const r = await api.listar(nc.demoKey);
    setBookings(r.bookings);
    setDemo(r.demo);
  }, [nc.demoKey]);

  useEffect(() => { recarregar(); }, [recarregar]);

  /* ---------- selecao ---------- */
  const escolherBarbeiro = useCallback((id) => {
    if (id !== barbeiro) { setServicos([]); setHora(null); }
    setBarbeiroState(id);
  }, [barbeiro]);

  const toggleServico = useCallback((snome) => {
    setServicos((prev) => (prev.indexOf(snome) === -1 ? prev.concat([snome]) : prev.filter((x) => x !== snome)));
  }, []);

  const selecionarData = useCallback((key) => { setData(key); setHora(null); }, []);
  const selecionarHora = useCallback((h) => { setHora(h); }, []);
  const setWhats = useCallback((v) => setWhatsState(core.formatarTelefone(v)), []);

  const mudarMes = useCallback((delta) => {
    const lim = core.limitesMeses(nc.mesesAFrente);
    const idx = core.mesIndex(calAno, calMes) + delta;
    if (idx < lim.min || idx > lim.max) return;
    setCalAno(Math.floor(idx / 12));
    setCalMes(idx % 12);
  }, [calAno, calMes, nc.mesesAFrente]);

  /* ---------- derivados ---------- */
  const temMultiplosProf = nc.profissionais.length > 1;
  const servicosVisiveis = useMemo(() => core.servicosDoBarbeiro(nc, barbeiro), [nc, barbeiro]);

  const grade = useMemo(
    () => core.construirGrade(calAno, calMes, nc.diasAbertos, data),
    [calAno, calMes, nc.diasAbertos, data]
  );
  const tituloMes = core.MESES_LONGOS[calMes] + " " + calAno;
  const limites = core.limitesMeses(nc.mesesAFrente);
  const curMes = core.mesIndex(calAno, calMes);
  const prevMesDisabled = curMes <= limites.min;
  const nextMesDisabled = curMes >= limites.max;

  const horarios = useMemo(() => {
    if (!data) return [];
    const agora = new Date();
    const ehHoje = data === core.hojeKey();
    return core.horariosDoDia(data, nc).map((h) => ({
      hora: h,
      ocupado: core.slotOcupado(bookings, data, h, barbeiro),
      passou: ehHoje && Number(h.slice(0, 2)) <= agora.getHours(),
      active: h === hora,
    }));
  }, [data, nc, bookings, barbeiro, hora]);

  const resumoCompleto = !!(barbeiro && servicos.length && data && hora);
  const podeConfirmar = resumoCompleto && nome.trim().length >= 2 && whats.replace(/\D/g, "").length >= 10 && !carregando;

  /* ---------- confirmar ---------- */
  const confirmar = useCallback(async () => {
    if (!resumoCompleto) return { error: "Complete o agendamento." };
    const nomeT = nome.trim();
    const whatsRaw = whats.replace(/\D/g, "");
    if (nomeT.length < 2) { setMsg({ text: "Digite seu nome.", tipo: "erro" }); return { error: "nome" }; }
    if (whatsRaw.length < 10) { setMsg({ text: "Digite um WhatsApp válido com DDD.", tipo: "erro" }); return { error: "whats" }; }

    setCarregando(true);
    setMsg({ text: "Confirmando seu horário...", tipo: "info" });
    const res = await api.criar(nc.demoKey, demo, {
      date: data, time: hora, name: nomeT, phone: whatsRaw,
      service: servicos.join(" + "), barber: barbeiro,
    });
    setCarregando(false);
    if (res.demo !== undefined) setDemo(res.demo);
    if (res.error) { setMsg({ text: res.error, tipo: "erro" }); await recarregar(); return { error: res.error }; }
    setMsg({ text: "", tipo: null });
    await recarregar();
    setHora(null);
    setSucesso(res.booking);
    return { ok: true, booking: res.booking };
  }, [resumoCompleto, nome, whats, nc.demoKey, demo, data, hora, servicos, barbeiro, recarregar]);

  const limparSucesso = useCallback((full) => {
    setSucesso(null);
    if (full) { setServicos([]); setData(null); setHora(null); setNome(""); setWhatsState(""); }
  }, []);

  /* ---------- admin / gate ---------- */
  const tentarLogin = useCallback((senha) => {
    if ((senha || "").trim() === nc.senhaAdmin) {
      setAdminAuth(true);
      setAdminDia(core.hojeKey());
      setAdminBarbeiro((prev) => prev || barbeiro || (nc.profissionais[0] && nc.profissionais[0].id) || null);
      return true;
    }
    return false;
  }, [nc.senhaAdmin, nc.profissionais, barbeiro]);

  const adminMudarDia = useCallback((delta) => {
    setAdminDia((cur) => {
      const p = (cur || core.hojeKey()).split("-");
      const d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
      d.setDate(d.getDate() + delta);
      return core.dateKey(d);
    });
  }, []);
  const adminHoje = useCallback(() => setAdminDia(core.hojeKey()), []);

  const adminBookings = useMemo(
    () => core.bookingsDoDia(bookings, adminDia).filter((b) => b.barber === adminBarbeiro),
    [bookings, adminDia, adminBarbeiro]
  );

  const removerBooking = useCallback(async (id) => {
    const res = await api.remover(nc.demoKey, demo, id, nc.senhaAdmin, nc.senhaAdmin);
    if (res.demo !== undefined) setDemo(res.demo);
    if (res.error) return res;
    await recarregar();
    return { ok: true };
  }, [nc.demoKey, nc.senhaAdmin, demo, recarregar]);

  /* ---------- detalhe de slot ocupado ---------- */
  const abrirDetalhe = useCallback((date, h) => {
    setDetalheSlot({ date, hora: h, barber: barbeiro });
    setDetalheAuth(adminAuth);
  }, [barbeiro, adminAuth]);
  const fecharDetalhe = useCallback(() => setDetalheSlot(null), []);
  const autenticarDetalhe = useCallback((senha) => {
    if ((senha || "").trim() === nc.senhaAdmin) { setDetalheAuth(true); setAdminAuth(true); return true; }
    return false;
  }, [nc.senhaAdmin]);
  const bookingDoSlot = useMemo(() => {
    if (!detalheSlot) return null;
    return bookings.find((x) => x.date === detalheSlot.date && x.time === detalheSlot.hora && x.barber === detalheSlot.barber) || null;
  }, [detalheSlot, bookings]);

  /* ---------- helpers repassados ---------- */
  const helpers = {
    nomeBarbeiro: (id) => core.nomeBarbeiro(nc, id),
    fotoBarbeiro: (id) => core.fotoBarbeiro(nc, id),
    confirmWhatsUrl: (b) => core.confirmWhatsUrl(b, nc.whatsapp, core.nomeBarbeiro(nc, b.barber)),
    waUrl: core.waUrl,
    formatarTelefone: core.formatarTelefone,
    formatarDataLonga: core.formatarDataLonga,
    formatarDataAgenda: core.formatarDataAgenda,
    hojeKey: () => core.hojeKey(),
    DIAS_MINI: core.DIAS_MINI,
  };

  return {
    nc, helpers,
    // estado
    bookings, demo, carregando, msg, sucesso,
    barbeiro, servicos, data, hora, nome, whats,
    calAno, calMes, tituloMes, prevMesDisabled, nextMesDisabled,
    // derivados
    temMultiplosProf, servicosVisiveis, grade, horarios, resumoCompleto, podeConfirmar,
    // acoes
    escolherBarbeiro, toggleServico, selecionarData, selecionarHora, mudarMes,
    setNome, setWhats, setMsg, confirmar, limparSucesso, recarregar,
    // admin
    adminAuth, adminDia, adminBarbeiro, adminBookings, setAdminBarbeiro,
    tentarLogin, adminMudarDia, adminHoje, removerBooking,
    // detalhe
    detalheSlot, detalheAuth, bookingDoSlot, abrirDetalhe, fecharDetalhe, autenticarDetalhe,
  };
}
