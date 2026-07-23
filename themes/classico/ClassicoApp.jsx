"use client";
/* ============================================================
   TEMA CLASSICO — REPLICA FIEL do template original
   (acelera-app-template). Mesma estrutura de DOM/classes do
   index.html original; toda a logica vem de useBooking.
   ============================================================ */
import "./classico.css";
import { useMemo, useState } from "react";
import { useBooking } from "@/lib/use-booking";
import { assetUrl } from "@/lib/paths";
import InstallButton from "@/components/InstallButton";

/* ---------- Icones SVG (iguais ao original) ---------- */
const IcoCal = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
);
const IcoWhats = ({ s = 20 }) => (
  <svg viewBox="0 0 24 24" width={s} height={s} fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4 0-.5.2-.7l.5-.6c.1-.2.1-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.8 2.8 4.4 3.9.6.3 1.1.4 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.2-.2-.4-.3z" /></svg>
);
const IcoInsta = ({ s = 28 }) => (
  <svg viewBox="0 0 24 24" width={s} height={s} fill="currentColor" aria-hidden="true"><path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2a3.8 3.8 0 0 1-2.3 2.3c-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4a3.8 3.8 0 0 1-2.3-2.3c-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 1.8c-3.1 0-3.5 0-4.8.1-1.1.1-1.5.2-1.9.3-.5.2-.8.4-1.1.7-.3.3-.5.6-.7 1.1-.1.4-.3.8-.3 1.9-.1 1.3-.1 1.7-.1 4.8s0 3.5.1 4.8c.1 1.1.2 1.5.3 1.9.2.5.4.8.7 1.1.3.3.6.5 1.1.7.4.1.8.3 1.9.3 1.3.1 1.7.1 4.8.1s3.5 0 4.8-.1c1.1-.1 1.5-.2 1.9-.3.5-.2.8-.4 1.1-.7.3-.3.5-.6.7-1.1.1-.4.3-.8.3-1.9.1-1.3.1-1.7.1-4.8s0-3.5-.1-4.8c-.1-1.1-.2-1.5-.3-1.9-.2-.5-.4-.8-.7-1.1a2 2 0 0 0-1.1-.7c-.4-.1-.8-.3-1.9-.3-1.3-.1-1.7-.1-4.8-.1zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4zm5.2-3.1a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z" /></svg>
);

function groupServicos(servicos) {
  const grupos = [];
  const idx = {};
  (servicos || []).forEach((s) => {
    const cat = s.categoria || "Serviços";
    if (idx[cat] == null) { idx[cat] = grupos.length; grupos.push({ cat, itens: [] }); }
    grupos[idx[cat]].itens.push(s);
  });
  return grupos;
}

export default function ClassicoApp({ config }) {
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
  const nota = config.nota || {};
  const prova = config.provaSocial || {};
  const hor = config.horarios || {};

  const [navOpen, setNavOpen] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const grupos = useMemo(() => groupServicos(config.servicos), [config.servicos]);

  const heroImg = hero.imagens && hero.imagens[0] ? `url('${assetUrl(slug, hero.imagens[0])}')` : "none";
  const ctaImg = sobre.imagem ? `url('${assetUrl(slug, sobre.imagem)}')` : "none";
  const styleVars = { "--hero-img": heroImg, "--cta-img": ctaImg };
  if (cores.primary) styleVars["--primary"] = cores.primary;
  if (cores.secundaria) styleVars["--primary-2"] = cores.secundaria;
  if (cores.primaryRgb) styleVars["--primary-rgb"] = cores.primaryRgb;

  const whatsMsg = encodeURIComponent("Olá! Vim pelo site e quero agendar um horário 💈");
  const whatsHref = "https://api.whatsapp.com/send?phone=" + nc.whatsapp + "&text=" + whatsMsg;

  // Estado dos passos (is-done / is-locked) — igual ao atualizarPassos original.
  const feito = [
    !!bk.barbeiro,
    bk.servicos.length > 0,
    !!bk.data,
    !!bk.hora,
    bk.nome.trim().length >= 2 && bk.whats.replace(/\D/g, "").length >= 10,
  ];
  let liberado = true;
  const passo = feito.map((f) => { const locked = !liberado; if (!f) liberado = false; return { done: f, locked }; });
  const stepCls = (i) => "ag-step" + (passo[i].done ? " is-done" : "") + (passo[i].locked ? " is-locked" : "");

  function tituloHero() {
    const t = hero.titulo || "";
    const d = hero.destaqueTitulo;
    if (d && t.indexOf(d) !== -1) {
      const i = t.indexOf(d);
      return (<>{t.slice(0, i)}<span className="gold">{d}</span>{t.slice(i + d.length)}</>);
    }
    return t;
  }
  function brandName() {
    if (marca.destaque && marca.nome.indexOf(marca.destaque) !== -1) {
      const rest = marca.nome.replace(marca.destaque, "").trim();
      return (<span>{rest} <em>{marca.destaque}</em></span>);
    }
    return <span>{marca.nome}</span>;
  }

  return (
    <div className="theme-classico" style={styleVars}>
      {/* ================= HEADER ================= */}
      <header className="header" id="topo">
        <div className="container header__inner">
          <a href="#topo" className="header__brand">
            <img src={assetUrl(slug, marca.logo)} alt={"Logo " + marca.nome} width="44" height="44" />
            {brandName()}
          </a>
          <nav className={"nav" + (navOpen ? " is-open" : "")} onClick={() => setNavOpen(false)}>
            <a href="#servicos">Serviços</a>
            {toggles.mostrarGaleria !== false && <a href="#galeria">Galeria</a>}
            {toggles.mostrarSobre !== false && <a href="#sobre">Sobre</a>}
            {toggles.mostrarMapa !== false && <a href="#localizacao">Localização</a>}
            <a href="#agendar" className="btn nav__cta">Agendar horário</a>
          </nav>
          <button className="nav-toggle" aria-label="Abrir menu" onClick={() => setNavOpen((v) => !v)}>
            <span></span><span></span><span></span>
          </button>
        </div>
      </header>

      {/* ================= HERO ================= */}
      <section className="hero">
        <div className="hero__bg" aria-hidden="true"></div>
        <div className="container hero__content">
          {hero.kicker && <p className="hero__kicker">{hero.kicker}</p>}
          <h1>{tituloHero()}</h1>
          {hero.subtitulo && <p className="hero__sub">{hero.subtitulo}</p>}
          <div className="hero__cta">
            <a href="#agendar" className="btn btn--gold btn--lg"><IcoCal /> Agende um horário</a>
            <a href={whatsHref} className="btn btn--whats btn--lg" target="_blank" rel="noopener"><IcoWhats /> WhatsApp</a>
          </div>
          <div className="hero__badges">
            {nota.estrelas && <div className="badge"><span className="badge__num">{nota.estrelas} ★</span><span>{nota.avaliacoes} avaliações no Google</span></div>}
            {prova.seguidoresInstagram && <div className="badge"><span className="badge__num">+{prova.seguidoresInstagram}</span><span>seguidores no Instagram</span></div>}
            {prova.anosDeCasa && <div className="badge"><span className="badge__num">{prova.anosDeCasa}</span><span>cuidando do seu visual</span></div>}
          </div>
        </div>
      </section>

      {/* ================= AGENDAMENTO ================= */}
      <section className="section section--agendar" id="agendar">
        <div className="container">
          <p className="section__kicker">Agendamento online</p>
          <h2 className="section__title">Marque seu horário em segundos</h2>

          {bk.demo && <div className="ag-demo">⚙️ <strong>Modo demonstração</strong> — os agendamentos estão sendo salvos só neste navegador.</div>}

          <div className="ag-wizard">
            {/* 1. Profissional (some com 1 só) */}
            <div className={stepCls(0)}>
              <span className="ag-step__num">1</span>
              <span className="ag-step__label">Escolha o profissional</span>
              <p className="ag-hint ag-hint--sub">Cada profissional tem sua própria agenda e seus serviços.</p>
              <div className="ag-barbers">
                {nc.profissionais.map((p) => (
                  <button key={p.id} type="button" className={"ag-barber" + (bk.barbeiro === p.id ? " is-active" : "")} onClick={() => bk.escolherBarbeiro(p.id)}>
                    <img className="ag-barber__foto" src={p.foto} alt={p.nome} loading="lazy" width="72" height="72" />
                    <span className="ag-barber__nome">{p.nome}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Serviços */}
            <div className={stepCls(1)}>
              <span className="ag-step__num">2</span>
              <span className="ag-step__label">Escolha o(s) serviço(s)</span>
              <p className="ag-hint ag-hint--sub">Pode marcar mais de um — ex.: Corte + Barba.</p>
              <div className="ag-chips">
                {(bk.barbeiro || !bk.temMultiplosProf)
                  ? bk.servicosVisiveis.map((s) => (
                    <button key={s.nome} type="button" className={"ag-chip" + (bk.servicos.indexOf(s.nome) !== -1 ? " is-active" : "")} onClick={() => bk.toggleServico(s.nome)}>
                      <span className="ag-chip__ic">{s.icone}</span>
                      <span className="ag-chip__txt"><span className="ag-chip__nome">{s.nome}</span><span className="ag-chip__meta">{s.preco} · {s.duracao} min</span></span>
                    </button>
                  ))
                  : <p className="ag-hint">Escolha um profissional acima para ver os serviços.</p>}
              </div>
            </div>

            {/* 3. Dia */}
            <div className={stepCls(2)}>
              <span className="ag-step__num">3</span>
              <span className="ag-step__label">Escolha o dia</span>
              <div className="ag-dias"><Calendario bk={bk} /></div>
            </div>

            {/* 4. Horário */}
            <div className={stepCls(3)}>
              <span className="ag-step__num">4</span>
              <span className="ag-step__label">Escolha o horário</span>
              <div className="ag-times"><Horarios bk={bk} /></div>
            </div>

            {/* 5. Dados */}
            <form className={stepCls(4) + " ag-form"} onSubmit={(e) => { e.preventDefault(); bk.confirmar(); }}>
              <span className="ag-step__num">5</span>
              <span className="ag-step__label">Seus dados</span>
              <input type="text" placeholder="Seu nome" autoComplete="name" maxLength={80} value={bk.nome} onChange={(e) => bk.setNome(e.target.value)} />
              <input type="tel" placeholder="WhatsApp com DDD — (99) 99999-9999" inputMode="numeric" value={bk.whats} onChange={(e) => bk.setWhats(e.target.value)} />
              {bk.resumoCompleto && (
                <div className="ag-summary">
                  <strong>{bk.servicos.join(" + ")}</strong> · com {helpers.nomeBarbeiro(bk.barbeiro)}<br />
                  {helpers.formatarDataLonga(bk.data)} às <strong>{bk.hora}</strong>
                </div>
              )}
              <button type="submit" id="ag-confirmar" className="btn btn--gold btn--lg" disabled={!bk.podeConfirmar}>Confirmar agendamento</button>
              {bk.msg.text && <p className={"ag-msg ag-msg--" + (bk.msg.tipo || "")}>{bk.msg.text}</p>}
            </form>
          </div>

          <button type="button" className="ag-admin-link" onClick={() => setAdminOpen(true)}>🔒 Gerenciar agendamentos (dono)</button>
        </div>
      </section>

      {/* ================= SERVIÇOS ================= */}
      <section className="section" id="servicos">
        <div className="container">
          <p className="section__kicker">Tabela de serviços</p>
          <h2 className="section__title">O que a gente faz de melhor</h2>
          {grupos.map((g) => (
            <div key={g.cat}>
              <h3 className="menu__cat">{g.cat}</h3>
              <div className="menu">
                {g.itens.map((s) => (
                  <div key={s.nome} className="menu__item">
                    <div className="menu__row">
                      <span className="menu__name">{s.nome}{s.nome.indexOf("+") !== -1 && <span className="menu__badge">combo</span>}</span>
                      <span className="menu__lead" aria-hidden="true"></span>
                      <span className="menu__price">{s.preco}</span>
                    </div>
                    <p className="menu__desc">⏱ {s.duracao} min</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <p className="section__note">Atendimento com <strong>hora marcada</strong> — agende online aqui pelo site ou chame no WhatsApp.</p>
        </div>
      </section>

      {/* ================= GALERIA ================= */}
      {toggles.mostrarGaleria !== false && (config.galeria || []).length > 0 && (
        <section className="section section--dark" id="galeria">
          <div className="container">
            <p className="section__kicker">Galeria</p>
            <h2 className="section__title">Trabalhos que falam por si</h2>
            <div className="gallery">
              {(config.galeria || []).map((g, i) => (
                <img key={i} src={assetUrl(slug, g)} alt={"Trabalho de " + marca.nome} loading="lazy" onClick={() => setLightbox(assetUrl(slug, g))} />
              ))}
            </div>
            <div className="center" style={{ marginTop: "1.6rem" }}>
              <a href={contato.instagramUrl} className="btn btn--outline" target="_blank" rel="noopener"><IcoInsta s={20} /> Ver mais no Instagram</a>
            </div>
          </div>
        </section>
      )}

      {/* ================= SOBRE ================= */}
      {toggles.mostrarSobre !== false && (
        <section className="section" id="sobre">
          <div className="container split">
            <div className="split__img"><img src={assetUrl(slug, sobre.imagem)} alt={"Fachada de " + marca.nome} loading="lazy" /></div>
            <div className="split__text">
              <p className="section__kicker">Sobre a barbearia</p>
              <h2 className="section__title">{sobre.titulo}</h2>
              <p>{sobre.texto}</p>
              <ul className="checklist">{(sobre.bullets || []).map((b, i) => <li key={i}>{b}</li>)}</ul>
              <a href={whatsHref} className="btn btn--gold" target="_blank" rel="noopener">Quero agendar</a>
            </div>
          </div>
        </section>
      )}

      {/* ================= LOCALIZAÇÃO ================= */}
      {toggles.mostrarMapa !== false && (
        <section className="section section--dark" id="localizacao">
          <div className="container split split--reverse">
            <div className="split__text">
              <p className="section__kicker">Localização &amp; horários</p>
              <h2 className="section__title">Onde a gente fica</h2>
              <address className="info" style={{ fontStyle: "normal" }}>
                <p><strong>📍 Endereço</strong><br />{end.rua}<br />{end.cidade} – {end.uf}<br />CEP {end.cep}</p>
                <p><strong>🕗 Horários</strong><br />{hor.textoSemanal}<br />{hor.textoSabado}</p>
                <p><strong>📱 Contato</strong><br />
                  <a href={helpers.waUrl(nc.whatsapp)} target="_blank" rel="noopener">{helpers.formatarTelefone(nc.whatsapp)} (WhatsApp)</a><br />
                  <a href={contato.instagramUrl} target="_blank" rel="noopener">{contato.instagramHandle}</a>
                </p>
              </address>
              <a href={end.mapsLink} className="btn btn--gold" target="_blank" rel="noopener">Traçar rota no Maps</a>
            </div>
            <div className="split__img split__img--map">
              {end.mapsEmbed && <iframe src={end.mapsEmbed} width="100%" height="380" style={{ border: 0 }} loading="lazy" allowFullScreen title={"Mapa — " + marca.nome}></iframe>}
            </div>
          </div>
        </section>
      )}

      {/* ================= CTA FINAL ================= */}
      <section className="cta-final">
        <div className="container center">
          <h2>Bora renovar o visual?</h2>
          <p>Agende online aqui mesmo ou chama no WhatsApp. Rapidinho você tá na cadeira.</p>
          <a href="#agendar" className="btn btn--gold btn--lg">Agendar agora</a>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="footer">
        <div className="container footer__inner">
          <img src={assetUrl(slug, marca.logo)} alt="" width="56" height="56" />
          <p><strong>{marca.nome}</strong><br />{end.rua}, {end.cidade} – {end.uf}</p>
          <div className="footer__social">
            <a href={contato.instagramUrl} target="_blank" rel="noopener">Instagram</a> ·{" "}
            <a href={helpers.waUrl(nc.whatsapp)} target="_blank" rel="noopener">WhatsApp</a>
          </div>
          <p className="footer__copy">© {new Date().getFullYear()} {marca.nome}. Todos os direitos reservados.</p>
        </div>
      </footer>

      {/* ================= FLOATS ================= */}
      {toggles.mostrarInstagramFloat !== false && (
        <a href={contato.instagramUrl} className="insta-float" target="_blank" rel="noopener" aria-label="Instagram"><IcoInsta s={28} /></a>
      )}
      <a href={whatsHref} className="whats-float" target="_blank" rel="noopener" aria-label="Agendar pelo WhatsApp"><IcoWhats s={30} /></a>
      <InstallButton className="install-btn">📲 Instalar app</InstallButton>

      {/* ================= LIGHTBOX ================= */}
      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <button className="lightbox__close" aria-label="Fechar">✕</button>
          <img src={lightbox} alt="Foto ampliada" />
        </div>
      )}

      {/* ================= MODAIS ================= */}
      {bk.sucesso && <SucessoModal bk={bk} />}
      {bk.detalheSlot && <DetalheModal bk={bk} />}
      {adminOpen && <AdminModal bk={bk} onClose={() => setAdminOpen(false)} />}
    </div>
  );
}

/* ---------- Calendario ---------- */
function Calendario({ bk }) {
  return (
    <div className="ag-cal">
      <div className="ag-cal__mes">
        <div className="ag-cal__nav">
          <button type="button" className="ag-cal__seta" disabled={bk.prevMesDisabled} onClick={() => bk.mudarMes(-1)} aria-label="Mês anterior">‹</button>
          <span className="ag-cal__titulo">{bk.tituloMes}</span>
          <button type="button" className="ag-cal__seta" disabled={bk.nextMesDisabled} onClick={() => bk.mudarMes(1)} aria-label="Próximo mês">›</button>
        </div>
        <div className="ag-cal__grade">
          {bk.helpers.DIAS_MINI.map((wd) => <span key={wd} className="ag-cal__wd">{wd}</span>)}
          {bk.grade.map((cel) => cel.vazio
            ? <span key={cel.key} className="ag-cal__vazio"></span>
            : <button key={cel.key} type="button" disabled={cel.disabled}
                className={"ag-cal__dia" + (cel.hoje ? " ag-cal__dia--hoje" : "") + (cel.active ? " is-active" : "") + (cel.disabled ? " is-disabled" : "")}
                onClick={() => bk.selecionarData(cel.key)}>{cel.dia}</button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Horarios ---------- */
function Horarios({ bk }) {
  if (!bk.barbeiro && bk.temMultiplosProf) return <p className="ag-hint">Escolha um profissional para ver os horários.</p>;
  if (!bk.data) return <p className="ag-hint">Escolha um dia acima para ver os horários.</p>;
  if (!bk.horarios.length) return <p className="ag-hint">Nenhum horário disponível nesse dia. Tente outro. 🙏</p>;
  return (
    <>
      {bk.horarios.map((h) => {
        if (h.passou) return <button key={h.hora} type="button" className="ag-time is-disabled" disabled>{h.hora}</button>;
        if (h.ocupado) return <button key={h.hora} type="button" className="ag-time is-ocupado" title="Reservado — toque para ver quem marcou" onClick={() => bk.abrirDetalhe(bk.data, h.hora)}>{h.hora}<span className="ag-time__lock">🔒</span></button>;
        return <button key={h.hora} type="button" className={"ag-time" + (h.active ? " is-active" : "")} onClick={() => bk.selecionarHora(h.hora)}>{h.hora}</button>;
      })}
    </>
  );
}

/* ---------- Modal sucesso ---------- */
function SucessoModal({ bk }) {
  const b = bk.sucesso;
  return (
    <div className="ag-modal" onClick={(e) => { if (e.target === e.currentTarget) bk.limparSucesso(true); }}>
      <div className="ag-modal__box" id="ag-sucesso-corpo">
        <div className="ag-ok__check">✓</div>
        <h3>Horário confirmado!</h3>
        <p className="ag-ok__resumo"><strong>{b.service}</strong><br />com {bk.helpers.nomeBarbeiro(b.barber)}<br />
          {bk.helpers.formatarDataLonga(b.date)} às <strong>{b.time}</strong></p>
        <p className="ag-ok__nota">Toque no botão abaixo e é só apertar <strong>enviar</strong> pra avisar a barbearia 👇</p>
        <div className="ag-ok__acoes">
          <a className="btn btn--whats btn--lg" href={bk.helpers.confirmWhatsUrl(b)} target="_blank" rel="noopener">Confirmar pelo WhatsApp</a>
          <button type="button" className="btn btn--outline" onClick={() => bk.limparSucesso(true)}>Fechar</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Modal detalhe ---------- */
function DetalheModal({ bk }) {
  const [senha, setSenha] = useState("");
  const [err, setErr] = useState("");
  const slot = bk.detalheSlot;
  const quando = slot ? bk.helpers.formatarDataLonga(slot.date) + " às " + slot.hora : "";
  const b = bk.bookingDoSlot;
  const tenta = () => { if (!bk.autenticarDetalhe(senha)) setErr("Senha incorreta."); };

  return (
    <div className="ag-modal" onClick={(e) => { if (e.target === e.currentTarget) bk.fecharDetalhe(); }}>
      <div className="ag-modal__box" id="ag-detalhe-corpo">
        {!bk.detalheAuth ? (
          <>
            <h3>Horário reservado</h3>
            <p className="ag-ok__nota">{quando}</p>
            <p className="ag-hint">Digite a senha do dono para ver quem marcou.</p>
            <input type="password" className="ag-input" placeholder="Senha" inputMode="numeric" value={senha}
              onChange={(e) => setSenha(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") tenta(); }} />
            {err && <p className="ag-msg ag-msg--erro">{err}</p>}
            <div className="ag-modal__acoes">
              <button type="button" className="btn btn--gold" onClick={tenta}>Ver detalhes</button>
              <button type="button" className="btn btn--outline" onClick={bk.fecharDetalhe}>Fechar</button>
            </div>
          </>
        ) : b ? (
          <>
            <h3>Quem marcou</h3>
            <p className="ag-ok__resumo"><strong>{quando}</strong></p>
            <div className="ag-det">
              <div className="ag-det__linha"><span>Profissional</span><strong>{bk.helpers.nomeBarbeiro(b.barber)}</strong></div>
              <div className="ag-det__linha"><span>Nome</span><strong>{b.name}</strong></div>
              <div className="ag-det__linha"><span>WhatsApp</span><a href={bk.helpers.waUrl(b.phone)} target="_blank" rel="noopener">{bk.helpers.formatarTelefone(b.phone)}</a></div>
              <div className="ag-det__linha"><span>Serviço</span><strong>{b.service}</strong></div>
            </div>
            <div className="ag-modal__acoes">
              <a className="btn btn--gold" href={bk.helpers.waUrl(b.phone)} target="_blank" rel="noopener">Chamar no WhatsApp</a>
              <button type="button" className="btn btn--del-full" onClick={async () => { await bk.removerBooking(b.id); bk.fecharDetalhe(); }}>Remover horário</button>
              <button type="button" className="btn btn--outline" onClick={bk.fecharDetalhe}>Fechar</button>
            </div>
          </>
        ) : (
          <>
            <h3>Horário livre</h3>
            <p className="ag-hint">Esse horário não está mais reservado.</p>
            <div className="ag-modal__acoes"><button type="button" className="btn btn--outline" onClick={bk.fecharDetalhe}>Fechar</button></div>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- Modal admin (agenda do dia) ---------- */
function AdminModal({ bk, onClose }) {
  const [senha, setSenha] = useState("");
  const [err, setErr] = useState("");
  const tenta = () => { if (!bk.tentarLogin(senha)) setErr("Senha incorreta."); };
  const ehHoje = bk.adminDia === bk.helpers.hojeKey();
  const cont = bk.adminBookings.length
    ? bk.adminBookings.length + (bk.adminBookings.length > 1 ? " agendamentos" : " agendamento")
    : "sem agendamentos";

  return (
    <div className="ag-modal" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ag-modal__box" id="ag-admin-corpo">
        {!bk.adminAuth ? (
          <>
            <h3>Gerenciar agendamentos</h3>
            <p className="ag-hint">Digite a senha para ver e remover horários.</p>
            <input type="password" className="ag-input" placeholder="Senha" inputMode="numeric" value={senha}
              onChange={(e) => setSenha(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") tenta(); }} />
            {err && <p className="ag-msg ag-msg--erro">{err}</p>}
            <div className="ag-modal__acoes">
              <button type="button" className="btn btn--gold" onClick={tenta}>Entrar</button>
              <button type="button" className="btn btn--outline" onClick={onClose}>Fechar</button>
            </div>
          </>
        ) : (
          <>
            <div className="ag-agenda">
              {bk.temMultiplosProf && (
                <div className="ag-agenda__barbeiros">
                  {bk.nc.profissionais.map((p) => (
                    <button key={p.id} type="button" className={"ag-agenda__barb" + (bk.adminBarbeiro === p.id ? " is-active" : "")} onClick={() => bk.setAdminBarbeiro(p.id)}>
                      <img className="ag-agenda__barb-foto" src={p.foto} alt={p.nome} loading="lazy" width="44" height="44" />
                      <span className="ag-agenda__barb-nome">{p.nome}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="ag-cal__nav" style={{ marginBottom: ".8rem" }}>
                <button type="button" className="ag-cal__seta" onClick={() => bk.adminMudarDia(-1)} aria-label="Dia anterior">‹</button>
                <span className="ag-cal__titulo">{bk.helpers.formatarDataAgenda(bk.adminDia)}{ehHoje ? " · hoje" : ""}</span>
                <button type="button" className="ag-cal__seta" onClick={() => bk.adminMudarDia(1)} aria-label="Próximo dia">›</button>
              </div>
              <p className="ag-agenda__cont">{cont}{bk.demo ? " · demonstração" : ""}</p>
              {bk.adminBookings.length === 0 ? (
                <p className="ag-hint ag-agenda__vazio">Nenhum horário marcado nesse dia. 🎉</p>
              ) : (
                <ul className="ag-lista">
                  {bk.adminBookings.map((b) => (
                    <li key={b.id} className="ag-lista__item">
                      <div className="ag-lista__info">
                        <span className="ag-lista__topo"><strong className="ag-lista__hora">{b.time}</strong><span className="ag-lista__nome">{b.name}</span></span>
                        <span className="ag-lista__sub">{b.service} · {bk.helpers.formatarTelefone(b.phone)}</span>
                      </div>
                      <div className="ag-lista__acoes">
                        <a href={bk.helpers.waUrl(b.phone)} target="_blank" rel="noopener" className="ag-wa" aria-label="Chamar no WhatsApp">💬</a>
                        <button type="button" className="ag-del" aria-label="Remover" onClick={() => bk.removerBooking(b.id)}>🗑️</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="ag-modal__acoes">
              {!ehHoje && <button type="button" className="btn btn--outline" onClick={bk.adminHoje}>Hoje</button>}
              <button type="button" className="btn btn--outline" onClick={onClose}>Fechar</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
