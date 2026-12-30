/**
 * reservas-dados.js — o que a página de reserva e o painel partilham:
 * ajustes (preços, regras), agenda publicada, horários ocupados e o cálculo dos horários livres.
 *
 * Contas por profissional (nov 2026): cada profissional tem um id (o uid da conta Google).
 * Sem id (proId vazio) = o Lucas, nos caminhos de sempre (/settings/sessao, /availability, slots "AAAA-MM-DD_HH").
 * Com id = /pros/{proId} (campo sessao), /pros/{proId}/availability e slots "{proId}_AAAA-MM-DD_HH".
 * Ver docs/contas-por-profissional.md.
 */
import { db, doc, getDoc } from "./firebase-init.js";
import { collection, getDocs, query, where, documentId } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { PADRAO, PADRAO_PRO, comServicosNovos } from "./painel-ajustes.js";
import { lingua } from "./lingua.js";

export const pad2 = (n) => String(n).padStart(2, "0");
export const chaveMes = (a, m) => `${a}-${pad2(m + 1)}`;
export const chaveDia = (a, m, d) => `${a}-${pad2(m + 1)}-${pad2(d)}`;
export const euro = (n) => "€" + (Math.round(n * 100) / 100).toString().replace(".", ",");

/** O profissional da página, pelo endereço (?p=<id>). Vazio = o Lucas. */
export function proDaPagina() {
  const p = new URLSearchParams(location.search).get("p") || "";
  return /^[A-Za-z0-9_-]{1,128}$/.test(p) ? p : "";
}
/** Prefixo do id dos horários ocupados: "" para o Lucas, "{proId}_" para os outros. */
export const prefixoSlot = (proId) => (proId ? `${proId}_` : "");
/** Sufixo do endereço para levar o profissional de uma página para a outra. */
export const comPro = (url, proId) => (proId ? `${url}${url.includes("?") ? "&" : "?"}p=${encodeURIComponent(proId)}` : url);

export async function lerAjustes(proId = "") {
  try {
    if (!proId) {
      const s = await getDoc(doc(db, "settings", "sessao"));
      return s.exists() ? { ...PADRAO, ...comServicosNovos(s.data()) } : { ...PADRAO };
    }
    const s = await getDoc(doc(db, "pros", proId));
    return s.exists() ? { ...PADRAO_PRO, ...(s.data().sessao || {}) } : { ...PADRAO_PRO };
  } catch (e) {
    return proId ? { ...PADRAO_PRO } : { ...PADRAO };
  }
}

/** Preços que a pessoa vê hoje (com o desconto de lançamento, se ainda valer). */
export function precos(cfg, hoje = new Date()) {
  const ate = cfg.descontoAte ? new Date(cfg.descontoAte + "T23:59:59") : null;
  const ativo = cfg.descontoLancamento > 0 && ate && hoje <= ate;
  const f = ativo ? 1 - cfg.descontoLancamento / 100 : 1;
  const comMassagem = cfg.precoMassagem > 0;
  const uma = comMassagem ? "meditação" : "sessão", varias = comMassagem ? "meditações" : "sessões";
  // id = o que se escolhe na reserva; n = quantas sessões inclui; min = duração de cada sessão, quando são todas iguais;
  // visitas = quantas vezes nos encontramos; titulo e frase = a voz dos pacotes.
  const planos = [
    { id: "1", n: 1, nome: `1 ${uma}`, min: cfg.duracao, valor: Math.round(cfg.precoAvulsa * f), antes: ativo ? cfg.precoAvulsa : null },
    { id: "3", n: 3, nome: `3 ${varias}`, ...(comMassagem ? { titulo: "Começar", frase: "Para criar o hábito de parar." } : {}), min: cfg.duracao, valor: Math.round(cfg.pacote3 * f), antes: ativo ? cfg.pacote3 : null },
    { id: "4", n: 4, nome: `4 ${varias}`, min: cfg.duracao, valor: Math.round(cfg.pacote4), antes: null }
  ];
  let tempos = {};
  // tempo = a duração de cada parte, por extenso, para ninguém ter de perguntar.
  if (comMassagem) {
    const me = cfg.duracao, ma = cfg.duracaoMassagem;
    planos[0].tempo = `${me} min`;
    planos[1].tempo = `${me} min cada`;
    planos[2].tempo = `${me} min cada`;
    tempos = { massagem: `${ma} min`, combo11: `${ma} + ${me} min, na mesma visita`, combo23: `massagem ${ma} min, meditação ${me} min` };
  }
  // Massagem e pacotes: o desconto de lançamento é só da meditação.
  if (comMassagem) planos.push(
    { id: "massagem", tempo: tempos.massagem, n: 1, nome: "1 massagem", min: cfg.duracaoMassagem, valor: cfg.precoMassagem, antes: null, massagem: true },
    { id: "combo11", tempo: tempos.combo11, n: 2, visitas: 1, titulo: "Soltar", frase: "O corpo solta primeiro. A mente acompanha.", nome: "1 massagem + 1 meditação", valor: cfg.combo11, antes: null, massagem: true },
    { id: "combo23", tempo: tempos.combo23, n: 5, titulo: "Cuidar", frase: "Um tempo só seu, que continua.", nome: "2 massagens + 3 meditações", valor: cfg.combo23, antes: null, massagem: true }
  );
  return {
    desconto: ativo ? cfg.descontoLancamento : 0,
    ate,
    comMassagem,
    planos: planos.filter((pl, i) => i === 0 || pl.valor > 0) // um pacote sem preço não existe (profissionais sem pacotes)
  };
}

/* ---------- Deslocações por zona (dez 2026) ----------
   Só contam quando a sessão é em casa da pessoa. A zona escolhe-se na reserva (não se adivinha pela morada).
   O tempo da viagem fica preso na agenda com horários extra ("slotsExtra" no pedido), apagados com o pedido. */
export const zonasAtivas = (cfg) => (cfg.zonas || []).filter((z) => z && z.ativa !== false && z.nome);
/** O acréscimo de uma zona em euros: só nas de valor fixo. */
export const acrescimoZona = (z) => (z && z.tipo === "fixo" ? Math.max(0, Number(z.acrescimo) || 0) : 0);
/** As horas (além da da sessão) que a deslocação ocupa nesse dia, de 6 a 22. */
export function horasDaDeslocacao(z, h) {
  if (!z) return [];
  const antesDepois = { nada: [0, 0], "1h": [1, 1], meio: [2, 3] }[z.bloco];
  const [a, d] = z.bloco === "dia" ? [h - 6, 22 - h] : antesDepois || [0, 0];
  const r = [];
  for (let x = h - a; x <= h + d; x++) if (x !== h && x >= 6 && x <= 22) r.push(x);
  return r;
}
/** Como a pessoa lê o custo da deslocação de uma zona. */
export function textoZona(z, euroFn = euro) {
  if (!z) return "";
  const l = lingua(), pt = l === "pt", fr = l === "fr";
  if (z.tipo === "viagem") return pt ? "orçamento a combinar: viagem, alojamento e alimentação por sua conta" : fr ? "devis à convenir : voyage, hébergement et repas à votre charge" : "quote to be agreed: travel, accommodation and meals at your expense";
  if (z.tipo === "combinar") return pt ? "deslocação a combinar" : fr ? "déplacement à convenir" : "travel cost to be agreed";
  const a = acrescimoZona(z);
  return a ? (pt ? `+${euroFn(a)} de deslocação` : fr ? `+${euroFn(a)} de déplacement` : `+${euroFn(a)} for travel`) : (pt ? "sem acréscimo" : fr ? "sans supplément" : "no extra cost");
}

/* ---------- O que a pessoa lê, na língua dela (dez 2026) ----------
   Os planos e as zonas guardam-se em português (o pedido e o painel leem-nos assim); estas funções só mudam o que se mostra. */
const PLANO_EN = [
  [/^Começar$/, "Begin"], [/^Soltar$/, "Release"], [/^Cuidar$/, "Care"],
  [/^Para criar o hábito de parar\.$/, "To build the habit of pausing."],
  [/^O corpo solta primeiro\. A mente acompanha\.$/, "The body lets go first. The mind follows."],
  [/^Um tempo só seu, que continua\.$/, "Time just for you, that keeps going."],
  [/\bmassagens\b/g, "massages"], [/\bmassagem\b/g, "massage"], [/\bmeditações\b/g, "meditations"], [/\bmeditação\b/g, "meditation"],
  [/\bsessões\b/g, "sessions"], [/\bsessão\b/g, "session"], [/ min cada$/, " min each"], [/, na mesma visita$/, ", same visit"]
];
const PLANO_FR = [
  [/^Começar$/, "Commencer"], [/^Soltar$/, "Relâcher"], [/^Cuidar$/, "Prendre soin"],
  [/^Para criar o hábito de parar\.$/, "Pour prendre l'habitude de faire une pause."],
  [/^O corpo solta primeiro\. A mente acompanha\.$/, "Le corps lâche prise d'abord. L'esprit suit."],
  [/^Um tempo só seu, que continua\.$/, "Un temps rien qu'à vous, qui se prolonge."],
  [/\bmassagens\b/g, "massages"], [/\bmassagem\b/g, "massage"], [/\bmeditações\b/g, "méditations"], [/\bmeditação\b/g, "méditation"],
  [/\bsessões\b/g, "séances"], [/\bsessão\b/g, "séance"], [/ min cada$/, " min chacune"], [/, na mesma visita$/, ", même visite"]
];
const traduzirPlano = (s) => (s ? (lingua() === "fr" ? PLANO_FR : PLANO_EN).reduce((r, [de, para]) => r.replace(de, para), s) : s);
export function planoVisivel(pl) {
  if (!pl || lingua() === "pt") return pl;
  return { ...pl, nome: traduzirPlano(pl.nome), titulo: traduzirPlano(pl.titulo), frase: traduzirPlano(pl.frase), tempo: traduzirPlano(pl.tempo) };
}
const ZONAS_EN = {
  lisboa: { nome: "Lisboa", onde: "Lisboa, Amadora, Oeiras, Loures, Odivelas" },
  "margem-sul": { nome: "South Bank", onde: "Almada, Seixal, Barreiro, Moita, Montijo, Alcochete" },
  setubal: { nome: "Setúbal", onde: "Setúbal, Palmela, Sesimbra" },
  porto: { nome: "Porto", onde: "Porto and the North" },
  fora: { nome: "Outside Portugal", onde: "Madrid and other cities" }
};
const LOCAIS_EN = { "No meu espaço": "In my space", "Parque ou natureza": "Park or nature", "Praia": "Beach",
  "Em sua casa (eu vou até você)": "At your home (I come to you)", "Consultório": "Treatment room", "Ao ar livre": "Outdoors",
  "Em casa do cliente": "At the client's home", "Online": "Online", "A combinar": "To be arranged" };
const LOCAIS_FR = { "No meu espaço": "Dans mon espace", "Parque ou natureza": "Parc ou nature", "Praia": "Plage",
  "Em sua casa (eu vou até você)": "Chez vous (je me déplace)", "Consultório": "Cabinet", "Ao ar livre": "En plein air",
  "Em casa do cliente": "Chez le client", "Online": "En ligne", "A combinar": "À convenir" };
const ZONAS_FR = {
  lisboa: { nome: "Lisbonne", onde: "Lisbonne, Amadora, Oeiras, Loures, Odivelas" },
  "margem-sul": { nome: "Rive Sud", onde: "Almada, Seixal, Barreiro, Moita, Montijo, Alcochete" },
  setubal: { nome: "Setúbal", onde: "Setúbal, Palmela, Sesimbra" },
  porto: { nome: "Porto", onde: "Porto et le Nord" },
  fora: { nome: "Hors du Portugal", onde: "Madrid et d'autres villes" }
};
/** O nome de um local na língua de quem lê (os nomes próprios, como "Casa do Ser", ficam iguais). */
export const localVisivel = (n) => { const l = lingua(); return l === "pt" ? n : (l === "fr" ? LOCAIS_FR : LOCAIS_EN)[n] || n; };
/** As zonas que vêm por omissão têm nome em inglês; as que o profissional escreveu ficam como estão. */
export function zonaVisivel(z) {
  if (!z || lingua() === "pt") return z || {};
  const en = (lingua() === "fr" ? ZONAS_FR : ZONAS_EN)[z.id];
  const padrao = { lisboa: "Lisboa", "margem-sul": "Margem Sul", setubal: "Setúbal", porto: "Porto", fora: "Fora de Portugal" }[z.id];
  return en && z.nome === padrao ? { ...z, ...en } : z;
}

/** O sinal de um plano: o da massagem para tudo o que a inclui, o normal para o resto. */
export const sinalDe = (cfg, pl) => (pl.massagem ? cfg.sinalMassagem || cfg.sinal : cfg.sinal);

/** O nome por extenso de um plano: "Soltar: 1 massagem + 1 meditação". */
export const nomePlano = (pl) => (pl.titulo ? `${pl.titulo}: ${pl.nome}` : pl.nome);

/** Agenda publicada do mês: { "11": {k:"free"}, "12": {k:"from", h:19}, ... } */
export async function lerAgenda(ano, mes, proId = "") {
  try {
    const ref = proId ? doc(db, "pros", proId, "availability", chaveMes(ano, mes)) : doc(db, "availability", chaveMes(ano, mes));
    const s = await getDoc(ref);
    return s.exists() && s.data().publicado ? (s.data().dias || {}) : {};
  } catch (e) {
    return {};
  }
}

/** Horários ocupados do mês: Set de "AAAA-MM-DD_HH" (já sem o prefixo do profissional). */
export async function lerOcupados(ano, mes, proId = "") {
  const pre = prefixoSlot(proId);
  const ini = `${pre}${chaveMes(ano, mes)}-00`, fim = `${pre}${chaveMes(ano, mes)}-99`;
  try {
    const q = query(collection(db, "slots"), where(documentId(), ">=", ini), where(documentId(), "<=", fim));
    const snap = await getDocs(q);
    return new Set(snap.docs.map((d) => d.id.slice(pre.length)));
  } catch (e) {
    return new Set();
  }
}

/** Horas livres de um dia, já sem as ocupadas, as que não dão tempo de deslocação e as que já passaram. */
export function horasLivres({ ano, mes, dia, agenda, ocupados, cfg, agora = new Date() }) {
  const d = agenda[dia];
  if (!d || d.k === "none") return [];
  const ini = d.k === "free" ? 9 : d.h;
  const fim = d.k === "free" ? 20 : 21;
  // Com massagem, conta sempre a visita mais longa (Soltar: massagem e meditação seguidas), porque a pessoa só escolhe o serviço depois da hora.
  const med = cfg.duracao || 30;
  const dur = cfg.precoMassagem > 0 ? Math.max(med, (cfg.duracaoMassagem || 60) + (cfg.combo11 > 0 ? med : 0)) : med, folga = cfg.deslocacao ?? 60;
  const ocup = [];
  for (let h = 6; h <= 22; h++) if (ocupados.has(`${chaveDia(ano, mes, dia)}_${pad2(h)}`)) ocup.push(h * 60);
  const res = [];
  for (let h = ini; h <= fim; h++) {
    const s = h * 60;
    const inicio = new Date(ano, mes, dia, h);
    if (inicio - agora < 2 * 3600 * 1000) continue; // pelo menos 2 horas de antecedência
    const choca = ocup.some((o) => s < o + dur + folga && o < s + dur + folga);
    if (!choca) res.push(h);
  }
  return res;
}
