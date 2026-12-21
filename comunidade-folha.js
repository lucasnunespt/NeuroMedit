/* ==========================================================
   comunidade-folha.js — o ramo de folhas de cada partilha (dez 2026).
   Um caule fino percorre o cartão por dentro, a toda a volta, com folhas pequenas
   ligadas a ele: cada folha tem o contorno e a nervura do meio. Discreto e apagado,
   atrás do texto. Nunca igual: o caule ondula, as folhas nascem em sítios, tamanhos
   e ângulos que saem do id da partilha (a mesma partilha mostra sempre o mesmo ramo,
   cada partilha nova tem o seu). Desenhado depois de medir o cartão, para as folhas
   não se deformarem; volta a desenhar se o cartão mudar de tamanho.
   Cor do design system: --luz-gold, com opacidade baixa (decoração, nunca conteúdo).
   ========================================================== */

/** Gerador pseudoaleatório com semente (mulberry32), a partir de um texto. */
function aleatorio(texto) {
  let h = 1779033703 ^ texto.length;
  for (let i = 0; i < texto.length; i++) { h = Math.imul(h ^ texto.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const n = (v) => Math.round(v * 10) / 10;

/** Ponto e direção ao longo do contorno de um retângulo de cantos redondos (sentido dos ponteiros). */
function contorno(x0, y0, w, h, r) {
  const retas = [w - 2 * r, h - 2 * r, w - 2 * r, h - 2 * r], arco = (Math.PI * r) / 2;
  const total = 2 * (w + h - 4 * r) + 4 * arco;
  const em = (s) => {
    s = ((s % total) + total) % total;
    const cantos = [[x0 + w - r, y0 + r], [x0 + w - r, y0 + h - r], [x0 + r, y0 + h - r], [x0 + r, y0 + r]];
    const inicio = [[x0 + r, y0], [x0 + w, y0 + r], [x0 + w - r, y0 + h], [x0, y0 + h - r]];
    const dir = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    for (let i = 0; i < 4; i++) {
      if (s <= retas[i]) return { x: inicio[i][0] + dir[i][0] * s, y: inicio[i][1] + dir[i][1] * s, a: Math.atan2(dir[i][1], dir[i][0]) };
      s -= retas[i];
      if (s <= arco) { const t = s / r - Math.PI / 2 + (i * Math.PI) / 2; return { x: cantos[i][0] + Math.cos(t) * r, y: cantos[i][1] + Math.sin(t) * r, a: t + Math.PI / 2 }; }
      s -= arco;
    }
    return { x: x0 + r, y: y0, a: 0 };
  };
  return { total, em };
}

/** Uma folha pequena presa ao caule em (x, y), apontada no ângulo `a`. */
function folha(x, y, a, comp, larg) {
  const c = Math.cos(a), s = Math.sin(a), px = -s, py = c;
  const tx = x + c * comp, ty = y + s * comp;
  const m1x = x + c * comp * 0.45, m1y = y + s * comp * 0.45;
  return `M${n(x)} ${n(y)}Q${n(m1x + px * larg)} ${n(m1y + py * larg)} ${n(tx)} ${n(ty)}Q${n(m1x - px * larg)} ${n(m1y - py * larg)} ${n(x)} ${n(y)}`
    + `M${n(x)} ${n(y)}L${n(x + c * comp * 0.8)} ${n(y + s * comp * 0.8)}`;
}

/** SVG do ramo para um cartão de w × h px. */
export function ramoSvg(id, w, h) {
  const r = aleatorio(String(id || "neuromedit"));
  const recuo = 7, raio = 20;
  const { total, em } = contorno(recuo, recuo, w - 2 * recuo, h - 2 * recuo, raio);
  // O caule: ondula suavemente para dentro e para fora (soma de duas ondas com fase própria).
  const f1 = 2 + r() * 3, f2 = 5 + r() * 6, p1 = r() * 6.28, p2 = r() * 6.28, amp = 1.6 + r() * 1.4;
  const desvio = (s) => amp * (Math.sin((s / total) * f1 * 6.28 + p1) + 0.5 * Math.sin((s / total) * f2 * 6.28 + p2));
  const ponto = (s) => { const q = em(s), d = desvio(s); return { x: q.x - Math.sin(q.a) * d, y: q.y + Math.cos(q.a) * d, a: q.a }; };
  const inicio = r() * total;
  let caule = "";
  for (let s = 0; s <= total; s += 6) { const q = ponto(inicio + s); caule += `${s ? "L" : "M"}${n(q.x)} ${n(q.y)}`; }
  caule += "Z";
  // As folhas: presas ao caule por um pequeno pé, viradas para dentro do cartão (o lado de fora corta-se),
  // sozinhas, aos pares ou em pequenos cachos, com troços só de caule pelo meio. Ângulo, tamanho e
  // sentido mudam folha a folha, para não parecer um padrão repetido.
  const folhas = [];
  const brotar = (q, lado) => {
    const ang = q.a + lado * (0.9 + r() * 0.7) + (r() < 0.5 ? 0.35 : -0.35) * r(); // de lado, a pender para a frente ou para trás
    const pe = 1 + r() * 2.5, px = q.x + Math.cos(ang) * pe, py = q.y + Math.sin(ang) * pe;
    folhas.push(`M${n(q.x)} ${n(q.y)}L${n(px)} ${n(py)}`);
    folhas.push(folha(px, py, ang + (r() - 0.5) * 0.5, 6 + r() * 5, 2.3 + r() * 1.5));
  };
  for (let s = 10 + r() * 20; s < total - 10; ) {
    const q = ponto(inicio + s), tipo = r();
    if (tipo < 0.55) brotar(q, 1); // uma folha, para dentro
    else if (tipo < 0.85) { brotar(q, 1); brotar(ponto(inicio + s + 4 + r() * 4), 1); } // duas seguidas
    else { brotar(q, 1); brotar(ponto(inicio + s + 3), -1); brotar(ponto(inicio + s + 7), 1); } // um pequeno cacho
    s += r() < 0.3 ? 60 + r() * 70 : 24 + r() * 26;
  }
  return `<svg class="com-ramo" viewBox="0 0 ${n(w)} ${n(h)}" width="${n(w)}" height="${n(h)}" aria-hidden="true" focusable="false"><path class="com-ramo-caule" d="${caule}"/><path d="${folhas.join("")}"/></svg>`;
}

/** Desenha o ramo em cada cartão com data-ramo e mantém-no certo quando o tamanho muda. */
const desenhados = new WeakMap();
const vigia = typeof ResizeObserver === "function" ? new ResizeObserver((entradas) => entradas.forEach((e) => pintar(e.target))) : null;
function pintar(cartao) {
  const w = Math.round(cartao.offsetWidth), h = Math.round(cartao.offsetHeight);
  if (!w || !h || desenhados.get(cartao) === `${w}x${h}`) return;
  desenhados.set(cartao, `${w}x${h}`);
  let caixa = cartao.querySelector(":scope > .com-ramo-caixa");
  if (!caixa) { caixa = document.createElement("div"); caixa.className = "com-ramo-caixa"; caixa.setAttribute("aria-hidden", "true"); cartao.prepend(caixa); }
  caixa.innerHTML = ramoSvg(cartao.dataset.ramo, w, h);
}
export function pintarRamos(raiz) {
  raiz.querySelectorAll("[data-ramo]").forEach((c) => { pintar(c); vigia?.observe(c); });
}
