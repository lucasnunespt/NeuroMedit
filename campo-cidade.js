/* ==========================================================
   campo-cidade.js — escolher a cidade onde se nasceu: país e, depois, escrever o nome.
   Só carrega o ficheiro do país escolhido (dados/cidades/<PAÍS>.json). A procura é feita
   no aparelho: ignora acentos, aceita outros nomes (Firenze, Lisbon) e um erro de letra.
   O estado ou a região aparece ao lado, para distinguir cidades com o mesmo nome.
   ========================================================== */
const DA_COMUNIDADE = ["BR", "PT", "ES", "FR", "IT"];
const simples = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[-'’.]/g, " ").replace(/\s+/g, " ").trim();
const guardados = new Map();

/* Os nomes a mostrar vêm em português (Florença); nas outras línguas, o que a pessoa escreveu (Firenze) e a região no original. */
export function carregarPais(pais, base = "dados/cidades/") {
  if (!guardados.has(pais)) guardados.set(pais, fetch(`${base}${pais}.json`).then((r) => { if (!r.ok) throw new Error("cidades"); return r.json(); }).then(({ r, o = r, z, c }) => c.map((l) => {
    const [nome, ri, lat, lon, zi, outros = ""] = l.split("|");
    const nomes = [nome, ...outros.split("/").filter(Boolean)];
    return { nome, nomes, regiao: r[ri], regiaoOriginal: o[ri], lat: +lat, lon: +lon, fuso: z[zi], pais, busca: nomes.map(simples) };
  })).catch((e) => { guardados.delete(pais); throw e; }));
  return guardados.get(pais);
}
/* Uma letra trocada, a mais, a menos ou fora de ordem. */
function quase(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
/** As cidades vêm por população: dentro de cada grupo, a maior aparece primeiro. */
export function procurar(lista, texto, max = 7) {
  const q = simples(texto); if (q.length < 2) return [];
  const g = [[], [], [], []];
  for (const c of lista) {
    if (c.busca.includes(q)) g[0].push(c);
    else if (c.busca.some((n) => n.startsWith(q))) g[1].push(c);
    else if (c.busca.some((n) => n.includes(" " + q))) g[2].push(c);
  }
  if (!g[0].length && !g[1].length && !g[2].length && q.length > 3) for (const c of lista) if (c.busca.some((n) => quase(n.length > q.length + 1 ? n.slice(0, q.length) : n, q))) g[3].push(c);
  return g.flat().slice(0, max);
}

let serie = 0;
/** t: { pais, cidade, dica, nada, erro, comunidade, outros }. aoMudar recebe a cidade ou null. */
export async function criarCampoCidade(raiz, { t, lingua = "pt-BR", valor = null, pais = "BR", aoMudar = () => {} }) {
  const id = `cid${++serie}`, el = (h) => { const d = document.createElement("template"); d.innerHTML = h; return d.content; };
  raiz.classList.add("campo-cidade");
  raiz.replaceChildren(el(`
    <label><span></span><select></select></label>
    <div class="campo-cidade-busca"><label for="${id}"></label>
      <input id="${id}" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-l" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="search">
      <ul id="${id}-l" role="listbox" hidden></ul></div>
    <p role="status"></p>`));
  const sel = raiz.querySelector("select"), inp = raiz.querySelector("input"), ul = raiz.querySelector("ul"), diz = raiz.querySelector("p");
  raiz.querySelector("label span").textContent = t.pais; raiz.querySelector(`label[for=${id}]`).textContent = t.cidade; ul.setAttribute("aria-label", t.cidade);
  let nomeDe = (p) => p; try { const d = new Intl.DisplayNames([lingua], { type: "region" }); nomeDe = (p) => d.of(p) || p; } catch { /* fica o código */ }
  const pt = lingua.startsWith("pt");
  const vista = (c, q) => { if (pt) return { ...c }; const i = c.busca.findIndex((n, k) => k > 0 && n.startsWith(q)); return { ...c, nome: c.nomes[i > 0 ? i : 0], regiao: c.regiaoOriginal }; };
  let escolhida = valor, lista = [], vistos = [], ativo = -1, vez = 0;
  const grupo = (nome, ps) => { const o = document.createElement("optgroup"); o.label = nome; for (const p of ps) o.append(new Option(nomeDe(p), p)); return o; };
  sel.append(grupo(t.comunidade, DA_COMUNIDADE));
  sel.value = DA_COMUNIDADE.includes(valor?.pais || pais) ? valor?.pais || pais : "BR";
  if (valor) inp.value = valor.nome;

  const dizer = () => { diz.textContent = escolhida ? [escolhida.nome, escolhida.regiao, nomeDe(escolhida.pais)].filter((x, i, a) => x && a.indexOf(x) === i).join(", ") : t.dica; };
  const fechar = () => { ul.hidden = true; ativo = -1; inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant"); };
  const escolher = (v) => { const { nome, regiao, lat, lon, fuso, pais: p } = v, c = { nome, regiao, lat, lon, fuso, pais: p }; escolhida = c; inp.value = c.nome; fechar(); dizer(); aoMudar(c); };
  const marcar = (i) => { ativo = i; [...ul.children].forEach((li, k) => { li.setAttribute("aria-selected", String(k === i)); if (k === i) li.scrollIntoView({ block: "nearest" }); }); if (i >= 0) inp.setAttribute("aria-activedescendant", `${id}-${i}`); };
  async function atualizar() {
    const eu = ++vez;
    try { lista = await carregarPais(sel.value); } catch { if (eu === vez) { fechar(); diz.textContent = t.erro; } return; }
    if (eu !== vez) return;
    vistos = procurar(lista, inp.value).map((c) => vista(c, simples(inp.value)));
    ul.replaceChildren(...vistos.map((c, i) => { const li = document.createElement("li"); li.id = `${id}-${i}`; li.setAttribute("role", "option"); li.setAttribute("aria-selected", "false"); const b = document.createElement("span"), s = document.createElement("small"); b.textContent = c.nome; s.textContent = c.regiao; li.append(b, s); return li; }));
    ul.hidden = !vistos.length; inp.setAttribute("aria-expanded", String(!!vistos.length)); ativo = -1;
    diz.textContent = !vistos.length && simples(inp.value).length > 1 ? t.nada : t.dica;
  }
  inp.addEventListener("input", () => { if (escolhida) { escolhida = null; aoMudar(null); } atualizar(); });
  inp.addEventListener("focus", () => { carregarPais(sel.value).catch(() => {}); if (escolhida) inp.select(); });
  inp.addEventListener("blur", () => setTimeout(fechar, 150));
  inp.addEventListener("keydown", (e) => {
    if (ul.hidden) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); marcar((ativo + (e.key === "ArrowDown" ? 1 : -1) + vistos.length) % vistos.length); }
    else if (e.key === "Enter") { e.preventDefault(); escolher(vistos[Math.max(0, ativo)]); }
    else if (e.key === "Escape") fechar();
  });
  ul.addEventListener("pointerdown", (e) => e.preventDefault());        // o campo não perde o foco antes do toque
  ul.addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) escolher(vistos[[...ul.children].indexOf(li)]); });
  sel.addEventListener("change", () => { escolhida = null; inp.value = ""; aoMudar(null); fechar(); dizer(); inp.focus(); });
  dizer();
  try {
    const todos = await fetch("dados/cidades/paises.json").then((r) => r.json());
    sel.append(grupo(t.outros, todos.filter((p) => !DA_COMUNIDADE.includes(p)).sort((a, b) => nomeDe(a).localeCompare(nomeDe(b), lingua))));
    sel.value = valor?.pais || (todos.includes(pais) ? pais : "BR");
  } catch { /* sem a lista completa, ficam os países da Comunidade */ }
}
