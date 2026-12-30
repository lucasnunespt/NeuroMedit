/**
 * painel-ajustes.js — os Ajustes do painel do Lucas.
 *
 * Tudo vive num documento: /settings/sessao (leitura pública, escrita só do admin).
 * As páginas de reserva vão ler preços, sinal, regras e locais daqui.
 * As mudanças ficam guardadas sozinhas, 700 ms depois da última.
 */
import { db, doc, getDoc, setDoc } from "./firebase-init.js";
import { updateDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { proPainel } from "./conta-pro.js";

export const PADRAO = {
  servicos: 3,
  receberPedidos: true,
  precoAvulsa: 30,
  descontoLancamento: 0,
  descontoAte: "",
  pacote3: 75,
  pacote4: 0,
  // Massagem e pacotes de massagem com meditação (dez 2026). Preço 0 = não é oferecido.
  precoMassagem: 100,
  duracaoMassagem: 60,
  combo11: 130, // Soltar: 1 massagem + 1 meditação, na mesma visita
  combo23: 275, // Cuidar: 2 massagens + 3 meditações
  suplementoCasa: 20, // por visita, quando a sessão é em casa do cliente
  // Deslocações por zona (dez 2026), quando a sessão é em casa do cliente. Em cima do suplemento:
  // fixo = acréscimo conhecido; combinar = o Lucas responde com o valor; viagem = a pessoa paga viagem, alojamento e alimentação, e o orçamento combina-se (sem o suplemento de casa).
  // bloco = o tempo que a deslocação tira da agenda: nada (só a folga normal), 1h antes e depois, meio dia, ou o dia inteiro.
  zonas: [
    { id: "lisboa", nome: "Lisboa", onde: "Lisboa, Amadora, Oeiras, Loures, Odivelas", tipo: "fixo", acrescimo: 0, bloco: "nada", ativa: true },
    { id: "margem-sul", nome: "Margem Sul", onde: "Almada, Seixal, Barreiro, Moita, Montijo, Alcochete", tipo: "fixo", acrescimo: 20, bloco: "1h", ativa: true },
    { id: "setubal", nome: "Setúbal", onde: "Setúbal, Palmela, Sesimbra", tipo: "combinar", acrescimo: 0, bloco: "meio", ativa: true },
    { id: "porto", nome: "Porto", onde: "Porto e o Norte", tipo: "viagem", acrescimo: 0, bloco: "dia", ativa: true },
    { id: "fora", nome: "Fora de Portugal", onde: "Madrid e outras cidades", tipo: "viagem", acrescimo: 0, bloco: "dia", ativa: true }
  ],
  // Sinais redondos, para o resto no dia também o ser e ninguém precisar de troco.
  sinal: 5,
  sinalMassagem: 20, // massagem e pacotes com massagem
  mbway: "933 594 881",
  duracao: 25,
  cancelarAteHoras: 24,
  validadePacoteMeses: 2,
  deslocacao: 60,
  semana: [ // segunda a domingo
    { k: "from", h: 19 }, { k: "from", h: 19 }, { k: "from", h: 19 }, { k: "from", h: 19 }, { k: "from", h: 19 },
    { k: "free" }, { k: "free" }
  ],
  locais: {
    "No meu espaço": true,
    "Parque ou natureza": true,
    "Praia": true,
    "Em sua casa (eu vou até você)": true,
    "Casa do Ser": true,
    "Consultório": true
  },
  emailAvisos: "lucasnunesneuro@gmail.com",
  whatsapp: "+351 933 594 881"
};

/**
 * Os serviços e preços de 2027 (dez 2026) sobre os ajustes do Lucas guardados antes deles: preço real sem o desconto
 * de lançamento, 3 meditações por 75 €, sem pacote de 4, meditação de 25 minutos, e os locais novos. Só vale até o painel guardar de novo:
 * a partir daí o documento tem servicos: 3 e manda o que estiver nos Ajustes.
 */
export function comServicosNovos(guardado) {
  if (guardado.servicos >= 3) return guardado;
  const sinais = { servicos: 3, sinal: PADRAO.sinal, sinalMassagem: PADRAO.sinalMassagem };
  if (guardado.servicos === 2) return { ...guardado, ...sinais }; // já tinha os preços novos: só mudam os sinais
  const { "Espaço interior tranquilo": _a, "Ao ar livre": _b, ...outros } = guardado.locais || {};
  return {
    ...guardado, ...sinais,
    duracao: PADRAO.duracao, precoAvulsa: PADRAO.precoAvulsa, pacote3: PADRAO.pacote3, pacote4: PADRAO.pacote4,
    descontoLancamento: 0, descontoAte: "",
    locais: { ...PADRAO.locais, ...outros }
  };
}

/** Base para outros profissionais: sem os contactos, os locais nem o desconto do Lucas. */
export const PADRAO_PRO = {
  ...PADRAO,
  receberPedidos: false,
  precoAvulsa: 0, pacote3: 0, pacote4: 0, descontoLancamento: 0, descontoAte: "",
  precoMassagem: 0, combo11: 0, combo23: 0, suplementoCasa: 0, zonas: [],
  sinal: 0, sinalMassagem: 0, mbway: "",
  duracao: 60,
  semana: [{ k: "none" }, { k: "none" }, { k: "none" }, { k: "none" }, { k: "none" }, { k: "none" }, { k: "none" }],
  locais: {},
  emailAvisos: "", whatsapp: ""
};

const DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];
const pad = (h) => String(h).padStart(2, "0") + ":00";
const euro = (n) => "€" + (Math.round(n * 100) / 100).toString().replace(".", ",");

export function iniciarAjustes(raiz) {
  // O Lucas guarda em /settings/sessao; um profissional, no campo "sessao" da sua conta (/pros/{uid}).
  const pro = proPainel();
  const ref = pro ? doc(db, "pros", pro) : doc(db, "settings", "sessao");
  const estado = raiz.querySelector("[data-aj-estado]");
  let cfg = JSON.parse(JSON.stringify(pro ? PADRAO_PRO : PADRAO));
  let timer = null;

  function guardar() {
    estado.textContent = "Guardando…";
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        if (pro) await updateDoc(ref, { sessao: cfg, atualizado: new Date() });
        else await setDoc(ref, { ...cfg, atualizado: new Date() });
        estado.textContent = "Guardado.";
      } catch (err) {
        estado.textContent = "Não consegui guardar. Tente de novo.";
      }
    }, 700);
  }

  // Massagem e os pacotes Soltar e Cuidar são só do Lucas.
  if (pro) raiz.querySelectorAll("[data-aj-massagem]").forEach((e) => e.remove());

  // ---------- campos simples (data-aj="nome", type number/text/date)
  raiz.querySelectorAll("[data-aj]").forEach((inp) => {
    inp.addEventListener("input", () => {
      const k = inp.dataset.aj;
      cfg[k] = inp.type === "number" ? Number(inp.value || 0) : inp.value;
      resumoPrecos();
      guardar();
    });
  });

  // ---------- interruptor "Receber pedidos"
  const sw = raiz.querySelector("[data-aj-switch]");
  const swNota = raiz.querySelector("[data-aj-switch-nota]");
  sw.addEventListener("click", () => { cfg.receberPedidos = !cfg.receberPedidos; pintarSwitch(); guardar(); });
  function pintarSwitch() {
    sw.setAttribute("aria-checked", cfg.receberPedidos ? "true" : "false");
    swNota.textContent = cfg.receberPedidos ? "Ligado: as pessoas veem os seus dias livres." : "Em pausa: ninguém consegue reservar. Nada é apagado.";
  }

  // ---------- tempo de deslocação
  const desl = raiz.querySelectorAll("[data-aj-desl]");
  desl.forEach((b) => b.addEventListener("click", () => { cfg.deslocacao = Number(b.dataset.ajDesl); pintarDesl(); guardar(); }));
  function pintarDesl() { desl.forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.ajDesl) === cfg.deslocacao ? "true" : "false")); }

  // ---------- semana padrão
  const semanaBox = raiz.querySelector("[data-aj-semana]");
  function pintarSemana() {
    semanaBox.textContent = "";
    DIAS.forEach((nome, i) => {
      const d = cfg.semana[i] || { k: "none" };
      const linha = document.createElement("div");
      linha.className = "aj-dia";
      const rot = document.createElement("span");
      rot.textContent = nome;
      const tipo = document.createElement("select");
      tipo.className = "aj-campo";
      tipo.setAttribute("aria-label", `${nome}: disponibilidade`);
      [["free", "Livre"], ["from", "A partir de"], ["none", "Indisponível"]].forEach(([v, t]) => {
        const o = new Option(t, v); o.selected = d.k === v; tipo.append(o);
      });
      const hora = document.createElement("select");
      hora.className = "aj-campo";
      hora.setAttribute("aria-label", `${nome}: a partir de que horas`);
      for (let h = 6; h <= 21; h++) { const o = new Option(pad(h), h); o.selected = d.h === h; hora.append(o); }
      hora.hidden = d.k !== "from";
      tipo.addEventListener("change", () => {
        cfg.semana[i] = tipo.value === "from" ? { k: "from", h: d.h || 19 } : { k: tipo.value };
        pintarSemana(); guardar();
      });
      hora.addEventListener("change", () => { cfg.semana[i] = { k: "from", h: Number(hora.value) }; guardar(); });
      linha.append(rot, tipo, hora);
      semanaBox.append(linha);
    });
  }

  // ---------- locais
  const locaisBox = raiz.querySelector("[data-aj-locais]");
  function pintarLocais() {
    locaisBox.textContent = "";
    if (!Object.keys(cfg.locais).length) {
      const vazio = document.createElement("p");
      vazio.className = "muted";
      vazio.textContent = "Ainda sem locais. Adicione o primeiro abaixo.";
      locaisBox.append(vazio);
    }
    Object.keys(cfg.locais).forEach((nome) => {
      const lab = document.createElement("label");
      lab.className = "aj-check";
      const cb = document.createElement("input");
      cb.type = "checkbox"; cb.checked = !!cfg.locais[nome];
      cb.addEventListener("change", () => { cfg.locais[nome] = cb.checked; guardar(); });
      lab.append(cb, document.createTextNode(nome));
      locaisBox.append(lab);
    });
  }

  // Sugestões de locais (nov 2026): o que a maioria das pessoas oferece, a um toque.
  const SUGESTOES = ["Num parque ou ao ar livre", "No meu espaço", "Em sua casa (eu vou até você)", "Num lugar à sua escolha", "Online"];
  const sugBox = raiz.querySelector("[data-aj-sugestoes]");
  function pintarSugestoes() {
    if (!sugBox) return;
    sugBox.textContent = "";
    SUGESTOES.filter((n) => !(n in cfg.locais)).forEach((n) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = "+ " + n;
      b.addEventListener("click", () => { cfg.locais[n] = true; pintarLocais(); pintarSugestoes(); guardar(); });
      sugBox.append(b);
    });
    sugBox.previousElementSibling.hidden = !sugBox.children.length;
  }

  // Adicionar um local novo (ex.: "Em casa do cliente", "Online").
  const novoLocal = raiz.querySelector("[data-aj-local-novo]");
  raiz.querySelector("[data-aj-local-add]")?.addEventListener("click", () => {
    const nome = (novoLocal.value || "").trim().slice(0, 60);
    if (!nome || nome in cfg.locais || /[.\/~*\[\]]/.test(nome)) { novoLocal.focus(); return; }
    cfg.locais[nome] = true;
    novoLocal.value = "";
    pintarLocais(); pintarSugestoes(); guardar();
  });

  // ---------- deslocações por zona (dez 2026)
  const zonasBox = raiz.querySelector("[data-aj-zonas]");
  if (pro) raiz.querySelector("[data-aj-zonas-bloco]")?.remove(); // por agora, só o Lucas
  const TIPOS = [["fixo", "Acréscimo fixo"], ["combinar", "A combinar"], ["viagem", "Viagem paga pela pessoa (orçamento)"]];
  const BLOCOS = [["nada", "Só a folga normal"], ["1h", "1 hora antes e depois"], ["meio", "Meio dia"], ["dia", "O dia inteiro"]];
  function pintarZonas() {
    if (!zonasBox || pro) return;
    zonasBox.textContent = "";
    (cfg.zonas || []).forEach((z, i) => {
      const caixa = document.createElement("div"); caixa.className = "aj-zona";
      const lab = document.createElement("label"); lab.className = "aj-check";
      const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = z.ativa !== false;
      cb.addEventListener("change", () => { cfg.zonas[i].ativa = cb.checked; guardar(); });
      const nome = document.createElement("strong"); nome.textContent = z.nome;
      lab.append(cb, nome);
      const onde = document.createElement("p"); onde.className = "muted"; onde.textContent = z.onde || "";
      const campos = document.createElement("div"); campos.className = "aj-zona-campos";
      const sel = (rot, opcoes, valor, ao) => {
        const l = document.createElement("label"); l.className = "aj-campo-rot"; l.textContent = rot;
        const s = document.createElement("select"); s.className = "aj-campo";
        opcoes.forEach(([v, t]) => { const o = new Option(t, v); o.selected = v === valor; s.append(o); });
        s.addEventListener("change", () => ao(s.value)); l.append(s); return l;
      };
      campos.append(sel("Como se cobra", TIPOS, z.tipo, (v) => { cfg.zonas[i].tipo = v; pintarZonas(); guardar(); }));
      if (z.tipo === "fixo") {
        const l = document.createElement("label"); l.className = "aj-campo-rot"; l.textContent = "Acréscimo (€)";
        const n = document.createElement("input"); n.className = "aj-campo"; n.type = "number"; n.min = "0"; n.step = "1"; n.inputMode = "numeric"; n.value = z.acrescimo ?? 0;
        n.addEventListener("input", () => { cfg.zonas[i].acrescimo = Number(n.value || 0); guardar(); });
        l.append(n); campos.append(l);
      }
      campos.append(sel("Tempo que ocupa na agenda", BLOCOS, z.bloco, (v) => { cfg.zonas[i].bloco = v; guardar(); }));
      caixa.append(lab, onde, campos);
      zonasBox.append(caixa);
    });
  }

  // ---------- resumo dos preços com desconto
  const resumo = raiz.querySelector("[data-aj-resumo]");
  function resumoPrecos() {
    const pacote = (nome, v) => (v > 0 ? `, ${nome} ${euro(v)}` : "");
    const massagem = cfg.precoMassagem > 0
      ? ` Massagem ${euro(cfg.precoMassagem)}${pacote("Soltar", cfg.combo11)}${pacote("Cuidar", cfg.combo23)}.`
      : "";
    const f = 1 - (cfg.descontoLancamento || 0) / 100;
    const ate = cfg.descontoAte ? new Date(cfg.descontoAte + "T00:00:00").toLocaleDateString(({ pt: "pt-PT", fr: "fr-FR", es: "es-ES", it: "it-IT", ru: "ru-RU" }[((localStorage.getItem("neuromedit-language")) || "pt").slice(0, 2)] || "en-GB"), { day: "numeric", month: "long" }) : "";
    resumo.textContent = cfg.descontoLancamento > 0
      ? `Até ${ate}, quem reserva vê: sessão ${euro(cfg.precoAvulsa * f)}, pacote de 3 ${euro(cfg.pacote3 * f)}${pacote("pacote de 4", cfg.pacote4)}. Restante a pagar na hora numa sessão avulsa: ${euro(cfg.precoAvulsa * f - cfg.sinal)}.${massagem}`
      : `Quem reserva vê: sessão ${euro(cfg.precoAvulsa)}${pacote("pacote de 3", cfg.pacote3)}${pacote("pacote de 4", cfg.pacote4)}.${massagem}`;
  }

  function pintarTudo() {
    raiz.querySelectorAll("[data-aj]").forEach((inp) => { inp.value = cfg[inp.dataset.aj] ?? ""; });
    pintarSwitch(); pintarDesl(); pintarSemana(); pintarLocais(); pintarSugestoes(); pintarZonas(); resumoPrecos();
  }

  (async () => {
    estado.textContent = "Carregando…";
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        cfg = { ...cfg, ...(pro ? snap.data().sessao || {} : comServicosNovos(snap.data())) };
        estado.textContent = "Guardado.";
        pintarTudo();
      } else {
        pintarTudo();
        guardar(); // primeira vez: grava os valores combinados
      }
    } catch (err) {
      pintarTudo();
      estado.textContent = "Não consegui ler os ajustes. Verifique a ligação e recarregue.";
    }
  })();
}

/** Para a Agenda: a semana padrão guardada (ou a combinada, se ainda não houver). */
export async function lerSemanaPadrao() {
  try {
    const pro = proPainel();
    if (pro) {
      const s = await getDoc(doc(db, "pros", pro));
      return (s.exists() && s.data().sessao?.semana) || PADRAO_PRO.semana;
    }
    const snap = await getDoc(doc(db, "settings", "sessao"));
    return (snap.exists() && snap.data().semana) || PADRAO.semana;
  } catch (err) {
    return PADRAO.semana;
  }
}
