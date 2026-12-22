/* ==========================================================
   comunidade-ceu.js — "O céu do seu nascimento", dentro de "Dias na Terra".

   Vem do cálculo do e-book Universo Gnose (capítulo Eras). Diz onde estavam o
   Sol, a Lua e o horizonte no nascimento, no zodíaco tropical.

   Decisões (22 dez 2026):
   - Só posições e a fase da Lua. Nunca traços de personalidade nem previsões: a
     posição é astronomia, o significado do signo é tradição, e o cartão diz isso.
   - O fuso vem da cidade, com o horário de verão daquele ano (Intl). A pessoa não
     escolhe UTC à mão.
   - Sem hora não há ascendente; se o Sol ou a Lua mudaram de signo nesse dia,
     mostram-se os dois, em vez de adivinhar.
   - A biblioteca de astronomia (116 kB, MIT, Don Cross) só se carrega quando a
     pessoa pede. A data, a hora e a cidade ficam no aparelho, como o resto.
   ========================================================== */
import { CIDADES_INICIAIS } from "./cidades-lista.js";

const FUSO_BR = {
  AC: "America/Rio_Branco", AM: "America/Manaus", RR: "America/Boa_Vista", RO: "America/Porto_Velho", MT: "America/Cuiaba", MS: "America/Campo_Grande",
  PA: "America/Belem", AP: "America/Belem", MA: "America/Fortaleza", PI: "America/Fortaleza", CE: "America/Fortaleza", RN: "America/Fortaleza", PB: "America/Fortaleza",
  PE: "America/Recife", AL: "America/Maceio", SE: "America/Maceio", BA: "America/Bahia", TO: "America/Araguaina"
};
const FUSO_PAIS = { PT: "Europe/Lisbon", ES: "Europe/Madrid", FR: "Europe/Paris", IT: "Europe/Rome", BR: "America/Sao_Paulo" };
function fusoDe(c) {
  if (c.fuso) return c.fuso;
  if (c.pais === "BR") return FUSO_BR[c.regiao] || FUSO_PAIS.BR;
  if (c.regiao === "Madeira") return "Atlantic/Madeira";
  if (c.regiao === "Açores") return "Atlantic/Azores";
  if (c.pais === "ES" && c.lat < 30) return "Atlantic/Canary";
  return FUSO_PAIS[c.pais];
}

/* Cidades fora dos países da Comunidade: quem vive cá pode ter nascido em qualquer lugar. */
const FORA = [
  ["luanda", "Luanda", "AO", -8.84, 13.23, "Africa/Luanda"], ["buenos-aires", "Buenos Aires", "AR", -34.60, -58.38, "America/Argentina/Buenos_Aires"],
  ["bruxelas", "Bruxelas", "BE", 50.85, 4.35, "Europe/Brussels"], ["la-paz", "La Paz", "BO", -16.49, -68.12, "America/La_Paz"],
  ["toronto", "Toronto", "CA", 43.65, -79.38, "America/Toronto"], ["zurique", "Zurique", "CH", 47.37, 8.54, "Europe/Zurich"],
  ["santiago-chile", "Santiago", "CL", -33.45, -70.67, "America/Santiago"], ["bogota", "Bogotá", "CO", 4.71, -74.07, "America/Bogota"],
  ["havana", "Havana", "CU", 23.11, -82.37, "America/Havana"], ["praia", "Praia", "CV", 14.93, -23.51, "Atlantic/Cape_Verde"],
  ["berlim", "Berlim", "DE", 52.52, 13.40, "Europe/Berlin"], ["quito", "Quito", "EC", -0.18, -78.47, "America/Guayaquil"],
  ["londres", "Londres", "GB", 51.51, -0.13, "Europe/London"], ["bissau", "Bissau", "GW", 11.86, -15.60, "Africa/Bissau"],
  ["dublin", "Dublin", "IE", 53.35, -6.26, "Europe/Dublin"], ["nova-deli", "Nova Deli", "IN", 28.61, 77.21, "Asia/Kolkata"],
  ["luxemburgo", "Luxemburgo", "LU", 49.61, 6.13, "Europe/Luxembourg"], ["cidade-do-mexico", "Cidade do México", "MX", 19.43, -99.13, "America/Mexico_City"],
  ["maputo", "Maputo", "MZ", -25.97, 32.57, "Africa/Maputo"], ["amesterdao", "Amsterdã", "NL", 52.37, 4.90, "Europe/Amsterdam"],
  ["lima", "Lima", "PE", -12.05, -77.04, "America/Lima"], ["varsovia", "Varsóvia", "PL", 52.23, 21.01, "Europe/Warsaw"],
  ["assuncao", "Assunção", "PY", -25.26, -57.58, "America/Asuncion"], ["bucareste", "Bucareste", "RO", 44.43, 26.10, "Europe/Bucharest"],
  ["moscou", "Moscou", "RU", 55.76, 37.62, "Europe/Moscow"], ["sao-tome", "São Tomé", "ST", 0.34, 6.73, "Africa/Sao_Tome"],
  ["kiev", "Kiev", "UA", 50.45, 30.52, "Europe/Kiev"], ["nova-york", "Nova York", "US", 40.71, -74.01, "America/New_York"],
  ["los-angeles", "Los Angeles", "US", 34.05, -118.24, "America/Los_Angeles"], ["montevideu", "Montevidéu", "UY", -34.90, -56.16, "America/Montevideo"],
  ["caracas", "Caracas", "VE", 10.49, -66.88, "America/Caracas"]
].map(([id, nome, pais, lat, lon, fuso]) => ({ id: "x-" + id, nome, pais, regiao: "", lat, lon, fuso }));

const TODAS = [...CIDADES_INICIAIS, ...FORA];
export const cidadeNatal = (id) => TODAS.find((c) => c.id === id) || null;

/** As opções do seletor, por país, com os nomes dos países na língua da página. */
export function opcoesCidades(escolhida, esc, lingua) {
  let nomePais = (p) => p;
  try { const d = new Intl.DisplayNames([lingua], { type: "region" }); nomePais = (p) => d.of(p) || p; } catch { /* sem Intl.DisplayNames: fica o código */ }
  const porPais = new Map();
  for (const c of TODAS) porPais.set(c.pais, [...(porPais.get(c.pais) || []), c]);
  const ordem = [...porPais].map(([p, l]) => [nomePais(p), l]).sort((a, b) => a[0].localeCompare(b[0], lingua));
  return ordem.map(([p, l]) => `<optgroup label="${esc(p)}">${l.sort((a, b) => a.nome.localeCompare(b.nome, lingua)).map((c) => `<option value="${esc(c.id)}"${c.id === escolhida ? " selected" : ""}>${esc(c.nome)}</option>`).join("")}</optgroup>`).join("");
}

/* ---------- A biblioteca, só a pedido ---------- */
let pedido = null;
export const pronto = () => typeof window.Astronomy !== "undefined";
export function carregar() {
  if (pronto()) return Promise.resolve();
  pedido ??= new Promise((ok, erro) => {
    const s = document.createElement("script");
    s.src = "js/astronomy.browser.min.js";
    s.onload = () => (pronto() ? ok() : erro(new Error("astronomia")));
    s.onerror = () => { pedido = null; s.remove(); erro(new Error("astronomia")); };
    document.head.append(s);
  });
  return pedido;
}

/* ---------- Contas ---------- */
/** Hora de relógio num fuso → instante (UTC), com as regras desse ano. */
export function instante(data, hora, fuso) {
  const [y, m, d] = data.split("-").map(Number), [h, mi] = hora.split(":").map(Number);
  const alvo = Date.UTC(y, m - 1, d, h, mi);
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: fuso, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" });
  const relogio = (ms) => { const p = Object.fromEntries(fmt.formatToParts(new Date(ms)).map((x) => [x.type, Number(x.value)])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second); };
  let ms = alvo;
  for (let i = 0; i < 3; i++) ms += alvo - relogio(ms);
  return new Date(ms);
}
const norm = (g) => ((g % 360) + 360) % 360;
const signo = (g) => Math.floor(norm(g) / 30);
const longitude = (A, corpo, quando) => A.Ecliptic(A.GeoVector(corpo, quando, true)).elon;
function ascendente(A, quando, lat, lon) {
  const r = Math.PI / 180, e = 23.4377 * r, f = lat * r, s = norm(A.SiderealTime(quando) * 15 + lon) * r;
  return norm(Math.atan2(Math.cos(s), -(Math.sin(s) * Math.cos(e) + Math.tan(f) * Math.sin(e))) / r);
}

/** { sol: [n], lua: [n], asc: n | null, perto: n | null, fase: 0..1 }. Os signos vão de 0 (Áries) a 11 (Peixes);
    dois valores = nesse dia o astro mudou de signo e falta a hora para saber. */
export function calcular(data, hora, cidade, A = window.Astronomy) {
  const fuso = fusoDe(cidade);
  const pontas = hora ? [instante(data, hora, fuso)] : [instante(data, "00:00", fuso), instante(data, "23:59", fuso)];
  const meio = hora ? pontas[0] : instante(data, "12:00", fuso);
  const de = (corpo) => [...new Set(pontas.map((q) => signo(longitude(A, corpo, q))))];
  const g = hora ? ascendente(A, meio, cidade.lat, cidade.lon) : null;
  // Perto da fronteira entre dois signos (3°, uns 12 minutos), a hora ou a cidade aproximadas podem trocá-lo.
  const dentro = g === null ? 0 : g % 30;
  const perto = g === null ? null : dentro < 3 ? (signo(g) + 11) % 12 : dentro > 27 ? (signo(g) + 1) % 12 : null;
  return { sol: de("Sun"), lua: de("Moon"), asc: g === null ? null : signo(g), perto, fase: A.MoonPhase(meio) / 360 };
}
