"use client";
/* ============================================================
   TEMA CLEAN — REPLICA FIEL do template original
   (acelera-app-template-2). Mesma estrutura de DOM/classes do
   index.html original; toda a logica vem do MESMO useBooking.
   ============================================================ */
import "./clean.css";
import { useEffect, useMemo, useState } from "react";
import { useBooking } from "@/lib/use-booking";
import { assetUrl } from "@/lib/paths";
import InstallButton from "@/components/InstallButton";

const STEPS = ["barbeiro", "servico", "dia", "hora", "dados"];
const STEP_TITULO = {
  barbeiro: "Escolha o profissional", servico: "Escolha o serviço",
  dia: "Escolha o dia", hora: "Escolha o horário", dados: "Quase lá! Seus dados",
};

/* Icones SVG (iguais ao original) */
const IcoMenu = () => (<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" /></svg>);
const IcoBack = () => (<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" d="M15 5l-7 7 7 7" /></svg>);
const IcoHome = () => (<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></svg>);
const IcoCal = ({ s = 26 }) => (<svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>);
const IcoPin = () => (<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>);
const IcoWhats = ({ s = 30 }) => (<svg viewBox="0 0 24 24" width={s} height={s} fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z" /></svg>);

export default function CleanApp({ config }) {
  const bk = useBooking(config);
  const { nc, helpers } = bk;
  const slug = config.slug;
  const marca = config.marca || {};
  const cores = config.cores || {};
  const hero = config.hero || {};
  const sobre = config.sobre || {};
  const contato = config.contato || {};
  const end = contato.endereco || {};
  const toggles = config.toggles || {};
  const hor = config.horarios || {};

  const [view, setView] = useState("home");
  const [drawer, setDrawer] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [slideDir, setSlideDir] = useState("next");
  const [heroIdx, setHeroIdx] = useState(0);

  const stepsAtivos = STEPS;
  const stepAtual = stepsAtivos[stepIdx];

  const styleVars = {};
  if (cores.primary) styleVars["--primary"] = cores.primary;
  if (cores.secundaria) styleVars["--primary-2"] = cores.secundaria;

  const whatsMsg = encodeURIComponent("Olá! Vim pelo app e quero agendar um horário 💈");
  const whatsHref = "https://api.whatsapp.com/send?phone=" + nc.whatsapp + "&text=" + whatsMsg;

  const heroImgs = (hero.imagens && hero.imagens.length ? hero.imagens : [marca.logo]).map((f) => assetUrl(slug, f));
  useEffect(() => {
    if (heroImgs.length <= 1) return;
    const t = setInterval(() => setHeroIdx((i) => (i + 1) % heroImgs.length), 4500);
    return () => clearInterval(t);
  }, [heroImgs.length]);

  function go(v) { setDrawer(false); if (v === "agendar") { setStepIdx(0); setSlideDir("next"); } setView(v); window.scrollTo({ top: 0 }); }
  function goStep(key, dir = "next") { const i = stepsAtivos.indexOf(key); if (i !== -1) { setSlideDir(dir); setStepIdx(i); window.scrollTo({ top: 0, behavior: "smooth" }); } }
  function back() { if (view === "agendar" && stepIdx > 0) goStep(stepsAtivos[stepIdx - 1], "prev"); else go("home"); }

  const ehHoje = bk.adminDia === helpers.hojeKey();
  const contAdmin = bk.adminBookings.length ? (bk.adminBookings.length + (bk.adminBookings.length > 1 ? " agendamentos" : " agendamento")) : "sem agendamentos";

  return (
    <div className="t-clean" style={styleVars}>
      {/* ===== APP BAR ===== */}
      <header className="appbar">
        {view !== "home" && <button className="appbar__btn appbar__back" aria-label="Voltar" onClick={back}><IcoBack /></button>}
        {view === "home" && <button className="appbar__btn" id="btn-menu" aria-label="Abrir menu" onClick={() => setDrawer(true)}><IcoMenu /></button>}
      </header>

      {/* ===== DRAWER ===== */}
      {drawer && <div className="drawer-backdrop is-open" onClick={() => setDrawer(false)}></div>}
      <aside className={"drawer" + (drawer ? " is-open" : "")} aria-hidden={!drawer}>
        <div className="drawer__head">
          <img src={assetUrl(slug, marca.logo)} alt="" width="46" height="46" />
          <strong>{marca.nome}</strong>
          <button className="drawer__close" aria-label="Fechar menu" onClick={() => setDrawer(false)}>✕</button>
        </div>
        <nav className="drawer__nav">
          <button onClick={() => go("home")}><span className="drawer__ic">🏠</span> Início</button>
          <button onClick={() => go("agendar")}><span className="drawer__ic">📅</span> Agendar horário</button>
          <button onClick={() => go("contato")}><span className="drawer__ic">📍</span> Contato &amp; localização</button>
          <a href={contato.instagramUrl} target="_blank" rel="noopener"><span className="drawer__ic">📸</span> Instagram</a>
        </nav>
        <InstallButton className="drawer__install">📲 Instalar aplicativo</InstallButton>
        <button className="drawer__admin" onClick={() => go("agenda")}>🔒 Agenda do profissional</button>
      </aside>

      {/* ===== VIEWS ===== */}
      <main className="app" id="app">
        {/* HOME */}
        <section className={"view" + (view === "home" ? " is-active" : "")} id="view-home">
          <span id="topo"></span>
          <div className="hero">
            <div className="hero__logo"><img src={assetUrl(slug, marca.logo)} alt={"Logo " + marca.nome} width="58" height="58" /></div>
            <div className="hero__carousel" style={{ transform: `translateX(-${heroIdx * 100}%)` }}>
              {heroImgs.map((src, i) => <div key={i} className="hero__slide" style={{ backgroundImage: `url('${src}')` }}></div>)}
            </div>
            <div className="hero__overlay">
              {hero.kicker && <p className="hero__kicker">{hero.kicker}</p>}
              <h1 className="hero__title">{hero.titulo}</h1>
            </div>
            {heroImgs.length > 1 && (
              <div className="hero__dots">
                {heroImgs.map((_s, i) => <button key={i} type="button" className={i === heroIdx ? "is-active" : ""} aria-label={"Slide " + (i + 1)} onClick={() => setHeroIdx(i)}></button>)}
              </div>
            )}
          </div>

          <div className="home-cta">
            {hero.subtitulo && <p className="home-cta__text">{hero.subtitulo}</p>}
            <div className="home-cta__row">
              <button className="btn btn--ghost" onClick={() => go("agendar")}><IcoCal s={18} /> Agende um horário</button>
              <a className="btn btn--whats" href={whatsHref} target="_blank" rel="noopener"><IcoWhats s={18} /> WhatsApp</a>
            </div>
          </div>

          <section className="block" id="servicos">
            <p className="block__kicker">Tabela de serviços</p>
            <h2 className="block__title">O que fazemos de melhor</h2>
            <div className="svc-grid">
              {(config.servicos || []).slice(0, 6).map((s) => (
                <div key={s.nome} className="svc-card">
                  <span className="svc-card__ic">{s.icone}</span>
                  <span className="svc-card__nome">{s.nome}</span>
                  <span className="svc-card__meta">{s.duracao} min</span>
                  <span className="svc-card__preco">{s.preco}</span>
                </div>
              ))}
            </div>
            <p className="block__note">Atendimento com <strong>hora marcada</strong>. Agende online aqui ou chame no WhatsApp.</p>
          </section>

          {toggles.mostrarGaleria !== false && (config.galeria || []).length > 0 && (
            <section className="block block--soft" id="galeria">
              <p className="block__kicker">Galeria</p>
              <h2 className="block__title">Trabalhos que falam por si</h2>
              <div className="gallery">
                {(config.galeria || []).map((g, i) => <img key={i} src={assetUrl(slug, g)} alt={"Trabalho de " + marca.nome} loading="lazy" />)}
              </div>
              <div className="center"><a href={contato.instagramUrl} className="btn btn--outline" target="_blank" rel="noopener">Ver mais no Instagram</a></div>
            </section>
          )}

          {toggles.mostrarSobre !== false && (
            <section className="block" id="sobre">
              <p className="block__kicker">Sobre</p>
              <h2 className="block__title">{sobre.titulo}</h2>
              <div className="about">
                <img src={assetUrl(slug, sobre.imagem)} alt={"Fachada de " + marca.nome} loading="lazy" />
                <p>{sobre.texto}</p>
                <ul className="checklist">{(sobre.bullets || []).map((b, i) => <li key={i}>{b}</li>)}</ul>
              </div>
            </section>
          )}

          <div className="home-foot">
            <button className="home-foot__admin" onClick={() => go("agenda")}>🔒 Área do profissional</button>
            <p>© {new Date().getFullYear()} {marca.nome} · feito com carinho</p>
          </div>
        </section>

        {/* AGENDAR */}
        <section className={"view" + (view === "agendar" ? " is-active" : "")} id="view-agendar">
          <div className="ag-banner">
            <span className="ag-banner__tag">AGENDAMENTO ONLINE</span>
            <h2 className="ag-banner__title">{STEP_TITULO[stepAtual] || "Marque seu horário"}</h2>
            <div className="ag-progress">
              {stepsAtivos.map((_s, i) => <span key={i} className={i < stepIdx ? "is-done" : i === stepIdx ? "is-current" : ""}></span>)}
            </div>
          </div>

          {bk.demo && <div className="ag-demo">⚙️ <strong>Modo demonstração</strong> — salvando só neste navegador.</div>}

          <div className="wizard">
            {stepAtual === "barbeiro" && (
              <div className={"step is-active slide-" + slideDir}>
                <p className="step__hint">Cada profissional tem a própria agenda e serviços.</p>
                <div className="barbers">
                  {nc.profissionais.map((p) => (
                    <button key={p.id} type="button" className={"barber" + (bk.barbeiro === p.id ? " is-active" : "")} onClick={() => { bk.escolherBarbeiro(p.id); goStep("servico"); }}>
                      <img className="barber__foto" src={p.foto} alt={p.nome} loading="lazy" width="62" height="62" />
                      <span className="barber__body"><span className="barber__nome">{p.nome}</span><span className="barber__sub">{p.sub}</span></span>
                      <span className="barber__go" aria-hidden="true">›</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {stepAtual === "servico" && (
              <div className={"step is-active slide-" + slideDir}>
                <p className="step__hint">Pode marcar mais de um — ex.: Corte + Barba.</p>
                <div className="svc-list">
                  {bk.servicosVisiveis.map((s) => (
                    <button key={s.nome} type="button" className={"svc-item" + (bk.servicos.indexOf(s.nome) !== -1 ? " is-active" : "")} onClick={() => bk.toggleServico(s.nome)}>
                      <span className="svc-item__ic">{s.icone}</span>
                      <span className="svc-item__body"><span className="svc-item__nome">{s.nome}</span><span className="svc-item__meta">{s.preco} · {s.duracao} min</span></span>
                      <span className="svc-item__check">✓</span>
                    </button>
                  ))}
                </div>
                <button type="button" className="btn btn--brand btn--block step__next" disabled={!bk.servicos.length} onClick={() => goStep("dia")}>Continuar</button>
              </div>
            )}

            {stepAtual === "dia" && (
              <div className={"step is-active slide-" + slideDir}>
                <div className="cal"><CleanCalendario bk={bk} onPick={() => goStep("hora")} /></div>
              </div>
            )}

            {stepAtual === "hora" && (
              <div className={"step is-active slide-" + slideDir}>
                <p className="step__hint">{bk.data ? helpers.formatarDataAgenda(bk.data) : ""}</p>
                <CleanHorarios bk={bk} onPick={() => goStep("dados")} />
              </div>
            )}

            {stepAtual === "dados" && (
              <div className={"step is-active slide-" + slideDir}>
                <form className="ag-form" onSubmit={(e) => { e.preventDefault(); bk.confirmar(); }}>
                  <label className="field"><span>Nome</span>
                    <input type="text" placeholder="Seu nome" autoComplete="name" maxLength={80} value={bk.nome} onChange={(e) => bk.setNome(e.target.value)} /></label>
                  <label className="field"><span>WhatsApp</span>
                    <input type="tel" placeholder="(99) 99999-9999" inputMode="numeric" value={bk.whats} onChange={(e) => bk.setWhats(e.target.value)} /></label>
                  {bk.resumoCompleto && (
                    <div className="ag-summary"><strong>{bk.servicos.join(" + ")}</strong> · com {helpers.nomeBarbeiro(bk.barbeiro)}<br />
                      {helpers.formatarDataLonga(bk.data)} às <strong>{bk.hora}</strong></div>
                  )}
                  <button type="submit" className="btn btn--brand btn--block" disabled={!bk.podeConfirmar}>Confirmar agendamento</button>
                  {bk.msg.text && <p className={"ag-msg ag-msg--" + (bk.msg.tipo || "")}>{bk.msg.text}</p>}
                </form>
              </div>
            )}
          </div>
        </section>

        {/* CONTATO */}
        <section className={"view" + (view === "contato" ? " is-active" : "")} id="view-contato">
          <div className="ag-banner ag-banner--sm">
            <span className="ag-banner__tag">CONTATO &amp; LOCALIZAÇÃO</span>
            <h2 className="ag-banner__title">Cola aqui com a gente</h2>
          </div>
          <div className="contato">
            <div className="contato__card">
              <p><strong>📍 Endereço</strong><br />{end.rua}<br />{end.cidade} – {end.uf}</p>
              <p><strong>🕗 Horários</strong><br />{hor.textoSemanal}<br />{hor.textoSabado}</p>
              <p><strong>📱 Contato</strong><br />
                <a href={helpers.waUrl(nc.whatsapp)} target="_blank" rel="noopener">{helpers.formatarTelefone(nc.whatsapp)} (WhatsApp)</a><br />
                <a href={contato.instagramUrl} target="_blank" rel="noopener">{contato.instagramHandle}</a></p>
            </div>
            {toggles.mostrarMapa !== false && end.mapsEmbed && (
              <div className="contato__map"><iframe src={end.mapsEmbed} width="100%" height="260" style={{ border: 0 }} loading="lazy" allowFullScreen title={"Mapa — " + marca.nome}></iframe></div>
            )}
            <div className="contato__actions">
              <a href={whatsHref} className="btn btn--whats btn--block" target="_blank" rel="noopener">Falar no WhatsApp</a>
              <a href={end.mapsLink} className="btn btn--outline btn--block" target="_blank" rel="noopener">Traçar rota no Maps</a>
            </div>
          </div>
        </section>

        {/* AGENDA (admin) */}
        <section className={"view" + (view === "agenda" ? " is-active" : "")} id="view-agenda">
          {view === "agenda" && (
            !bk.adminAuth
              ? <CleanGate bk={bk} />
              : (
                <>
                  <div className="agenda__head">
                    <h2 className="agenda__data">{helpers.formatarDataAgenda(bk.adminDia)}{ehHoje ? " · hoje" : ""}</h2>
                    <div className="agenda__resumo">
                      <img src={helpers.fotoBarbeiro(bk.adminBarbeiro)} alt="" />
                      <span><b>{contAdmin}{bk.demo ? " · demo" : ""}</b><small>{helpers.nomeBarbeiro(bk.adminBarbeiro)}</small></span>
                    </div>
                  </div>
                  {bk.temMultiplosProf && (
                    <div className="agenda__barbeiros">
                      {nc.profissionais.map((p) => (
                        <button key={p.id} type="button" className={"agenda__barb" + (bk.adminBarbeiro === p.id ? " is-active" : "")} onClick={() => bk.setAdminBarbeiro(p.id)}>
                          <img src={p.foto} alt={p.nome} loading="lazy" /><span>{p.nome}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="agenda__daynav">
                    <button type="button" onClick={() => bk.adminMudarDia(-1)} aria-label="Dia anterior">‹</button>
                    <span className="agenda__cont">{ehHoje ? "Hoje" : "Toque nas setas"}</span>
                    <button type="button" onClick={() => bk.adminMudarDia(1)} aria-label="Próximo dia">›</button>
                  </div>
                  {bk.adminBookings.length === 0 ? (
                    <p className="agenda__vazio">Nenhum horário marcado nesse dia. 🎉</p>
                  ) : (
                    <ul className="agenda__list">
                      {bk.adminBookings.map((b) => (
                        <li key={b.id} className="agenda__item">
                          <div className="agenda__item-info">
                            <span className="agenda__hora">{b.time}</span> <span className="agenda__nome">{b.name}</span>
                            <span className="agenda__sub">{b.service} · {helpers.formatarTelefone(b.phone)}</span>
                          </div>
                          <div className="agenda__acoes">
                            <a href={helpers.waUrl(b.phone)} target="_blank" rel="noopener" className="agenda__wa" aria-label="WhatsApp">💬</a>
                            <button type="button" className="agenda__del" aria-label="Remover" onClick={() => bk.removerBooking(b.id)}>🗑️</button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                  {!ehHoje && <div style={{ padding: "0 14px 14px" }}><button type="button" className="btn btn--ghost btn--block" onClick={bk.adminHoje}>Voltar para hoje</button></div>}
                </>
              )
          )}
        </section>
      </main>

      {/* ===== TABBAR ===== */}
      <nav className="tabbar">
        <button className={"tabbar__item" + (view === "home" ? " is-active" : "")} onClick={() => go("home")}><IcoHome /><span>Início</span></button>
        <button className={"tabbar__item tabbar__item--fab" + (view === "agendar" ? " is-active" : "")} onClick={() => go("agendar")}>
          <span className="tabbar__fab"><IcoCal s={26} /></span><span>Agendar</span>
        </button>
        <button className={"tabbar__item" + (view === "contato" ? " is-active" : "")} onClick={() => go("contato")}><IcoPin /><span>Contato</span></button>
      </nav>

      {/* ===== WHATS FLOAT ===== */}
      <a href={whatsHref} className="whats-float" target="_blank" rel="noopener" aria-label="Agendar pelo WhatsApp"><IcoWhats s={30} /></a>

      {/* ===== MODAIS ===== */}
      {bk.sucesso && <CleanSucesso bk={bk} onClose={() => { bk.limparSucesso(true); go("home"); }} />}
      {bk.detalheSlot && <CleanDetalhe bk={bk} />}
    </div>
  );
}

/* ---------- Calendario ---------- */
function CleanCalendario({ bk, onPick }) {
  return (
    <div className="cal__mes">
      <div className="cal__nav">
        <button type="button" className="cal__seta" disabled={bk.prevMesDisabled} onClick={() => bk.mudarMes(-1)} aria-label="Mês anterior">‹</button>
        <span className="cal__titulo">{bk.tituloMes}</span>
        <button type="button" className="cal__seta" disabled={bk.nextMesDisabled} onClick={() => bk.mudarMes(1)} aria-label="Próximo mês">›</button>
      </div>
      <div className="cal__grade">
        {bk.helpers.DIAS_MINI.map((wd) => <span key={wd} className="cal__wd">{wd}</span>)}
        {bk.grade.map((cel) => cel.vazio
          ? <span key={cel.key} className="cal__vazio"></span>
          : <button key={cel.key} type="button" disabled={cel.disabled}
              className={"cal__dia" + (cel.hoje ? " cal__dia--hoje" : "") + (cel.active ? " is-active" : "") + (cel.disabled ? " is-disabled" : "")}
              onClick={() => { bk.selecionarData(cel.key); onPick(); }}>{cel.dia}</button>
        )}
      </div>
    </div>
  );
}

/* ---------- Horarios ---------- */
function CleanHorarios({ bk, onPick }) {
  if (!bk.data) return <p className="step__hint">Escolha um dia primeiro.</p>;
  if (!bk.horarios.length) return <p className="step__hint">Nenhum horário disponível nesse dia. 🙏</p>;
  return (
    <div className="times">
      {bk.horarios.map((h) => {
        if (h.passou) return <button key={h.hora} type="button" className="time is-disabled" disabled>{h.hora}</button>;
        if (h.ocupado) return <button key={h.hora} type="button" className="time is-ocupado" title="Reservado" onClick={() => bk.abrirDetalhe(bk.data, h.hora)}>{h.hora}<span className="time__lock">🔒</span></button>;
        return <button key={h.hora} type="button" className={"time" + (h.active ? " is-active" : "")} onClick={() => { bk.selecionarHora(h.hora); onPick(); }}>{h.hora}</button>;
      })}
    </div>
  );
}

/* ---------- Gate (senha) ---------- */
function CleanGate({ bk }) {
  const [senha, setSenha] = useState("");
  const [err, setErr] = useState("");
  const tenta = () => { if (!bk.tentarLogin(senha)) setErr("Senha incorreta."); };
  return (
    <div className="gate">
      <div className="gate__ic">🔒</div>
      <h3>Área do profissional</h3>
      <p>Digite a senha para ver e gerenciar os agendamentos.</p>
      <input type="password" placeholder="••••" inputMode="numeric" value={senha} onChange={(e) => setSenha(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") tenta(); }} />
      {err && <p className="ag-msg ag-msg--erro">{err}</p>}
      <div><button type="button" className="btn btn--brand" onClick={tenta}>Entrar</button></div>
    </div>
  );
}

/* ---------- Modal sucesso ---------- */
function CleanSucesso({ bk, onClose }) {
  const b = bk.sucesso;
  return (
    <div className="modal" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal__sheet modal__sheet--ok">
        <div className="ok-check">✓</div>
        <h3 className="ok-title">Horário confirmado!</h3>
        <div className="ok-linha"><span className="ok-linha__ic">💈</span><span><b>{b.service}</b><small>Com {bk.helpers.nomeBarbeiro(b.barber)}</small></span></div>
        <div className="ok-linha"><span className="ok-linha__ic">📅</span><span><b>{bk.helpers.formatarDataAgenda(b.date)}</b><small>Data do atendimento</small></span></div>
        <div className="ok-linha"><span className="ok-linha__ic">⏰</span><span><b>{b.time}</b><small>Horário</small></span></div>
        <p className="ok-nota">Toque abaixo e é só apertar <strong>enviar</strong> pra avisar a barbearia 👇</p>
        <div className="modal__acoes">
          <a className="btn btn--whats btn--block" href={bk.helpers.confirmWhatsUrl(b)} target="_blank" rel="noopener">Confirmar pelo WhatsApp</a>
          <button type="button" className="btn btn--ghost btn--block" onClick={onClose}>Fechar</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Modal detalhe ---------- */
function CleanDetalhe({ bk }) {
  const [senha, setSenha] = useState("");
  const [err, setErr] = useState("");
  const slot = bk.detalheSlot;
  const quando = slot ? bk.helpers.formatarDataLonga(slot.date) + " às " + slot.hora : "";
  const b = bk.bookingDoSlot;
  const tenta = () => { if (!bk.autenticarDetalhe(senha)) setErr("Senha incorreta."); };

  return (
    <div className="modal" onClick={(e) => { if (e.target === e.currentTarget) bk.fecharDetalhe(); }}>
      <div className="modal__sheet">
        {!bk.detalheAuth ? (
          <>
            <h3>Horário reservado</h3>
            <p className="ag-summary">{quando}</p>
            <p className="step__hint" style={{ marginTop: 12 }}>Digite a senha do profissional para ver quem marcou.</p>
            <input type="password" className="field" style={{ width: "100%", padding: 14, border: "1px solid var(--line)", borderRadius: 12 }} placeholder="Senha" inputMode="numeric"
              value={senha} onChange={(e) => setSenha(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") tenta(); }} />
            {err && <p className="ag-msg ag-msg--erro">{err}</p>}
            <div className="modal__acoes">
              <button type="button" className="btn btn--brand btn--block" onClick={tenta}>Ver detalhes</button>
              <button type="button" className="btn btn--ghost btn--block" onClick={bk.fecharDetalhe}>Fechar</button>
            </div>
          </>
        ) : b ? (
          <>
            <h3>Quem marcou</h3>
            <p className="ag-summary"><strong>{quando}</strong></p>
            <div className="det-linhas">
              <div className="det-linha"><span>Profissional</span><strong>{bk.helpers.nomeBarbeiro(b.barber)}</strong></div>
              <div className="det-linha"><span>Nome</span><strong>{b.name}</strong></div>
              <div className="det-linha"><span>WhatsApp</span><a href={bk.helpers.waUrl(b.phone)} target="_blank" rel="noopener">{bk.helpers.formatarTelefone(b.phone)}</a></div>
              <div className="det-linha"><span>Serviço</span><strong>{b.service}</strong></div>
            </div>
            <div className="modal__acoes">
              <a className="btn btn--whats btn--block" href={bk.helpers.waUrl(b.phone)} target="_blank" rel="noopener">Chamar no WhatsApp</a>
              <button type="button" className="btn btn--danger btn--block" onClick={async () => { await bk.removerBooking(b.id); bk.fecharDetalhe(); }}>Remover horário</button>
              <button type="button" className="btn btn--ghost btn--block" onClick={bk.fecharDetalhe}>Fechar</button>
            </div>
          </>
        ) : (
          <>
            <h3>Horário livre</h3>
            <p className="step__hint">Esse horário não está mais reservado.</p>
            <div className="modal__acoes"><button type="button" className="btn btn--ghost btn--block" onClick={bk.fecharDetalhe}>Fechar</button></div>
          </>
        )}
      </div>
    </div>
  );
}
