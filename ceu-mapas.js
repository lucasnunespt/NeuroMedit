/* ==========================================================
   ceu-mapas.js — junta as contas, os textos e o desenho dos seis mapas.
   Cada mapa só se carrega quando a pessoa o escolhe. Para acrescentar outro:
   um ficheiro ceu-<nome>.js com as contas e as figuras, os textos em ceu-textos.js,
   uma função mapa<Nome> em ceu-cena.js e uma linha em FAZER.
   ========================================================== */
import * as cena from "./ceu-cena.js";
import { textos } from "./ceu-textos.js";

export const MAPAS = ["ocidental", "chines", "asteca", "maia", "indiano", "egipcio"];
const junta = (T, t, extra = "") => ({ ...t, nota: [extra, t.nota, T.tradicao].filter(Boolean).join(" ") });
const hojeYmd = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-"); };

const FAZER = {
  async ocidental({ ceu, T, signos, lingua }) { return cena.mapaOcidental({ ceu, t: junta(T, T.ocidental), signos, lingua }); },
  async chines({ ceu, data, hora, T }) {
    const m = await import("./ceu-chines.js"), t = junta(T, T.chines);
    return cena.mapaChines({ chines: m.calcularChines(data, hora, ceu.grau.sol), figuras: m.FIGURAS, ramos: m.RAMOS, t, animais: t.animais, elementos: t.elementos });
  },
  async asteca(o) { return meso(o, "asteca", "ASTECA", false); },
  async maia(o) { return meso(o, "maia", "MAIA", true); },
  async indiano({ ceu, data, T }) {
    const m = await import("./ceu-indiano.js"), t = junta(T, T.indiano), hi = !!t.simbolos;
    return cena.mapaIndiano({ indiano: m.calcularIndiano(data, ceu), figuras: m.FIGURAS_INDIANO, figurasCasas: m.FIGURAS_CASAS, simbolos: m.SIMBOLOS_INDIANO,
      rashis: hi ? t.signos : m.RASHIS, casas: hi ? t.simbolos : m.CASAS, signos: t.signos, nomesCasas: t.casas, t });
  },
  async egipcio({ data, T }) {
    const m = await import("./ceu-egipcio.js"), t = junta(T, T.egipcio);
    return cena.mapaEgipcio({ egipcio: m.calcularEgipcio(data), figuras: m.FIGURAS_EGIPCIO, extra: m.FIGURAS_EXTRA, simbolos: m.SIMBOLOS_EGIPCIO, meses: m.MESES, signos: t.signos, t });
  }
};
async function meso({ data, T, lingua }, qual, C, barras) {
  const m = await import("./ceu-mesoamerica.js"), hoje = hojeYmd(), t = { ...T.meso, nota: [T.meso.nota, T[qual].nota, T.tradicao].join(" ") };
  return cena.mapaMeso({ meso: m.calcularMeso(data, hoje), hoje, lingua, t, barras, nomes: m[C], signos: T[qual].signos, simbolos: m["SIMBOLOS_" + C], figuras: m["FIGURAS_" + C] });
}

/** Põe os botões dos mapas e a cena em `raiz`.
    ceu: o que calcular() devolve; signos: os 12 nomes ocidentais; nomeFase(0..1); mapa e hindi: o que ficou escolhido;
    aoMudar({ mapa, hindi }) guarda a escolha; erro: texto se um mapa não carregar. */
export function montarMapas(raiz, { ceu, data, hora, cidade, lingua, signos, nomeFase, iFase, mapa = "ocidental", hindi = false, aoMudar = () => {}, erro = "" }) {
  const T0 = textos(lingua), [ano, mes, dia] = data.split("-").map(Number);
  let atual = MAPAS.includes(mapa) ? mapa : "ocidental", emHindi = hindi, viva = null, vez = 0;
  raiz.replaceChildren();
  const abas = document.createElement("div"), palco = document.createElement("div"), troca = document.createElement("button"), aviso = document.createElement("p");
  abas.className = "ceu-mapas"; abas.setAttribute("role", "group"); abas.setAttribute("aria-label", T0.mapa);
  for (const m of MAPAS) { const b = document.createElement("button"); b.type = "button"; b.dataset.mapa = m; b.textContent = T0.mapas[m]; abas.append(b); }
  troca.type = "button"; troca.className = "ceu-lingua"; aviso.className = "ceu-aviso"; aviso.setAttribute("role", "status");
  raiz.append(abas, palco, troca, aviso);

  async function mostrar() {
    const eu = ++vez, hiAqui = atual === "indiano" && emHindi, T = hiAqui ? textos("hi") : T0, li = hiAqui ? "hi-IN" : lingua;
    for (const b of abas.children) b.setAttribute("aria-pressed", String(b.dataset.mapa === atual));
    troca.hidden = atual !== "indiano"; troca.textContent = hiAqui ? T0.indiano.voltar : "हिन्दी में देखें"; troca.lang = hiAqui ? "" : "hi";
    let feito;
    try { feito = await FAZER[atual]({ ceu, data, hora, T, signos, lingua: li }); aviso.textContent = ""; } catch { if (eu === vez) aviso.textContent = erro; return; }
    if (eu !== vez) return;
    const [l, f, e, c] = T.creditos;
    feito.nota += `\n\n${l}: LROC/NASA, R. Kabatsayev (Stellarium), CC BY-SA 4.0. ${f}: game-icons.net, CC BY 3.0. ${atual === "ocidental" ? `${e}: d3-celestial. ` : ""}${c}: GeoNames, CC BY 4.0.`;
    viva?.destruir();
    const no = document.createElement("div"); palco.replaceChildren(no); palco.lang = hiAqui ? "hi" : "";
    const quando = new Date(ano, mes - 1, dia).toLocaleDateString(li, { day: "numeric", month: "long", year: "numeric" });
    viva = cena.criarCena(no, { mapa: feito, t: { ...T, ...T0.ocidental, titulo: T.titulo, ou: T.ou, fase: T.fase }, quando: `${quando}\n${[hora, cidade.nome].filter(Boolean).join(" · ")}`,
      fase: ceu.fase, nomeFase: T.fases ? T.fases[iFase(ceu.fase)] : nomeFase(ceu.fase), sul: cidade.lat < 0 });
  }
  abas.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || b.dataset.mapa === atual) return; atual = b.dataset.mapa; aoMudar({ mapa: atual, hindi: emHindi }); mostrar(); });
  troca.addEventListener("click", () => { emHindi = !emHindi; aoMudar({ mapa: atual, hindi: emHindi }); mostrar(); });
  mostrar();
  return { destruir() { vez++; viva?.destruir(); } };
}
