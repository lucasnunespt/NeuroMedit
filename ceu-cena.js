/* ==========================================================
   ceu-cena.js — desenha o céu do nascimento: a Lua como estava naquele dia,
   a roda dos doze signos e a figura de cada um em pontos de luz.
   Toque em Sol, Lua ou Ascendente, ou arraste a roda. A figura desfaz-se nas
   estrelas verdadeiras da constelação. As contas vêm de comunidade-ceu.js.
   O único movimento contínuo é a respiração de 11 s; com movimento reduzido, nada mexe.
   ========================================================== */
import { FIGURAS as FIG_OCIDENTE, CONTORNO, CONSTELACOES, SIMBOLOS } from "./ceu-signos.js";

const N = 640, TAU = Math.PI * 2;
const ler = (F) => F.map((b) => { const s = atob(b); return Float32Array.from({ length: N * 2 }, (_, i) => s.charCodeAt(i) / 255 - 0.5); });
const figOcidente = ler(FIG_OCIDENTE);

/* Os mesmos 640 pontos, espalhados pelas linhas e juntos à volta das estrelas. */
const estrelas = CONSTELACOES.map(({ e, l }) => {
  const P = new Float32Array(N * 2), tro = [];
  let total = 0;
  for (const s of l) for (let i = 1; i < s.length; i++) { const a = e[s[i - 1]], b = e[s[i]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); tro.push([a, b, d]); total += d; }
  let k = 0;
  for (const [a, b, d] of tro) {
    const n = Math.min(CONTORNO - k, Math.max(1, Math.round((d / total) * CONTORNO)));
    for (let i = 0; i < n; i++, k++) { const f = (i + 0.5) / n; P[k * 2] = (a[0] + (b[0] - a[0]) * f) / 1000; P[k * 2 + 1] = (a[1] + (b[1] - a[1]) * f) / 1000; }
  }
  for (; k < N; k++) { const s = e[k % e.length], r = 0.012 * Math.sqrt((k * 0.618) % 1), g = k * 2.4; P[k * 2] = s[0] / 1000 + r * Math.cos(g); P[k * 2 + 1] = s[1] / 1000 + r * Math.sin(g); }
  return P;
});

const cor = (el, nome) => getComputedStyle(el).getPropertyValue(nome).trim();
const suave = (x) => 1 - Math.pow(1 - x, 4);
const curta = (d) => ((d + 540) % 360) - 180;

/** O mapa ocidental: posições reais do Sol, da Lua e do horizonte, no sentido em que o céu gira (anti-horário). */
export function mapaOcidental({ ceu, t, signos, lingua = "pt-BR" }) {
  const g = (a) => Math.floor(((ceu.grau[a] % 30) + 30) % 30);
  const chave = (id, lista) => ({ id, nome: t[id], signos: lista, pos: ceu.grau[id], onde: lista.length > 1 ? `${t[id]} · ${t.mudou}` : `${t[id]} · ${g(id)}°` });
  const asc = chave("asc", ceu.asc === null ? [] : [ceu.asc]);
  if (ceu.perto !== null && ceu.asc !== null) asc.onde += ` · ${t.perto.replace("{s}", signos[ceu.perto])}`;
  const DIAS = [[2, 21], [3, 20], [4, 21], [5, 21], [6, 23], [7, 23], [8, 23], [9, 23], [10, 22], [11, 22], [0, 20], [1, 19]];
  return { figuras: figOcidente, estrelas: true, sentido: -1, signos, simbolos: SIMBOLOS.map((d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`),
    chaves: [chave("sol", ceu.sol), chave("lua", ceu.lua), asc],
    livre: (i) => t.passa.replace("{d}", new Date(2026, ...DIAS[i]).toLocaleDateString(lingua, { day: "numeric", month: "long" })), roda: t.roda, notaCurta: t.notaCurta, nota: t.nota };
}
/** O mapa chinês: três animais (ano, mês e hora), no sentido do relógio. */
export function mapaChines({ chines: c, figuras, ramos, t, animais, elementos }) {
  const chave = (id, n, onde) => ({ id, nome: t[id], signos: n === null ? [] : [n], pos: n === null ? null : n * 30 + 15, onde });
  return { figuras: ler(figuras), estrelas: false, sentido: 1, signos: animais, simbolos: ramos.map((r) => `<span aria-hidden="true" lang="zh">${r}</span>`),
    chaves: [chave("ano", c.animal, `${t.anoDe.replace("{a}", c.ano)} · ${elementos[c.elemento]} · ${c.yang ? "yang" : "yin"}`), chave("mes", c.mes, t.mesOnde), chave("hora", c.hora, c.hora === null ? "" : t.horaOnde.replace("{h}", `${String((c.hora * 2 + 23) % 24).padStart(2, "0")}:00–${String((c.hora * 2 + 1) % 24).padStart(2, "0")}:00`))],
    livre: (i) => t.anos.replace("{l}", [-24, -12, 0].map((d) => { const b = 2032 + i; return b + d - 12; }).join(", ")), roda: t.roda, notaCurta: t.notaCurta, nota: t.nota };
}

/** Os mapas asteca e maia: um sinal de vinte e um número de um a treze, no sentido da Pedra do Sol (anti-horário).
    barras: true escreve o número à maneira maia (barra = 5, ponto = 1); false, só com pontos, como os astecas. */
export function mapaMeso({ meso: c, figuras, simbolos, nomes, signos, barras, t, hoje, lingua = "pt-BR" }) {
  const daqui = (dias) => { const [y, m, d] = hoje.split("-").map(Number); return new Date(y, m - 1, d + dias).toLocaleDateString(lingua, { day: "numeric", month: "long", year: "numeric" }); };
  const centro = (i) => i * 18 + 9;
  return { figuras: ler(figuras), estrelas: false, sentido: -1, signos, barras, simbolos: simbolos.map((b) => `<svg viewBox="0 0 512 512" aria-hidden="true">${b}</svg>`),
    chaves: [
      { id: "dia", nome: t.dia, signos: [c.sinal], pos: centro(c.sinal), numero: c.numero, onde: `${c.numero} ${nomes[c.sinal]}${barras ? ` · ${c.longa}` : ""}\n${c.volta ? t.volta.replace("{d}", daqui(c.volta)) : t.eHoje}` },
      { id: "trezena", nome: t.trezena, signos: [c.trezena], pos: centro(c.trezena), numero: 1, onde: `1 ${nomes[c.trezena]}\n${t.trezenaOnde.replace("{n}", c.numero)}` }
    ],
    livre: (i) => { const k = (((i - c.hojeSinal) % 20) + 20) % 20; return `${nomes[i]}\n${k ? t.proximo.replace("{d}", daqui(k)) : t.eHoje}`; }, roda: t.roda, notaCurta: t.notaCurta, nota: t.nota };
}
/** O mapa indiano: Lua, Sol e ascendente medidos pelas estrelas, e a casa da Lua com a sua própria figura. */
export function mapaIndiano({ indiano: c, figuras, figurasCasas, simbolos, rashis, casas, signos, nomesCasas, t }) {
  const g = (x) => Math.floor(x % 30), F = ler(figurasCasas);
  const chave = (id, lista) => ({ id, nome: t[id], signos: lista, pos: c.grau[id], onde: lista.length > 1 ? `${lista.map((i) => rashis[i]).join(" / ")} · ${t.mudou}` : lista.length ? `${rashis[lista[0]] === signos[lista[0]] ? "" : `${rashis[lista[0]]} · `}${t[id]} · ${g(c.grau[id])}°` : "" });
  const asc = chave("asc", c.asc === null ? [] : [c.asc]);
  if (c.asc !== null) { const d = c.grau.asc % 30, v = d < 3 ? 11 : d > 27 ? 1 : 0; if (v) asc.onde += ` · ${t.perto.replace("{s}", signos[(c.asc + v) % 12])}`; }
  const uma = c.casas.length === 1;
  return { figuras: ler(figuras), estrelas: false, sentido: -1, signos, simbolos: simbolos.map((b) => `<svg viewBox="0 0 512 512" aria-hidden="true">${b}</svg>`),
    chaves: [chave("lua", c.lua), chave("sol", c.sol), asc,
      { id: "casa", nome: t.casa, signos: c.lua.slice(0, 1), pos: null, figura: F[c.casas[0]], titulo: c.casas.map((i) => nomesCasas[i]), onde: uma ? `${casas[c.casas[0]]} · ${t.casaOnde.replace("{n}", c.casas[0] + 1).replace("{q}", c.quarto)}` : `${c.casas.map((i) => casas[i]).join(" / ")} · ${t.casaMudou}` }],
    marcas: ["lua", "sol", "asc", "casa"], livre: (i) => (rashis[i] === signos[i] ? "" : rashis[i]), roda: t.roda, notaCurta: t.notaCurta, nota: t.nota };
}
/** O mapa egípcio: o mês, o decano e a estação; ou um dos dias a mais, fora dos meses. */
export function mapaEgipcio({ egipcio: c, figuras, extra, simbolos, meses, signos, t }) {
  const E = ler(extra), fora = c.extra !== null, dia = t.diaMes.replace("{d}", c.dia).replace("{m}", meses[c.mes]), i = c.decano === null ? 0 : (c.decano - 1) % 3;
  const chaves = fora
    ? [{ id: "mes", nome: t.dia, signos: [c.mes], semSinal: true, pos: null, figura: E[4 + c.extra], titulo: [t.dias[c.extra]], onde: t.extraOnde.replace("{n}", c.dia) }]
    : [{ id: "mes", nome: t.mes, signos: [c.mes], pos: c.mes * 30 + c.dia - 0.5, onde: `${dia} · ${t.anoDe.replace("{a}", c.ano)}` },
      { id: "decano", nome: t.decano, signos: [c.mes], pos: null, figura: E[0], titulo: [t.decanoTitulo.replace("{n}", c.decano)], onde: t.decanoOnde.replace("{a}", i * 10 + 1).replace("{b}", i * 10 + 10).replace("{m}", meses[c.mes]) },
      { id: "estacao", nome: t.estacao, signos: [c.mes], pos: null, figura: E[1 + c.estacao], titulo: [t.estacoes[c.estacao]], onde: t.estacoesOnde[c.estacao] }];
  return { figuras: ler(figuras), estrelas: false, sentido: 1, signos, simbolos: simbolos.map((b) => `<svg viewBox="0 0 512 512" aria-hidden="true">${b}</svg>`), chaves, marcas: ["sol", "casa", "lua"],
    livre: (k) => t.mesOnde.replace("{m}", meses[k]).replace("{n}", k + 1), roda: t.roda, notaCurta: t.notaCurta, nota: t.nota };
}
function numeroSvg(n, barras) {
  const p = barras ? n % 5 : n, b = barras ? Math.floor(n / 5) : 0, L = Math.max(b ? 64 : 0, p * 16), H = b * 13 + (p ? 14 : 0);
  let x = ""; for (let i = 0; i < p; i++) x += `<circle cx="${L / 2 - (p * 16) / 2 + 8 + i * 16}" cy="7" r="5"/>`;
  for (let i = 0; i < b; i++) x += `<rect x="${L / 2 - 32}" y="${(p ? 14 : 0) + i * 13 + 2}" width="64" height="8" rx="4"/>`;
  return `<svg width="${L}" height="${H}" viewBox="0 0 ${L} ${H}" aria-hidden="true">${x}</svg>`;
}

/** monta a cena em `raiz`.
    mapa: mapaOcidental() ou mapaChines(); fase: 0..1; t: textos comuns; quando: linha de data; sul: nascimento no hemisfério sul. */
export function criarCena(raiz, { mapa, fase: faseLua, nomeFase, t, quando, sul = false, lua = "assets/images/lua-face-visivel.webp" }) {
  const { figuras, signos, chaves } = mapa, MARCA = mapa.marcas || ["sol", "lua", "asc"], quantos = signos.length, passo = 360 / quantos, centro = (i) => i * passo + passo / 2;
  const chaveDe = (id) => chaves.find((c) => c.id === id);
  raiz.className = "ceu-cena";
  raiz.innerHTML = `
    <canvas class="ceu-fundo" aria-hidden="true"></canvas>
    <div class="ceu-topo">
      <div><p class="ceu-titulo"></p><p></p></div>
      <figure class="ceu-lua"><canvas role="img"></canvas><figcaption></figcaption></figure>
    </div>
    <div class="ceu-roda" role="group">
      ${mapa.simbolos.map((d, i) => `<button type="button" class="ceu-signo" data-signo="${i}">${d}</button>`).join("")}
      ${chaves.map((c, k) => (c.pos === null ? "" : `<span class="ceu-astro ceu-astro--${MARCA[k]}" data-k="${k}" aria-hidden="true"><i></i></span>`)).join("")}
      <button type="button" class="ceu-figura"><canvas></canvas></button>
    </div>
    ${chaves.some((c) => c.numero) ? `<div class="ceu-numero"></div>` : ""}
    <p class="ceu-nome" aria-live="polite"></p>
    <p class="ceu-onde"></p>
    <div class="ceu-tres" style="--n:${chaves.length === 4 ? 2 : chaves.length}">${chaves.map((c, k) => `<button type="button" data-chave="${c.id}" ${c.signos.length ? "" : "disabled"}><span class="ceu-astro ceu-astro--${MARCA[k]}" aria-hidden="true"><i></i></span><span></span></button>`).join("")}</div>
    ${mapa.estrelas ? `<button type="button" class="ceu-troca"></button>` : ""}
    <details class="ceu-nota"><summary><span></span></summary><p></p></details>`;
  const q = (s) => raiz.querySelector(s), qa = (s) => [...raiz.querySelectorAll(s)];
  q(".ceu-titulo").textContent = t.titulo; q(".ceu-titulo + p").textContent = quando;
  q("figcaption").textContent = nomeFase; q(".ceu-lua canvas").setAttribute("aria-label", `${t.fase}: ${nomeFase}`);
  q(".ceu-roda").setAttribute("aria-label", mapa.roda); q(".ceu-nota summary span").textContent = mapa.notaCurta; q(".ceu-nota p").textContent = mapa.nota;
  qa(".ceu-signo").forEach((b, i) => b.setAttribute("aria-label", signos[i]));
  qa(".ceu-tres button").forEach((b) => { b.lastElementChild.textContent = chaveDe(b.dataset.chave).nome; });

  const parado = matchMedia("(prefers-reduced-motion: reduce)");
  const DUR = (parseFloat(cor(raiz, "--duration-calm")) || 0) * (/ms$/.test(cor(raiz, "--duration-calm")) ? 1 : 1000);
  const ouro = cor(raiz, "--luz-gold"), nucleo = cor(raiz, "--luz-glow-core"), meio = cor(raiz, "--luz-glow-mid");
  const roda = q(".ceu-roda"), figura = q(".ceu-figura"), tela = figura.firstElementChild, ctx = tela.getContext("2d");
  let astro = chaves[0].id, sel = chaves[0].signos[0], modo = 0;                        // modo: 0 figura, 1 estrelas
  let rot = centro(sel), rotDe = rot, rotPara = rot, rotT = 0;
  let P = new Float32Array(N * 2), de = P.slice(), para = chaves[0].figura || figuras[sel], morfT = 0, m = 0, mDe = 0;
  let quadro = 0, visivel = true, raio = 0, morto = false;

  // Um brilho pronto, para não calcular 640 gradientes por quadro.
  const brilho = document.createElement("canvas"); brilho.width = brilho.height = 32;
  { const c = brilho.getContext("2d"), g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, nucleo); g.addColorStop(0.22, meio); g.addColorStop(0.45, ouro + "55"); g.addColorStop(1, ouro + "00"); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }

  function posicionar() {
    const pos = (el, lon, r) => { const a = (-90 + mapa.sentido * (lon - rot)) * Math.PI / 180; el.style.transform = `translate(${(Math.cos(a) * r).toFixed(1)}px,${(Math.sin(a) * r).toFixed(1)}px)`; };
    qa(".ceu-signo").forEach((b, i) => pos(b, centro(i), raio * 0.855));
    // Dois marcadores no mesmo sítio ficam lado a lado.
    const usados = {};
    qa(".ceu-roda .ceu-astro").forEach((s) => { const p = chaves[s.dataset.k].pos, v = mapa.estrelas ? 0 : (usados[p] = (usados[p] ?? -1) + 1); pos(s, p + (mapa.estrelas ? 0 : [0, 7, -7][v]), raio); });
  }
  function desenhar(agora) {
    const a = DUR && !parado.matches ? Math.min(1, (agora - morfT) / (DUR * 2)) : 1, b = DUR && !parado.matches ? Math.min(1, (agora - rotT) / DUR) : 1;
    const f = suave(a);
    for (let i = 0; i < N * 2; i++) P[i] = de[i] + (para[i] - de[i]) * f;
    m = mDe + (modo - mDe) * f;
    if (!arrasto) { const r = rotDe + curta(rotPara - rotDe) * suave(b); if (r !== rot) { rot = r; posicionar(); } }
    const W = tela.width, resp = parado.matches ? 0.5 : (1 - Math.cos((agora / 11000) * TAU)) / 2;
    const esc = W * (0.76 + 0.018 * resp), px = W / 280;
    ctx.clearRect(0, 0, W, W); ctx.globalCompositeOperation = "lighter";
    const C = CONSTELACOES[sel];
    if (m > 0.02) {
      ctx.globalAlpha = 0.35 * m; ctx.strokeStyle = meio; ctx.lineWidth = px * 0.7; ctx.beginPath();
      for (const s of C.l) s.forEach((k, i) => { const e = C.e[k]; ctx[i ? "lineTo" : "moveTo"](W / 2 + (e[0] / 1000) * esc, W / 2 + (e[1] / 1000) * esc); });
      ctx.stroke();
    }
    for (let i = 0; i < N; i++) {
      const dentro = i >= CONTORNO, cint = 0.75 + 0.25 * Math.sin(i * 1.7 + resp * 3);
      const r = px * (dentro ? 2.2 : 3.9) * (1 - 0.45 * m);
      ctx.globalAlpha = (dentro ? 0.7 : 1) * cint * (0.8 + 0.2 * resp) * (1 - (dentro ? 0.2 : 0.72) * m);
      ctx.drawImage(brilho, W / 2 + P[i * 2] * esc - r, W / 2 + P[i * 2 + 1] * esc - r, r * 2, r * 2);
    }
    if (m > 0.02) for (const e of C.e) {
      const r = px * Math.max(3.5, 15 - e[2] * 2.3) * (0.95 + 0.08 * resp);
      ctx.globalAlpha = m; ctx.drawImage(brilho, W / 2 + (e[0] / 1000) * esc - r, W / 2 + (e[1] / 1000) * esc - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
    if (morto || !raiz.isConnected) { quadro = 0; return; }
    quadro = visivel && (!parado.matches || a < 1 || b < 1) ? requestAnimationFrame(desenhar) : 0;
  }
  const ligar = () => { if (!quadro && !morto) quadro = requestAnimationFrame(desenhar); };

  function textos() {
    const c = astro && chaveDe(astro);
    q(".ceu-nome").textContent = (c ? c.titulo || c.signos.map((i) => signos[i]) : [signos[sel]]).join(` ${t.ou} `);
    q(".ceu-onde").textContent = c ? c.onde : mapa.livre(sel);
    const num = q(".ceu-numero"); if (num) num.innerHTML = c?.numero ? numeroSvg(c.numero, mapa.barras) : "";
    qa(".ceu-signo").forEach((b, i) => b.setAttribute("aria-pressed", String(i === sel && !c?.semSinal)));
    qa(".ceu-tres button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.chave === astro)));
    const troca = modo ? t.verFigura : t.verEstrelas;
    if (mapa.estrelas) q(".ceu-troca").textContent = troca; else figura.disabled = true;
    figura.setAttribute("aria-label", mapa.estrelas ? `${signos[sel]}. ${troca}` : signos[sel]);
  }
  function mudar({ signo = sel, a = null, estrelasOn = modo, rodar = true }) {
    const agora = performance.now();
    de = P.slice(); mDe = m; morfT = agora;
    sel = signo; astro = a; modo = estrelasOn ? 1 : 0;
    para = modo ? estrelas[sel] : (a && chaveDe(a).figura) || figuras[sel];
    if (rodar) { rotDe = rot; rotPara = centro(sel); rotT = agora; }
    textos(); ligar();
  }

  let arrasto = null, arrastou = false;
  roda.addEventListener("pointerdown", (e) => { if (e.button) return; arrasto = { x: e.clientX, r: rot, id: e.pointerId, ativo: false }; arrastou = false; });
  const mover = (e) => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const dx = e.clientX - arrasto.x;
    if (!arrasto.ativo) { if (Math.abs(dx) < 6) return; arrasto.ativo = arrastou = true; roda.classList.add("is-arrasto"); roda.setPointerCapture?.(e.pointerId); }
    rot = (((arrasto.r - mapa.sentido * (dx / raio) * 57.3) % 360) + 360) % 360;
    posicionar();
    const i = Math.floor(rot / passo) % quantos;
    if (i !== sel) mudar({ signo: i, a: null, rodar: false });
    ligar();
  };
  const largar = () => { if (!arrasto) return; const ativo = arrasto.ativo; arrasto = null; roda.classList.remove("is-arrasto"); if (ativo) { rotDe = rot; rotPara = centro(sel); rotT = performance.now(); ligar(); } };
  roda.addEventListener("pointermove", mover);
  roda.addEventListener("pointerup", largar); roda.addEventListener("pointercancel", largar);
  roda.addEventListener("lostpointercapture", largar);
  raiz.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (roda.contains(b) && arrastou) { arrastou = false; return; }
    if (b.dataset.signo) mudar({ signo: Number(b.dataset.signo), a: chaves.find((c) => !c.semSinal && c.signos[0] === Number(b.dataset.signo))?.id || null });
    else if (b.dataset.chave) mudar({ signo: chaveDe(b.dataset.chave).signos[0], a: b.dataset.chave });
    else mudar({ estrelasOn: !modo, a: astro, rodar: false });
  });

  /* ---------- A Lua daquele dia ---------- */
  const img = new Image();
  function desenharLua() {
    const c = q(".ceu-lua canvas"), W = c.width, x = c.getContext("2d"), R = W * 0.43, k = W / 2, fi = faseLua * TAU;
    const luz = (1 - Math.cos(fi)) / 2;
    x.clearRect(0, 0, W, W);
    const g = x.createRadialGradient(k, k, R * 0.9, k, k, W / 2);
    g.addColorStop(0, meio); g.addColorStop(1, meio + "00");
    x.globalAlpha = 0.06 + 0.3 * luz; x.fillStyle = g; x.fillRect(0, 0, W, W); x.globalAlpha = 1;
    x.save();
    if (sul) { x.translate(W, W); x.rotate(Math.PI); }                  // no hemisfério sul, a Lua vê-se virada
    x.drawImage(img, k - R, k - R, R * 2, R * 2);
    // A sombra: cada ponto da esfera recebe a luz do Sol, que roda à volta conforme a fase.
    const S = 256, s = document.createElement("canvas"); s.width = s.height = S;
    const sx = s.getContext("2d"), d = sx.createImageData(S, S), lx = Math.sin(fi), lz = -Math.cos(fi);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = ((i + 0.5) / S) * 2 - 1, v = ((j + 0.5) / S) * 2 - 1, z2 = 1 - u * u - v * v;
      const z = Math.sqrt(Math.max(0, z2)), l = u * lx + z * lz;
      const claro = Math.min(1, Math.max(0, (l + 0.04) * 3.4));
      d.data.set([11, 7, 6, z2 > -0.03 ? Math.round(255 * 0.93 * (1 - claro)) : 0], (j * S + i) * 4);
    }
    sx.putImageData(d, 0, 0);
    x.imageSmoothingQuality = "high"; x.drawImage(s, k - R, k - R, R * 2, R * 2);
    x.restore();
  }
  img.onload = desenharLua; img.src = lua;

  function medir() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    raio = roda.clientWidth / 2;
    tela.width = tela.height = Math.round(figura.clientWidth * dpr);
    const l = q(".ceu-lua canvas"); l.width = l.height = Math.round(l.clientWidth * dpr); if (img.complete && img.naturalWidth) desenharLua();
    const f = q(".ceu-fundo"); f.width = Math.round(raiz.clientWidth * dpr); f.height = Math.round(raiz.clientHeight * dpr);
    const c = f.getContext("2d"); let s = 11; const al = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const n = Math.round((raiz.clientWidth * raiz.clientHeight) / 2600);
    for (let i = 0; i < n; i++) { const r = (0.35 + al() ** 6 * 1.3) * dpr; c.globalAlpha = 0.18 + al() * 0.5; c.fillStyle = al() > 0.8 ? meio : nucleo; c.beginPath(); c.arc(al() * f.width, al() * f.height, r, 0, TAU); c.fill(); }
    posicionar(); ligar();
  }
  const ro = new ResizeObserver(medir); ro.observe(raiz);
  const io = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) ligar(); }); io.observe(roda);
  parado.addEventListener?.("change", ligar);
  // A figura forma-se a partir da roda, uma vez, ao abrir.
  for (let i = 0; i < N; i++) { const g = (i / N) * TAU * 3; de[i * 2] = Math.cos(g) * 0.62; de[i * 2 + 1] = Math.sin(g) * 0.62; }
  morfT = performance.now(); textos();
  return { destruir() { morto = true; cancelAnimationFrame(quadro); ro.disconnect(); io.disconnect(); } };
}
