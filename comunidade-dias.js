/* ==========================================================
   comunidade-dias.js — "Dias na Terra" e o plano do ano, dentro da Comunidade (#dias).

   O que mostra: quantos dias a pessoa já viveu (um número só), o que vem a
   seguir (aniversário, estação, lua cheia, eclipse visível no país dela) e um
   plano do ano com a estrutura do painel Metas 2027: até três áreas, cada uma
   com meta, hábito e ritmo esperado; a semente de hoje; os hábitos da semana;
   um dia de revisão.

   Decisões (dez 2026):
   - Sem localização automática, como no resto da Comunidade: o hemisfério vem
     da cidade escolhida. Sem cidade, a pessoa escolhe "norte" ou "sul".
   - Tudo fica só neste aparelho (localStorage). Nada vai para o Firestore: são
     dados pessoais e emocionais, e a auditoria de dados vem antes. Guardar o
     plano na conta será uma opção que a pessoa liga, numa versão seguinte.
   - Poucas perguntas: o que já sabemos vem sugerido e diz de onde veio.
     · Áreas: dos motivos com que a pessoa entrou na comunidade.
     · Hábito de "Corpo e mente": dos check-ins das práticas (hora habitual e
       quantas vezes saiu mais leve), lidos neste aparelho.
     · Dois caminhos: Rápido (2 perguntas) ou Completo (6, já pré-preenchidas).
   - Quem chega tenso hoje (check-in 1 ou 2) vê primeiro a calma; o plano fica
     a um toque, nunca escondido de vez. Sob stress o córtex pré-frontal, que
     planeia, funciona pior: pedir planos nessa hora gera culpa, não direção.
   - Só tokens do design system e componentes da página (com-cartao, com-pri,
     com-opt, com-acao, com-campo); StepIndicator em texto; ícone `alert`.

   Astronomia: estações pelas fórmulas de Jean Meeus (erro de minutos); fases da
   Lua aproximadas (± meio dia); eclipses da NASA (F. Espenak) até 2030.
   ========================================================== */

import * as ceu from "./comunidade-ceu.js";
import { criarCampoCidade } from "./campo-cidade.js";

const DIA = 864e5;
const LUA = 29.530589;
const LUA_NOVA = Date.UTC(2000, 0, 6, 18, 14);
const CHAVE = "nm-dias";
/* Ícone `alert` do design system (traço 1.8): erros, sempre com texto, em accent-dark. */
const ALERTA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5"/><path d="M12 16.4v.1"/></svg>';

/* Eclipses até 2030 (NASA), sem os penumbrais (quase não se veem). `p` = países (código da cidade) onde se vê. */
const ECLIPSES = [
  ["2027-02-06", "sol", "CL AR BR"], ["2027-08-02", "sol", "ES PT FR IT"], ["2028-01-12", "lua", "PT ES FR IT BR"],
  ["2028-01-26", "sol", "PT ES BR"], ["2028-07-06", "lua", "PT ES FR IT"], ["2028-07-22", "sol", "AU NZ"],
  ["2028-12-31", "lua", "PT ES FR IT"], ["2029-01-14", "sol", "US CA MX"], ["2029-07-11", "sol", "CL AR"],
  ["2029-12-05", "sol", "CL AR"], ["2030-06-01", "sol", "FR IT ES"], ["2030-06-15", "lua", "PT ES FR IT"],
  ["2030-11-25", "sol", "ZA AU"]
].map(([d, k, p]) => ({ d: new Date(d + "T12:00"), k, p: p.split(" ") }));

/* Áreas do plano. Os motivos de entrada (sono, calma, foco, prof) sugerem as primeiras. */
const AREAS = ["corpo", "trabalho", "projeto", "aprender", "relacoes", "dinheiro"];
const DO_MOTIVO = { sono: "corpo", calma: "corpo", foco: "trabalho", prof: "trabalho" };
const MAX_AREAS = 3;

/* ---------- Guardar (só neste aparelho) ---------- */
const lerJSON = (store, k, d) => { try { return JSON.parse(store.getItem(k)) ?? d; } catch { return d; } };
const PLANO_VAZIO = { visao: "", areas: [], metas: {}, habitos: {}, horas: "", revisao: "dom", trava: "", semente: "", sementeDia: "" };
let E = Object.assign({ data: "", hora: "", ate: "", hemi: "", natal: "", hindi: false, ano: null, progresso: {}, semana: {}, feito: {}, cofre: { meta: 0, guardado: 0 } }, lerJSON(localStorage, CHAVE, {}));
/* Estado de ecrã: não se guarda. */
/* O céu abre sempre no mapa ocidental, o calendário em que vivemos; os outros só quando se escolhem
   (pedido do Lucas, dez 2026). Antes guardava-se o último mapa visto e a página abria no chinês. */
delete E.mapa;
/* Até que ano planejar: só existe se a pessoa escolher. Antes havia uma idade já preenchida (50), que assustou
   pessoas nos testes de usabilidade (dez 2026). Quem tinha escrito outra idade mantém-na, em ano; os 50 saem. */
if (E.alvo) {
  if (E.alvo !== 50 && E.data && !E.ate) E.ate = Number(E.data.slice(0, 4)) + E.alvo;
  delete E.alvo;
}
const anoAte = () => (Number(E.ate) >= new Date().getFullYear() ? Number(E.ate) : null);
const LIMITE_ATE = 80;
/** Um ano escrito à mão: devolve-o se servir, "" se vier vazio, null se não servir. */
const lerAte = (v) => { const n = parseInt(v, 10), y = new Date().getFullYear(); return !String(v).trim() ? "" : n >= y && n <= y + LIMITE_ATE ? n : null; };
let V = { editar: false, ate: false, erroAte: false, erro: false, modo: null, passo: -1, rascunho: null, mesmoAssim: false, mudarProg: null, ceu: false, ceuErro: "", natal: null, cena: null, mapa: "ocidental" };
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch { /* sem storage: fica só em memória */ } };

/* ---------- Contas ---------- */
const nasc = () => {
  if (!E.data) return null;
  const [y, m, d] = E.data.split("-").map(Number);
  const [h, mi] = (E.hora || "12:00").split(":").map(Number);
  const n = new Date(y, m - 1, d, h, mi);
  return n < new Date() ? n : null;
};
const meiaNoite = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const diasAte = (d, agora) => Math.round((meiaNoite(d) - meiaNoite(agora)) / DIA);
const anivEm = (b, ano) => new Date(ano, b.getMonth(), b.getDate(), b.getHours(), b.getMinutes());
function proximoAniv(b, agora) { let a = anivEm(b, agora.getFullYear()); if (meiaNoite(a) < meiaNoite(agora)) a = anivEm(b, agora.getFullYear() + 1); return a; }
const idade = (b, agora) => { let a = agora.getFullYear() - b.getFullYear(); if (meiaNoite(agora) < meiaNoite(anivEm(b, agora.getFullYear()))) a--; return a; };
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const segunda = (d) => { const x = meiaNoite(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return ymd(x); };

function estacoes(ano) {
  const Y = (ano - 2000) / 1000, jd = [
    2451623.80984 + 365242.37404 * Y + 0.05169 * Y * Y - 0.00411 * Y ** 3 - 0.00057 * Y ** 4,
    2451716.56767 + 365241.62603 * Y + 0.00325 * Y * Y + 0.00888 * Y ** 3 - 0.00030 * Y ** 4,
    2451810.21715 + 365242.01767 * Y - 0.11575 * Y * Y + 0.00337 * Y ** 3 + 0.00078 * Y ** 4,
    2451900.05952 + 365242.74049 * Y - 0.06223 * Y * Y - 0.00823 * Y ** 3 + 0.00032 * Y ** 4
  ];
  return jd.map((j) => new Date((j - 2440587.5) * DIA));
}
const idadeLua = (agora) => ((((agora - LUA_NOVA) / DIA / LUA) % 1) + 1) % 1;
function proximaFase(agora, frac) { const n = (agora - LUA_NOVA) / DIA / LUA; let k = Math.floor(n) + frac; if (k <= n) k += 1; return new Date(LUA_NOVA + k * LUA * DIA); }
const FASES = ["dias_f_nova", "dias_f_cresc", "dias_f_qc", "dias_f_cg", "dias_f_cheia", "dias_f_mg", "dias_f_qm", "dias_f_ming"];
const faseDe = (a) => FASES[a < 0.034 || a > 0.966 ? 0 : a < 0.216 ? 1 : a < 0.284 ? 2 : a < 0.466 ? 3 : a < 0.534 ? 4 : a < 0.716 ? 5 : a < 0.784 ? 6 : 7];
/* Hemisfério: da cidade (lat), senão da escolha. Perto do equador (|lat| < 8) não há quatro estações. */
const hemisferio = (cidade) => (cidade && typeof cidade.lat === "number" ? (Math.abs(cidade.lat) < 8 ? "e" : cidade.lat < 0 ? "s" : "n") : E.hemi);
const NOMES = { n: ["dias_e_prim", "dias_e_ver", "dias_e_out", "dias_e_inv"], s: ["dias_e_out", "dias_e_inv", "dias_e_prim", "dias_e_ver"], e: ["dias_eq0", "dias_eq1", "dias_eq2", "dias_eq3"] };
function proximaEstacao(agora) {
  return [...estacoes(agora.getFullYear()), ...estacoes(agora.getFullYear() + 1)].map((d, i) => ({ d, i: i % 4 })).find((x) => x.d > agora);
}

/* O ano do plano: em dezembro já se planeia o ano seguinte; no resto do ano, o corrente. */
const anoDoPlano = (agora) => (agora.getMonth() === 11 ? agora.getFullYear() + 1 : agora.getFullYear());
/* Ritmo esperado: quanto do ano do plano já passou (0 antes de começar). */
function ritmo(agora) { const y = anoDoPlano(agora), a = new Date(y, 0, 1), b = new Date(y + 1, 0, 1); return Math.max(0, Math.min(1, (agora - a) / (b - a))); }

/* ---------- O que já sabemos (só neste aparelho e na ficha) ---------- */
function checkins() {
  const lista = lerJSON(localStorage, "nm-checkins", []);
  const ult = Array.isArray(lista) ? lista.slice(-12) : [];
  const leves = ult.filter((x) => x && x.depois === "leve").length;
  const horas = ult.map((x) => new Date(x.t).getHours()).filter((h) => !Number.isNaN(h));
  const turno = (h) => (h < 12 ? "manha" : h < 18 ? "tarde" : "noite");
  const conta = horas.reduce((m, h) => ((m[turno(h)] = (m[turno(h)] || 0) + 1), m), {});
  const habitual = Object.entries(conta).sort((a, b) => b[1] - a[1])[0]?.[0] || "";
  return { n: ult.length, leves, habitual };
}
/* Chega tenso hoje? O check-in "antes" desta visita, ou o último das últimas 3 horas, em 1 ou 2. */
function chegaTenso() {
  const agora = Date.now();
  const antes = lerJSON(sessionStorage, "nm-checkin-antes", null);
  if (antes && antes.v <= 2 && agora - antes.t < 3 * 36e5) return true;
  const lista = lerJSON(localStorage, "nm-checkins", []);
  const u = Array.isArray(lista) ? lista[lista.length - 1] : null;
  return Boolean(u && u.antes && u.antes <= 2 && u.depois !== "leve" && agora - u.t < 3 * 36e5);
}
function sugestoes({ motivos, t }) {
  const doMotivo = [...new Set((motivos || []).map((m) => DO_MOTIVO[m]).filter(Boolean))];
  const areas = doMotivo.length ? doMotivo : ["corpo"];
  const ci = checkins();
  const habitos = {};
  if (ci.n >= 3 && ci.habitual) habitos.corpo = t(`dias_hab_${ci.habitual}`);
  const porque = {
    areas: doMotivo.length ? t("dias_porque_areas", { m: (motivos || []).filter((m) => DO_MOTIVO[m]).map((m) => t("mot_" + m).toLowerCase()).join(", ") }) : "",
    habito: ci.n >= 3 && ci.habitual ? t("dias_porque_hab", { n: ci.n, l: ci.leves }) : ""
  };
  return { areas, habitos, porque };
}

/* ---------- Desenhar ---------- */
const lingua = () => document.documentElement.lang || "pt-BR";
const minuscula = (s) => s.charAt(0).toLowerCase() + s.slice(1);

export function telaDias(ctx) {
  const { cidade } = ctx;
  const b = nasc();
  const hemi = hemisferio(cidade);
  if (!b || V.editar || !hemi) return formulario({ ...ctx, hemi });
  if (V.passo >= 0) return passoPlano(ctx);
  const { t, esc } = ctx;
  const agora = new Date();
  const fmt = (n) => n.toLocaleString(lingua());
  const quando = (d) => d.toLocaleDateString(lingua(), { day: "numeric", month: "long" });
  const dias = (n) => (n === 0 ? t("dias_hoje") : n === 1 ? t("dias_1") : t("dias_n", { n: fmt(n) }));
  const vividos = Math.floor((agora - b) / DIA);
  const a = idade(b, agora), prox = proximoAniv(b, agora), falta = diasAte(prox, agora);

  const seguir = [{ nome: t("dias_aniv"), d: prox, sub: t("dias_faz", { a: a + (falta === 0 ? 0 : 1) }) }];
  const est = proximaEstacao(agora);
  if (est) seguir.push({ nome: t(NOMES[hemi][est.i]), d: est.d, sub: quando(est.d) });
  const lua = proximaFase(agora, 0.5);
  seguir.push({ nome: t("dias_lua"), d: lua, sub: quando(lua) });
  const ecl = cidade && ECLIPSES.find((x) => x.d > agora && diasAte(x.d, agora) <= 120 && x.p.includes(cidade.pais));
  if (ecl) seguir.push({ nome: t(ecl.k === "sol" ? "dias_ecl_sol" : "dias_ecl_lua"), d: ecl.d, sub: t("dias_ecl_d", { c: cidade.nome }) });
  seguir.sort((x, y) => x.d - y.d);
  const notaHemi = hemi === "e" ? t("dias_nota_e") : cidade ? t("dias_nota_c", { h: minuscula(t(hemi === "s" ? "dias_sul" : "dias_norte")), c: cidade.nome }) : t(hemi === "s" ? "dias_sul" : "dias_norte");

  return `
  <section class="com-cartao com-dias-topo" aria-labelledby="dias-n">
    <div class="com-dias-cab">
      <div>
        <p class="com-sobre">${t("dias_t")}</p>
        <div class="com-dias-n" id="dias-n">${fmt(vividos)}</div>
        <p class="com-dias-u">${t("dias_vividos")}</p>
        <p class="com-suave">${falta === 0 ? esc(t("dias_parabens", { a })) : esc(t("dias_idade", { a, n: fmt(falta), p: a + 1 }))}</p>
        <p class="com-dias-frase">${t("dias_frase")}</p>
      </div>
      ${orbita(b, agora)}
    </div>
    <div class="com-linha"><button class="com-acao" type="button" data-d="editar">${t("dias_mudar")}</button></div>
  </section>

  <section class="com-cartao" aria-labelledby="dias-seg">
    <h2 class="com-dias-h com-dias-h--peq" id="dias-seg">${t("dias_seguir")}</h2>
    <ul class="com-dias-lista">${seguir.map((x) => `<li><span>${esc(x.nome)}<small>${esc(x.sub)}</small></span><b>${dias(diasAte(x.d, agora))}</b></li>`).join("")}</ul>
    <p class="com-suave com-peq">${esc(notaHemi)}</p>
  </section>

  ${cartaoCeu({ t, esc })}

  ${E.ano ? planoPronto({ ...ctx, agora, b }) : planoInicio({ ...ctx, agora })}`;
}

/* A coluna da direita: o céu de hoje e o caminho até à idade escolhida. Leve, nada a fazer. */
export function direitaDias({ t, esc, cidade }) {
  const b = nasc();
  if (!b || !hemisferio(cidade)) return "";
  const agora = new Date();
  const fmt = (n) => n.toLocaleString(lingua());
  const id = idadeLua(agora), fase = faseDe(id);
  const cheia = diasAte(proximaFase(agora, 0.5), agora);
  const est = proximaEstacao(agora);
  const hemi = hemisferio(cidade);
  const hora = est ? est.d.toLocaleTimeString(lingua(), { hour: "2-digit", minute: "2-digit" }) : "";
  const estTxt = est && hemi !== "e" ? t("dias_ceu_est", { e: t(NOMES[hemi][est.i]), d: est.d.toLocaleDateString(lingua(), { day: "numeric", month: "long" }), h: hora }) : "";
  return `<aside class="com-dir" aria-label="${t("dias_dir_aria")}">
    <section class="com-cartao com-cartao--p" aria-labelledby="dias-ceu">
      <h3 id="dias-ceu" class="com-dir-t">${t("dias_ceu_t")}</h3>
      <div class="com-dias-lua">${luaSvg(id)}<p><span>${t(fase)}</span><small>${cheia === 0 ? t("dias_cheia_hoje") : t("dias_cheia_em", { n: cheia })}</small></p></div>
      ${estTxt ? `<p class="com-suave com-peq">${esc(estTxt)}</p>` : ""}
    </section>
    ${cartaoAte({ t, esc, agora, fmt })}
  </aside>`;
}

/* O céu do nascimento: um convite pequeno; só carrega e calcula quando a pessoa pede.
   Contas em comunidade-ceu.js, mapas em ceu-mapas.js, desenho em ceu-cena.js. */
function cartaoCeu({ t, esc }) {
  const abre = (h, classe = "com-cartao ") => `<section class="${classe}com-ceu" id="dias-ceu-nasc" aria-labelledby="dias-nasc-t"><h2 class="com-dias-h com-dias-h--peq${h}" id="dias-nasc-t">${t("ceu_t")}</h2>`;
  const natal = ceu.cidadeNatal(E.natal);
  if (V.ceu) {
    return `${abre("")}
      <form class="com-novo com-dias-form" data-d-f="ceu" novalidate>
        <div data-ceu-cidade></div>
        <label class="com-sel">${t("dias_hora_l")}<input class="com-campo" type="time" name="hora" value="${esc(E.hora)}"></label>
        ${V.ceuErro ? `<p class="com-dias-erro" id="ceu-erro" role="alert">${ALERTA}${t(V.ceuErro)}</p>` : ""}
        <div class="com-linha"><button class="com-pri" type="submit">${t("ceu_ver")}</button><button class="com-acao" type="button" data-d="ceu-fechar">${t("dias_cancelar")}</button></div>
        <p class="com-suave com-peq">${t("dias_privado")}</p>
      </form></section>`;
  }
  if (!natal) {
    return `${abre("")}<p class="com-suave">${t("ceu_d")}</p>
      <div class="com-linha"><button class="com-opt" type="button" data-d="ceu-abrir">${t("ceu_abrir")}</button></div></section>`;
  }
  if (V.ceuErro) {
    return `${abre("")}<p class="com-suave">${t(V.ceuErro)}</p>
      <div class="com-linha"><button class="com-opt" type="button" data-d="ceu-tentar">${t("ceu_tentar")}</button></div></section>`;
  }
  return `${abre(" com-ceu-oculto", "")}
    <div data-ceu-cena><p class="com-suave">${t("um_momento")}</p></div>
    <p class="com-dias-frase">${t("ceu_pergunta")}</p>
    <div class="com-linha"><button class="com-acao" type="button" data-d="ceu-abrir">${t("ceu_mudar")}</button><button class="com-acao" type="button" data-d="ceu-tirar">${t("ceu_tirar")}</button></div>
  </section>`;
}

function luaSvg(idade) {
  // Parte iluminada: meio disco mais uma elipse (o terminador) cuja largura segue a fase.
  // Crescente acesa à direita, minguante à esquerda (como se vê no hemisfério norte).
  const f = Math.cos(idade * 2 * Math.PI), rx = (Math.abs(f) * 14).toFixed(2);
  const cresce = idade < 0.5;
  const lado = cresce ? 1 : 0;
  const term = cresce ? (f > 0 ? 0 : 1) : (f < 0 ? 0 : 1);
  return `<svg class="com-dias-luasvg" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><circle cx="16" cy="16" r="14" class="l-fundo"/><path class="l-luz" d="M16 2 A14 14 0 0 ${lado} 16 30 A${rx} 14 0 0 ${term} 16 2 Z"/></svg>`;
}

function planoInicio({ t, esc, agora, motivos }) {
  const y = anoDoPlano(agora);
  const faltaAno = diasAte(new Date(y, 0, 1), agora);
  if (chegaTenso() && !V.mesmoAssim) {
    return `<section class="com-cartao" aria-labelledby="dias-calma">
      <h2 class="com-dias-h com-dias-h--peq" id="dias-calma">${t("dias_tenso_t")}</h2>
      <p class="com-suave">${t("dias_tenso_d")}</p>
      <div class="com-linha"><a class="com-pri" href="index.html">${t("dias_tenso_calma")}</a><button class="com-acao" type="button" data-d="mesmo-assim">${t("dias_tenso_mesmo")}</button></div>
    </section>`;
  }
  return `<section class="com-cartao" aria-labelledby="dias-ano">
    <h2 class="com-dias-h com-dias-h--peq" id="dias-ano">${t("dias_ano_t", { y })}</h2>
    <p class="com-suave">${faltaAno > 0 ? esc(t("dias_ano_d", { n: faltaAno, y })) : esc(t("dias_ano_d2", { y }))}</p>
    <div class="com-linha">
      <button class="com-pri" type="button" data-d="rapido">${t("dias_rapido")}</button>
      <button class="com-opt" type="button" data-d="completo">${t("dias_completo")}</button>
    </div>
    <p class="com-suave com-peq">${t("dias_privado_plano")}</p>
  </section>`;
}

/* As escolhas são "daqui a quanto tempo", nunca uma idade: servem a quem tem 20 e a quem tem 80. */
function escolhasAte({ t }) {
  const y = new Date().getFullYear(), ate = anoAte(), atalhos = [1, 3, 5, 10].map((n) => [n, y + n]);
  const anos = (n) => new Intl.NumberFormat(lingua(), { style: "unit", unit: "year", unitDisplay: "long" }).format(n);
  return `<div class="com-linha com-dias-chips" role="group" aria-label="${t("dias_pq_horizonte")}">${atalhos.map(([n, v]) => `<button class="com-opt ${ate === v ? "is-on" : ""}" type="button" data-d="ate" data-v="${v}" aria-pressed="${ate === v}">${anos(n)}</button>`).join("")}</div>
    <label class="com-sel com-dias-campo">${t("dias_outro_ano")}<input class="com-campo" type="number" name="ate" min="${y}" max="${y + LIMITE_ATE}" inputmode="numeric" value="${ate && !atalhos.some(([, v]) => v === ate) ? ate : ""}"></label>`;
}
function cartaoAte({ t, esc, agora, fmt }) {
  const ate = anoAte(), abre = (h) => `<section class="com-cartao com-cartao--p" aria-labelledby="dias-alvo"><h3 id="dias-alvo" class="com-dir-t">${h}</h3>`;
  if (V.ate) {
    return `${abre(t("dias_pq_horizonte"))}<form class="com-novo com-dias-form" data-d-f="ate" novalidate>${escolhasAte({ t })}
      ${V.erroAte ? `<p class="com-dias-erro" role="alert">${ALERTA}${erroAno(t)}</p>` : ""}
      <div class="com-linha"><button class="com-pri" type="submit">${t("dias_guardar")}</button><button class="com-acao" type="button" data-d="ate-fechar">${t("dias_cancelar")}</button></div></form></section>`;
  }
  if (!ate) {
    return `${abre(t("dias_longe_t"))}<p class="com-suave com-peq">${t("dias_longe_d")}</p>
      <div class="com-linha"><button class="com-opt" type="button" data-d="ate-abrir">${t("dias_longe_b")}</button></div></section>`;
  }
  return `${abre(esc(t("dias_ate", { a: ate })))}<p class="com-suave com-peq">${esc(t("dias_ate_d", { n: fmt(diasAte(new Date(ate, 11, 31), agora)) }))}</p>
    <div class="com-linha"><button class="com-acao" type="button" data-d="ate-abrir">${t("dias_ate_mudar")}</button><button class="com-acao" type="button" data-d="ate-tirar">${t("ceu_tirar")}</button></div></section>`;
}
const erroAno = (t) => { const y = new Date().getFullYear(); return t("dias_erro_ano", { a: y, b: y + LIMITE_ATE }); };

function formulario({ t, esc, cidade, hemi }) {
  const precisaHemi = !cidade;
  return `
  <section class="com-cartao" aria-labelledby="dias-q">
    <p class="com-sobre">${t("dias_t")}</p>
    <h2 id="dias-q">${t("dias_q")}</h2>
    <p class="com-suave">${t("dias_q_d")}</p>
    <form class="com-novo com-dias-form" data-d-f="nasc" novalidate>
      <div class="com-dias-2">
        <label class="com-sel">${t("dias_data_l")}<input class="com-campo" type="date" name="data" value="${esc(E.data)}" required ${V.erro ? 'aria-invalid="true" aria-describedby="dias-erro"' : ""}></label>
        <label class="com-sel">${t("dias_hora_l")}<input class="com-campo" type="time" name="hora" value="${esc(E.hora)}"></label>
      </div>
      ${precisaHemi ? `<fieldset class="com-dias-hemi"><legend>${t("dias_hemi_l")}</legend><div class="com-linha">
        <button class="com-opt ${hemi === "n" ? "is-on" : ""}" type="button" data-d="hemi" data-v="n" aria-pressed="${hemi === "n"}">${t("dias_norte")}</button>
        <button class="com-opt ${hemi === "s" ? "is-on" : ""}" type="button" data-d="hemi" data-v="s" aria-pressed="${hemi === "s"}">${t("dias_sul")}</button>
      </div></fieldset>` : ""}
      ${V.erro ? `<p class="com-dias-erro" id="dias-erro" role="alert">${ALERTA}${t(V.erro)}</p>` : ""}
      <div class="com-linha">
        <button class="com-pri" type="submit">${t("dias_contar")}</button>
        ${V.editar && nasc() ? `<button class="com-acao" type="button" data-d="cancelar">${t("dias_cancelar")}</button>` : ""}
      </div>
      <p class="com-suave com-peq">${t("dias_privado")}</p>
    </form>
  </section>`;
}

/* ---------- As perguntas ---------- */
const PASSOS = { rapido: ["um", "semente"], completo: ["horizonte", "visao", "areas", "metas", "habitos", "ritmo", "semente"] };
const nomeArea = (t, id) => t("dias_a_" + id);

function passoPlano({ t, esc }) {
  const lista = PASSOS[V.modo], k = lista[V.passo], n = lista.length, R = V.rascunho, y = anoDoPlano(new Date());
  const tituloId = "dias-pq";
  let corpo = "";
  if (k === "um") corpo = `<textarea class="com-campo com-dias-area" id="dias-r" name="um" maxlength="400" aria-labelledby="${tituloId}">${esc(R.metas[R.areas[0]] || "")}</textarea>
    <fieldset class="com-dias-hemi"><legend>${t("dias_rapido_areas")}</legend><div class="com-linha com-dias-chips">${AREAS.map((a) => { const on = R.areas[0] === a; return `<button class="com-opt ${on ? "is-on" : ""}" type="button" data-d="area-um" data-v="${a}" aria-pressed="${on}">${nomeArea(t, a)}</button>`; }).join("")}</div></fieldset>
    ${R.porque.areas ? `<p class="com-suave com-peq">${esc(R.porque.areas)}</p>` : ""}
    <p class="com-suave com-peq">${t("dias_mais_coisas")} <button class="com-acao" type="button" data-d="ir-completo">${t("dias_completo")}</button></p>`;
  if (k === "horizonte") corpo = escolhasAte({ t });
  if (k === "visao") corpo = `<textarea class="com-campo com-dias-area" id="dias-r" name="visao" maxlength="600" aria-labelledby="${tituloId}">${esc(R.visao)}</textarea>`;
  if (k === "semente") corpo = `<textarea class="com-campo com-dias-area" id="dias-r" name="semente" maxlength="300" aria-labelledby="${tituloId}">${esc(R.semente)}</textarea>`;
  if (k === "areas") corpo = `<div class="com-linha com-dias-chips" role="group" aria-labelledby="${tituloId}">${AREAS.map((a) => { const on = R.areas.includes(a); return `<button class="com-opt ${on ? "is-on" : ""}" type="button" data-d="area" data-v="${a}" aria-pressed="${on}">${nomeArea(t, a)}</button>`; }).join("")}</div>
    <p class="com-suave com-peq">${R.areas.length >= MAX_AREAS ? t("dias_areas_max") : t("dias_areas_n", { n: R.areas.length })}${R.porque.areas ? " " + esc(R.porque.areas) : ""}</p>`;
  if (k === "metas" || k === "habitos") corpo = R.areas.map((a) => `<label class="com-sel com-dias-campo">${nomeArea(t, a)}<input class="com-campo" type="text" name="${k}:${a}" maxlength="140" value="${esc((k === "metas" ? R.metas : R.habitos)[a] || "")}" placeholder="${esc(t(`dias_ex_${k === "metas" ? "meta" : "hab"}_${a}`))}"></label>`).join("")
    + (k === "habitos" && R.porque.habito ? `<p class="com-suave com-peq">${esc(R.porque.habito)}</p>` : "");
  if (k === "ritmo") corpo = `<div class="com-dias-2">
      <label class="com-sel">${t("dias_horas_l")}<input class="com-campo" type="number" name="horas" min="1" max="60" inputmode="numeric" value="${esc(R.horas)}"></label>
    </div>
    <fieldset class="com-dias-hemi"><legend>${t("dias_rev_l")}</legend><div class="com-linha">${["sab", "dom", "seg"].map((d) => `<button class="com-opt ${R.revisao === d ? "is-on" : ""}" type="button" data-d="rev" data-v="${d}" aria-pressed="${R.revisao === d}">${t("dias_d_" + d)}</button>`).join("")}</div></fieldset>
    <label class="com-sel com-dias-campo">${t("dias_trava_l")}<input class="com-campo" type="text" name="trava" maxlength="140" value="${esc(R.trava)}" placeholder="${esc(t("dias_trava_ex"))}"></label>`;
  return `
  <section class="com-cartao" aria-labelledby="${tituloId}">
    <p class="com-sobre">${esc(t("dias_passo", { n: V.passo + 1, total: n, nome: t("dias_pn_" + k) }))}</p>
    <div class="com-dias-trilho" aria-hidden="true"><i style="width:${((V.passo + 1) / n) * 100}%"></i></div>
    <form class="com-novo com-dias-form" data-d-f="plano">
      <h2 class="com-dias-h" id="${tituloId}">${esc(t(k === "visao" && !anoAte() ? "dias_pq_visao_livre" : "dias_pq_" + k, { a: anoAte(), y }))}</h2>
      <p class="com-suave">${t("dias_pd_" + k)}</p>
      ${corpo}
      ${V.erro ? `<p class="com-dias-erro" id="dias-erro" role="alert">${ALERTA}${V.erro === "dias_erro_ano" ? erroAno(t) : t(V.erro)}</p>` : ""}
      <div class="com-linha">
        <button class="com-acao" type="button" data-d="voltar">${t("dias_voltar")}</button>
        <button class="com-pri" type="submit">${t(V.passo === n - 1 ? "dias_ver_plano" : "dias_continuar")}</button>
      </div>
      ${V.passo === 0 ? `<p class="com-suave com-peq">${t("dias_porque")}</p>` : ""}
    </form>
  </section>`;
}

/* ---------- O plano pronto ---------- */
/* Copo (componente do design system): a água sobe com o progresso; a linha tracejada é o ritmo esperado.
   A superfície ondula ao ritmo da respiração-mestra; com menos movimento, fica parada. */
export function copoSvg(p, r, id, rotulo) {
  const topo = 10, fundo = 94, h = fundo - topo;
  const nivel = (fundo - (h * p) / 100).toFixed(1), ry = (fundo - h * r).toFixed(1);
  const forma = "M12 8 L68 8 L62 89 Q61 96 54 96 L26 96 Q19 96 18 89 Z";
  return `<svg class="com-copo" viewBox="0 0 80 100" role="img" aria-label="${rotulo}" focusable="false">
    <defs><clipPath id="copo-${id}"><path d="${forma}"/></clipPath></defs>
    ${p > 0 ? `<g clip-path="url(#copo-${id})"><g class="com-copo-nivel" style="transform:translateY(${nivel}px)"><path class="com-copo-agua" d="M-80 0 Q-70 -3 -60 0 T-40 0 T-20 0 T0 0 T20 0 T40 0 T60 0 T80 0 T100 0 T120 0 V110 H-80 Z"/></g></g>` : ""}
    ${r > 0 && r < 1 ? `<line class="com-copo-ritmo" x1="14" x2="66" y1="${ry}" y2="${ry}"/>` : ""}
    <path class="com-copo-vidro" d="${forma}"/>
  </svg>`;
}
const moeda = (cidade) => (cidade?.pais === "BR" ? "BRL" : "EUR");
const dinheiroFmt = (n, cidade) => { try { return new Intl.NumberFormat(lingua(), { style: "currency", currency: moeda(cidade), maximumFractionDigits: 0 }).format(n); } catch { return String(n); } };
const pctCofre = () => (E.cofre?.meta > 0 ? Math.max(0, Math.min(100, Math.round((E.cofre.guardado / E.cofre.meta) * 100))) : null);

function planoPronto({ t, esc, agora, b, cidade }) {
  const P = E.ano, y = anoDoPlano(agora), hoje = ymd(agora), sem = segunda(agora);
  const fmt = (n) => n.toLocaleString(lingua());
  const horas = parseInt(P.horas, 10) || 0;
  const faltaAno = diasAte(new Date(y, 0, 1), agora);
  const r = ritmo(agora);
  const nAreas = P.areas.length;
  const resumo = [faltaAno > 0 ? t("dias_res_falta", { n: faltaAno, y }) : "", horas ? t("dias_res_horas", { h: horas, total: fmt(horas * 52) }) : "", P.trava ? t("dias_res_trava", { x: minuscula(P.trava) }) : ""].filter(Boolean).join(" ");
  const semana = E.semana[sem] || {};
  // A semente vale para o dia em que foi escrita; noutro dia pede uma nova.
  const sementeHoje = P.semente && P.sementeDia === hoje;
  const feito = Boolean(E.feito[hoje]);
  const rev = lingua().startsWith("en") ? t("dias_d_" + P.revisao) : t("dias_d_" + P.revisao).toLocaleLowerCase(lingua());
  return `
  <section class="com-cartao" aria-labelledby="dias-plano-t">
    <p class="com-sobre">${t("dias_plano_t")}</p>
    <h2 class="com-dias-h" id="dias-plano-t">${esc(t(nAreas === 1 ? "dias_plano_h1" : "dias_plano_h", { y, n: nAreas }))}</h2>
    ${resumo ? `<p class="com-suave">${esc(resumo)}</p>` : ""}
    ${P.visao ? `<blockquote class="com-dias-visao">${esc(P.visao)}</blockquote>` : ""}
  </section>

  <section class="com-cartao" aria-labelledby="dias-hoje">
    <h2 class="com-dias-h com-dias-h--peq" id="dias-hoje">${t("dias_hoje_t")}</h2>
    ${sementeHoje
      ? `<label class="com-dias-check"><input type="checkbox" data-d="feito" ${feito ? "checked" : ""}><span class="${feito ? "is-feito" : ""}">${esc(P.semente)}</span></label>`
      : `<form class="com-novo com-dias-semente" data-d-f="semente"><label class="com-sel com-dias-campo">${t("dias_semente_nova")}<input class="com-campo" type="text" name="semente" maxlength="300" placeholder="${esc(t("dias_semente_ex"))}"></label><div class="com-linha"><button class="com-opt" type="submit">${t("dias_guardar")}</button></div></form>`}
  </section>

  ${P.areas.map((a) => {
    const cofre = a === "dinheiro", pc = cofre ? pctCofre() : null;
    const p = pc ?? (E.progresso[a] || 0), abaixo = r > 0 && p / 100 + 0.05 < r;
    const aberto = V.mudarProg === a, C = E.cofre || { meta: 0, guardado: 0 };
    const rotulo = esc(t(cofre && pc !== null ? "dias_cofre_aria" : "dias_barra_aria", { p, r: Math.round(r * 100), g: dinheiroFmt(C.guardado, cidade), m: dinheiroFmt(C.meta, cidade) }));
    const form = cofre
      ? `<form class="com-novo com-dias-prog com-dias-cofre" data-d-f="cofre"><label class="com-sel com-dias-campo">${t("dias_cofre_meta")}<input class="com-campo" type="number" inputmode="decimal" name="meta" min="0" step="1" value="${C.meta || ""}" placeholder="1000"></label><label class="com-sel com-dias-campo">${t("dias_cofre_juntar")}<input class="com-campo" type="number" inputmode="decimal" name="juntar" step="1" placeholder="50"></label><p class="com-suave com-peq">${t("dias_cofre_nota")}</p><div class="com-linha"><button class="com-pri" type="submit">${t("dias_guardar")}</button><button class="com-acao" type="button" data-d="prog-fechar">${t("dias_cancelar")}</button></div></form>`
      : `<form class="com-novo com-dias-prog" data-d-f="prog" data-a="${a}"><label>${t("dias_prog_l")} <output>${p}%</output><input type="range" name="p" min="0" max="100" step="5" value="${p}" data-d-range></label><div class="com-linha"><button class="com-pri" type="submit">${t("dias_guardar")}</button><button class="com-acao" type="button" data-d="prog-fechar">${t("dias_cancelar")}</button></div></form>`;
    return `<section class="com-cartao com-dias-areac" aria-labelledby="dias-a-${a}">
      <div class="com-dias-copolinha">
        ${copoSvg(p, r, a, rotulo)}
        <div class="com-dias-copotexto">
          <div class="com-dias-linha"><h3 class="com-dias-h com-dias-h--peq" id="dias-a-${a}">${cofre && pc !== null ? t("dias_cofre_t") : nomeArea(t, a)}</h3><b>${p}%</b></div>
          <p class="com-dias-meta">${esc(P.metas[a] || t("dias_sem_meta"))}</p>
          ${cofre && pc !== null ? `<p class="com-dias-cofreval">${esc(t("dias_cofre_estado", { g: dinheiroFmt(C.guardado, cidade), m: dinheiroFmt(C.meta, cidade) }))}</p>` : ""}
          <p class="com-suave com-peq">${r === 0 ? esc(t("dias_comeca", { y })) : abaixo ? esc(t("dias_abaixo", { r: Math.round(r * 100) })) : t("dias_no_ritmo")}</p>
          ${P.habitos[a] ? `<p class="com-dias-hab"><span>${t("dias_habito")}</span> ${esc(P.habitos[a])}</p>` : ""}
        </div>
      </div>
      ${aberto ? form : `<div class="com-linha"><button class="com-opt" type="button" data-d="prog" data-v="${a}">${t(cofre ? "dias_cofre_abrir" : "dias_atualizar")}</button></div>`}
    </section>`;
  }).join("")}

  <section class="com-cartao" aria-labelledby="dias-semana">
    <h2 class="com-dias-h com-dias-h--peq" id="dias-semana">${t("dias_semana_t")}</h2>
    <ul class="com-dias-lista">${P.areas.map((a) => { const n = semana[a] || 0, nome = P.habitos[a] || nomeArea(t, a); return `<li><span>${esc(nome)}</span>
      <button class="com-dias-mm" type="button" data-d="sem" data-a="${a}" data-v="-1" aria-label="${esc(t("dias_menos", { x: nome }))}">−</button><b aria-live="polite">${n}</b><button class="com-dias-mm" type="button" data-d="sem" data-a="${a}" data-v="1" aria-label="${esc(t("dias_mais", { x: nome }))}">+</button></li>`; }).join("")}</ul>
    <p class="com-suave com-peq">${esc(t("dias_rev_txt", { d: rev }))}</p>
  </section>

  <div class="com-linha"><button class="com-acao" type="button" data-d="editar-plano">${t("dias_editar")}</button><button class="com-acao" type="button" data-d="copiar">${t("dias_copiar")}</button><button class="com-acao" type="button" data-d="apagar-plano">${t("dias_apagar")}</button></div>`;
}

/* Órbita pequena e quieta: o anel do ano, o ponto do aniversário e a Terra hoje. Decorativa. */
export function orbita(b, agora) {
  let ult = anivEm(b, agora.getFullYear()); if (ult > agora) ult = anivEm(b, agora.getFullYear() - 1);
  const f = (agora - ult) / (anivEm(b, ult.getFullYear() + 1) - ult);
  const ang = f * 2 * Math.PI - Math.PI / 2, r = 44;
  const x = (50 + r * Math.cos(ang)).toFixed(1), y = (50 + r * Math.sin(ang)).toFixed(1);
  return `<svg class="com-dias-orbita" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <circle cx="50" cy="50" r="${r}" class="o-anel"/>
    <path d="M50 ${50 - r} A${r} ${r} 0 ${f > 0.5 ? 1 : 0} 1 ${x} ${y}" class="o-feito"/>
    <circle cx="50" cy="50" r="5" class="o-sol"/>
    <circle cx="50" cy="${50 - r}" r="2" class="o-aniv"/>
    <circle cx="${x}" cy="${y}" r="4" class="o-terra"/>
  </svg>`;
}

/* ---------- Eventos ---------- */
export function ligarDias(app, { t, redesenhar, aviso, perfil }) {
  const novoRascunho = (modo) => {
    const s = sugestoes({ motivos: perfil()?.motivos, t });
    const base = E.ano ? JSON.parse(JSON.stringify(E.ano)) : { ...PLANO_VAZIO, areas: s.areas.slice(0, MAX_AREAS), habitos: { ...s.habitos } };
    const r = { ...PLANO_VAZIO, ...base, porque: s.porque, modo };
    if (modo === "rapido" && !E.ano) r.areas = r.areas.slice(0, 1);
    return r;
  };
  // O céu é desenhado depois de a tela estar pronta. A tela refaz-se a cada toque: se nada mudou
  // no nascimento, volta a pôr-se o mesmo desenho, sem recomeçar.
  const prepararCeu = async () => {
    const campo = app.querySelector("[data-ceu-cidade]:empty");
    if (campo) {
      const { pais } = perfil() || {};
      criarCampoCidade(campo, { lingua: lingua(), valor: V.natal, pais, aoMudar: (c) => { V.natal = c; if (c) { V.ceuErro = ""; app.querySelector("#ceu-erro")?.remove(); } }, t: {
        pais: t("ceu_pais_l"), cidade: t("ceu_cidade_l"), dica: t("ceu_cidade_ph"), nada: t("ceu_cidade_d"), erro: t("ceu_erro_cidades"), comunidade: t("ceu_na_com"), outros: t("ceu_outros") } });
    }
    const lugar = app.querySelector("[data-ceu-cena]"), natal = ceu.cidadeNatal(E.natal);
    if (!lugar || lugar.dataset.pronto || !natal) return;
    lugar.dataset.pronto = "1";
    const chave = JSON.stringify([E.data, E.hora, natal, lingua()]);
    if (V.cena?.chave === chave) { lugar.replaceChildren(V.cena.no); return; }
    try {
      const [{ montarMapas }] = await Promise.all([import("./ceu-mapas.js"), ceu.carregar()]);
      if (!lugar.isConnected) return;
      V.cena?.vista.destruir();
      const no = document.createElement("div");
      lugar.replaceChildren(no);
      V.cena = { chave, no, vista: montarMapas(no, { ceu: ceu.calcular(E.data, E.hora, natal), data: E.data, hora: E.hora, cidade: natal, lingua: lingua(), signos: Array.from({ length: 12 }, (_, i) => t("signo_" + i)),
        nomeFase: (f) => t(faseDe(f)), iFase: (f) => FASES.indexOf(faseDe(f)), mapa: V.mapa, hindi: E.hindi, erro: t("ceu_erro"), aoMudar: ({ mapa, hindi }) => { V.mapa = mapa; E.hindi = hindi; guardar(); } }) };
    } catch { V.ceuErro = "ceu_erro"; redesenhar(); }
  };
  new MutationObserver(prepararCeu).observe(app, { childList: true });
  const lerCampos = (f) => {
    const R = V.rascunho;
    for (const el of f.querySelectorAll("input[name], textarea[name]")) {
      const v = el.value.trim();
      const [k, a] = el.name.split(":");
      if (k === "metas" || k === "habitos") R[k] = { ...R[k], [a]: v };
      else if (k === "um") R.metas = { ...R.metas, [R.areas[0]]: v };
      else if (k in PLANO_VAZIO) R[k] = v;
    }
  };
  app.addEventListener("click", async (e) => {
    const el = e.target.closest("[data-d]");
    if (!el || !app.contains(el) || el.matches("input")) return;
    const a = el.dataset.d;
    V.erro = false;
    if (a === "editar") V.editar = true;
    else if (a === "cancelar") V.editar = false;
    else if (a === "hemi") { E.hemi = el.dataset.v; guardar(); lerNasc(app); }
    else if (a.startsWith("ceu-")) {
      V.ceuErro = "";
      V.ceu = a === "ceu-abrir";
      if (V.ceu) V.natal = ceu.cidadeNatal(E.natal);
      if (a === "ceu-tirar") { E.natal = ""; V.cena?.vista.destruir(); V.cena = null; guardar(); }
      redesenhar(); focarCeu(app);
      return;
    }
    else if (a === "ate") {
      E.ate = Number(el.dataset.v); guardar();
      if (V.ate) { V.ate = V.erroAte = false; redesenhar(); focarAte(app); return; }
    }
    else if (a.startsWith("ate-")) {
      V.ate = a === "ate-abrir"; V.erroAte = false;
      if (a === "ate-tirar") { E.ate = ""; guardar(); }
      redesenhar(); focarAte(app);
      return;
    }
    else if (a === "mesmo-assim") V.mesmoAssim = true;
    else if (a === "rapido" || a === "completo") { V.modo = a; V.passo = 0; V.rascunho = novoRascunho(a); }
    else if (a === "ir-completo") {
      // Do Rápido para o Completo sem perder o que já escreveu.
      const f = el.closest("form"); if (f) lerCampos(f);
      const R = V.rascunho, s2 = sugestoes({ motivos: perfil()?.motivos, t });
      R.areas = [...new Set([...R.areas, ...s2.areas])].slice(0, MAX_AREAS);
      V.modo = "completo"; V.passo = 0; R.modo = "completo";
    }
    else if (a === "editar-plano") { V.modo = "completo"; V.passo = 0; V.rascunho = novoRascunho("completo"); }
    else if (a === "area") {
      const f = el.closest("form"); if (f) lerCampos(f);
      const R = V.rascunho, id = el.dataset.v;
      R.areas = R.areas.includes(id) ? R.areas.filter((x) => x !== id) : R.areas.length < MAX_AREAS ? [...R.areas, id] : R.areas;
    } else if (a === "area-um") {
      const f = el.closest("form"); if (f) lerCampos(f);
      const R = V.rascunho, antiga = R.areas[0], nova = el.dataset.v, texto = R.metas[antiga] || "";
      R.areas = [nova, ...R.areas.filter((x) => x !== nova && x !== antiga)].slice(0, MAX_AREAS);
      R.metas = { ...R.metas, [nova]: texto }; if (antiga !== nova) delete R.metas[antiga];
    } else if (a === "rev") { const f = el.closest("form"); if (f) lerCampos(f); V.rascunho.revisao = el.dataset.v; }
    else if (a === "voltar") { const f = el.closest("form"); if (f) lerCampos(f); if (V.passo > 0) V.passo -= 1; else { V.passo = -1; V.rascunho = null; } }
    else if (a === "prog") V.mudarProg = el.dataset.v;
    else if (a === "prog-fechar") V.mudarProg = null;
    else if (a === "sem") {
      const sem = segunda(new Date()), w = { ...(E.semana[sem] || {}) };
      w[el.dataset.a] = Math.max(0, (w[el.dataset.a] || 0) + Number(el.dataset.v));
      E.semana = { [sem]: w, ...Object.fromEntries(Object.entries(E.semana).filter(([k]) => k !== sem).slice(-11)) };
      guardar();
    } else if (a === "copiar") {
      const P = E.ano, y = anoDoPlano(new Date());
      const txt = [t("dias_plano_h", { y, n: P.areas.length }), P.visao, ...P.areas.map((ar) => `${nomeArea(t, ar)}: ${P.metas[ar] || "—"}${P.habitos[ar] ? `\n${t("dias_habito")} ${P.habitos[ar]}` : ""}`), P.semente ? `${t("dias_hoje_t")}: ${P.semente}` : ""].filter(Boolean).join("\n\n");
      try { await navigator.clipboard.writeText(txt); aviso?.(t("dias_copiado")); } catch { aviso?.(t("dias_copiar_erro")); }
      return;
    } else if (a === "apagar-plano") {
      // Pede confirmação no próprio botão: um segundo toque apaga.
      if (el.dataset.confirma !== "1") { el.dataset.confirma = "1"; el.textContent = t("dias_apagar_conf"); return; }
      E.ano = null; E.progresso = {}; E.semana = {}; E.feito = {}; E.cofre = { meta: 0, guardado: 0 }; guardar(); aviso?.(t("dias_apagado"));
    } else return;
    redesenhar();
    focar(app, a === "sem" || a === "ate" || a === "area" || a === "area-um" || a === "rev" ? el : null);
  });
  app.addEventListener("change", (e) => {
    const el = e.target;
    if (el.matches("input[type=checkbox][data-d=feito]")) {
      const hoje = ymd(new Date());
      E.feito = { [hoje]: el.checked, ...Object.fromEntries(Object.entries(E.feito).filter(([k]) => k !== hoje).slice(-30)) };
      guardar(); el.nextElementSibling?.classList.toggle("is-feito", el.checked);
    }
  });
  app.addEventListener("input", (e) => {
    const r = e.target.closest("[data-d-range]");
    if (r) { const o = r.closest("label")?.querySelector("output"); if (o) o.textContent = r.value + "%"; }
  });
  app.addEventListener("submit", (e) => {
    const f = e.target.closest("form[data-d-f]");
    if (!f) return;
    e.preventDefault();
    V.erro = false;
    const tipo = f.dataset.dF;
    if (tipo === "ate") {
      const v = lerAte(f.ate.value);
      V.erroAte = v === null; V.ate = V.erroAte;
      if (v) { E.ate = v; guardar(); }
      redesenhar(); focarAte(app);
      return;
    }
    if (tipo === "ceu") {
      E.hora = f.hora.value;
      V.ceuErro = V.natal ? "" : "ceu_erro_cidade";
      V.ceu = !V.natal;
      if (V.natal) E.natal = V.natal;
      guardar(); redesenhar(); focarCeu(app);
      return;
    }
    if (tipo === "nasc") {
      lerNasc(app);
      if (!nasc()) V.erro = "dias_erro_data";
      else if (f.querySelector("[data-d=hemi]") && !E.hemi) V.erro = "dias_erro_hemi";
      else { V.editar = false; guardar(); }
    } else if (tipo === "plano") {
      lerCampos(f);
      const R = V.rascunho, k = PASSOS[V.modo][V.passo];
      const v = k === "horizonte" ? lerAte(f.ate.value) : "";
      if (v) { E.ate = v; guardar(); }
      if (v === null) V.erro = "dias_erro_ano";
      else if (k === "areas" && !R.areas.length) V.erro = "dias_erro_areas";
      else if (V.passo < PASSOS[V.modo].length - 1) V.passo += 1;
      else {
        const { porque, modo, ...plano } = R;
        plano.areas = plano.areas.filter((x) => AREAS.includes(x));
        plano.sementeDia = plano.semente ? ymd(new Date()) : "";
        E.ano = plano; guardar();
        V.passo = -1; V.rascunho = null; V.modo = null;
        aviso?.(t("dias_plano_guardado"));
      }
    } else if (tipo === "semente") {
      const v = f.semente.value.trim();
      if (v) { E.ano = { ...E.ano, semente: v, sementeDia: ymd(new Date()) }; guardar(); }
    } else if (tipo === "cofre") {
      const n = (v) => { const x = parseFloat(String(v).replace(",", ".")); return Number.isFinite(x) ? x : 0; };
      const meta = Math.max(0, Math.round(n(f.meta.value)));
      const guardado = Math.max(0, Math.round((E.cofre?.guardado || 0) + n(f.juntar.value)));
      E.cofre = { meta, guardado }; V.mudarProg = null; guardar();
    } else if (tipo === "prog") {
      E.progresso = { ...E.progresso, [f.dataset.a]: Math.max(0, Math.min(100, Number(f.p.value) || 0)) };
      V.mudarProg = null; guardar();
    }
    redesenhar();
    focar(app);
  });
}
function lerNasc(app) {
  const f = app.querySelector("form[data-d-f=nasc]");
  if (!f) return;
  E.data = f.data.value; E.hora = f.hora.value;
}
/* "Até que ano" vive na coluna da direita (no telemóvel, em baixo): o foco fica nela. */
function focarAte(app) {
  const h = app.querySelector("#dias-alvo");
  if (h) { h.tabIndex = -1; h.focus({ preventScroll: false }); }
}
/* O cartão do céu está a meio da página: o foco fica nele, não salta para o topo. */
function focarCeu(app) {
  const h = app.querySelector("#dias-nasc-t");
  if (h) { h.tabIndex = -1; h.focus({ preventScroll: false }); }
}
/* Depois de cada passo, o foco vai para o título do cartão (teclado e leitor de ecrã);
   num botão que fica no mesmo sítio (área, dia, contador), o foco volta a ele. */
function focar(app, alvo) {
  if (alvo) {
    const sel = alvo.dataset.a ? `[data-d="${alvo.dataset.d}"][data-a="${alvo.dataset.a}"][data-v="${alvo.dataset.v}"]` : `[data-d="${alvo.dataset.d}"][data-v="${alvo.dataset.v}"]`;
    const b = app.querySelector(sel);
    if (b) { b.focus(); return; }
  }
  const h = app.querySelector(".com-dias-erro, .com-meio h2, .com-meio .com-dias-n");
  if (h) { if (!h.matches("[tabindex]")) h.tabIndex = -1; h.focus({ preventScroll: false }); }
}
