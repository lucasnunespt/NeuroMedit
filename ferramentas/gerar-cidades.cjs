/* Gera dados/cidades/<PAÍS>.json (um ficheiro por país) e dados/cidades/paises.json.
   Fontes: GeoNames (CC BY 4.0) pelos pacotes cities.json e all-the-cities (população);
   municípios do Brasil: kelvins/municipios-brasileiros (MIT); fusos: @photostructure/tz-lookup (CC0).
   Correr numa pasta à parte: npm i cities.json all-the-cities @photostructure/tz-lookup moment-timezone, com
   br.csv (municipios.csv) e uf.csv (estados.csv) ao lado; depois
     NODE_PATH=./node_modules node <repo>/ferramentas/gerar-cidades.cjs <repo>/dados/cidades */
const fs = require("fs"), path = require("path"), saida = process.argv[2];
const tz = require("@photostructure/tz-lookup");
const cid = require("cities.json"), pop = require("all-the-cities"), adm = Object.fromEntries(require("cities.json/admin1.json").map((x) => [x.code, x.name]));
const REG = {
  PT: { 14: "Lisboa", 23: "Açores" },
  ES: { 31: "Múrcia", "07": "Ilhas Baleares", 51: "Andaluzia", 53: "Ilhas Canárias", 54: "Castela-Mancha", 57: "Estremadura", 60: "Comunidade Valenciana", 34: "Astúrias", 32: "Navarra", 29: "Madri", 27: "La Rioja", 39: "Cantábria", 52: "Aragão", 55: "Castela e Leão", 56: "Catalunha", 58: "Galiza", 59: "País Basco" },
  FR: { 94: "Córsega", 53: "Bretanha", 27: "Borgonha-Franco-Condado", 75: "Nova Aquitânia", 28: "Normandia", 76: "Occitânia", 32: "Altos da França" },
  IT: { 15: "Sicília", 14: "Sardenha", "03": "Calábria", 20: "Vêneto", 19: "Vale de Aosta", 18: "Úmbria", 17: "Trentino-Alto Ádige", 16: "Toscana", 13: "Apúlia", 12: "Piemonte", 10: "Marcas", "09": "Lombardia", "08": "Ligúria", "07": "Lácio", "06": "Friul-Veneza Júlia", "05": "Emília-Romanha", "04": "Campânia", "02": "Basilicata", "01": "Abruzos" }
};
/* Nome em inglês no GeoNames → nome a mostrar | outros nomes que se podem escrever */
const NOMES = {
  PT: "Lisbon=Lisboa", ES: "Sevilla=Sevilha|Sevilla;Valencia=Valência;Málaga=Málaga;Zaragoza=Saragoça|Zaragoza;Bilbao=Bilbao|Bilbo;Donostia / San Sebastián=San Sebastián|Donostia;Córdoba=Córdoba|Córdova;A Coruña=A Coruña|La Coruña|Corunha;Palma=Palma|Palma de Mallorca|Maiorca;Santiago de Compostela=Santiago de Compostela|Compostela",
  FR: "Marseille=Marselha|Marseille;Lyon=Lyon|Lião;Bordeaux=Bordéus|Bordeaux;Strasbourg=Estrasburgo|Strasbourg;Nice=Nice|Niza",
  IT: "Rome=Roma;Florence=Florença|Firenze;Venice=Veneza|Venezia;Naples=Nápoles|Napoli;Turin=Turim|Torino;Milan=Milão|Milano;Genoa=Gênova|Genova;Padua=Pádua|Padova;Bologna=Bolonha|Bologna;Mantua=Mântua|Mantova;Verona=Verona;Bolzano=Bolzano|Bozen;Trento=Trento;Ravenna=Ravena|Ravenna;Perugia=Perúgia|Perugia",
  GB: "London=Londres;Edinburgh=Edimburgo", DE: "Berlin=Berlim;Munich=Munique|München;Köln=Colônia|Köln;Frankfurt am Main=Frankfurt;Hamburg=Hamburgo;Stuttgart=Stuttgart|Estugarda", BE: "Brussels=Bruxelas|Bruxelles;Antwerp=Antuérpia|Antwerpen;Brugge=Bruges|Brugge", NL: "Amsterdam=Amsterdã|Amesterdão|Amsterdam;Rotterdam=Roterdã|Rotterdam;The Hague=Haia|Den Haag",
  CH: "Zürich=Zurique|Zürich;Geneva=Genebra|Genève;Bern=Berna|Bern;Basel=Basileia|Basel;Lausanne=Lausanne", AT: "Vienna=Viena|Wien", CZ: "Prague=Praga|Praha", PL: "Warsaw=Varsóvia|Warszawa;Kraków=Cracóvia|Kraków", RU: "Moscow=Moscou|Moscovo|Москва;Saint Petersburg=São Petersburgo|Санкт-Петербург", UA: "Kyiv=Kiev|Kyiv|Київ", RO: "Bucharest=Bucareste|București", GR: "Athens=Atenas", DK: "Copenhagen=Copenhague|København", SE: "Stockholm=Estocolmo|Stockholm", HU: "Budapest=Budapeste|Budapest", IE: "Dublin=Dublin", US: "New York City=Nova York|New York|Nova Iorque;Philadelphia=Filadélfia|Philadelphia", MX: "Mexico City=Cidade do México|Ciudad de México", CU: "Havana=Havana|La Habana", PY: "Asunción=Assunção|Asunción", UY: "Montevideo=Montevidéu|Montevideo", CV: "Praia=Praia", JP: "Tokyo=Tóquio|Tokyo;Kyoto=Quioto|Kyoto", CN: "Beijing=Pequim|Beijing;Shanghai=Xangai|Shanghai", IN: "New Delhi=Nova Deli|New Delhi", TR: "Istanbul=Istambul|Istanbul", EG: "Cairo=Cairo", MA: "Casablanca=Casablanca;Marrakesh=Marrakech|Marraquexe", ZA: "Cape Town=Cidade do Cabo|Cape Town;Johannesburg=Joanesburgo|Johannesburg", CO: "Bogotá=Bogotá;Cartagena=Cartagena", SG: "Singapore=Singapura|Singapore", LU: "Luxembourg=Luxemburgo|Luxembourg"
};
const nomes = Object.fromEntries(Object.entries(NOMES).map(([p, s]) => [p, Object.fromEntries(s.split(";").map((x) => { const [a, b] = x.split("="), [n, ...o] = b.split("|"); return [a, [n, ...o, a].filter((v, i, t) => t.indexOf(v) === i)]; }))]));
const porPais = {};
const chaveP = (n, p) => p + "|" + n, P = {};
for (const x of pop) (P[chaveP(x.name, x.country)] ??= []).push([...x.loc.coordinates, x.population]);
for (const x of cid) {
  if (x.country === "BR") continue;
  const la = +x.lat, lo = +x.lng, g = (P[chaveP(x.name, x.country)] || []).find((v) => Math.abs(v[0] - lo) < 0.15 && Math.abs(v[1] - la) < 0.15);
  (porPais[x.country] ??= []).push({ n: x.name, r: REG[x.country]?.[x.admin1] || adm[`${x.country}.${x.admin1}`] || "", ro: adm[`${x.country}.${x.admin1}`] || "", la, lo, p: g ? g[2] : 0 });
}
const csv = (f) => fs.readFileSync(f, "utf8").replace(/^\uFEFF/, "").trim().split(/\r?\n/).slice(1).map((l) => l.split(","));
const UF = Object.fromEntries(csv("uf.csv").map((l) => [l[0], l[2]]));
const popBR = pop.filter((x) => x.country === "BR");
const simples = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
porPais.BR = csv("br.csv").map((l) => { const la = +l[2], lo = +l[3], g = popBR.find((x) => simples(x.name) === simples(l[1]) && Math.abs(x.loc.coordinates[1] - la) < 0.5 && Math.abs(x.loc.coordinates[0] - lo) < 0.5); return { n: l[1], r: UF[l[5]], la, lo, p: g ? g.population : +l[4] }; });
/* O mapa de fusos é aproximado junto às fronteiras: só valem os fusos do próprio país e, no Brasil, os do
   próprio estado. Fora disso, usa-se o da cidade certa mais próxima. */
const ZBR = { AC: ["Rio_Branco"], AM: ["Manaus", "Eirunepe"], RR: ["Boa_Vista"], RO: ["Porto_Velho"], MT: ["Cuiaba"], MS: ["Campo_Grande"], PA: ["Belem", "Santarem"], AP: ["Belem"], MA: ["Fortaleza"], PI: ["Fortaleza"], CE: ["Fortaleza"], RN: ["Fortaleza"], PB: ["Fortaleza"], PE: ["Recife", "Noronha"], AL: ["Maceio"], SE: ["Maceio"], BA: ["Bahia"], TO: ["Araguaina"] };
const paisesTz = require("moment-timezone/data/meta/latest.json").countries;
const SIGLA = Object.fromEntries(csv("uf.csv").map((l) => [l[2], l[1]]));
function fusos(pais, L) {
  const doPais = paisesTz[pais]?.zones || [];
  const validos = (x) => (pais === "BR" ? (ZBR[SIGLA[x.r]] || ["Sao_Paulo"]).map((z) => "America/" + z) : doPais);
  for (const x of L) { try { x.z = tz(x.la, x.lo); } catch { x.z = ""; } const v = validos(x); x.ok = !!x.z && (!v.length || v.includes(x.z)); }
  const bons = L.filter((x) => x.ok); let n = 0;
  for (const x of L) if (!x.ok) {
    const v = validos(x); n++;
    if (v.length === 1) { x.z = v[0]; continue; }
    let d = Infinity; for (const b of bons) if (!v.length || v.includes(b.z)) { const q = (b.la - x.la) ** 2 + ((b.lo - x.lo) * Math.cos(x.la * Math.PI / 180)) ** 2; if (q < d && (pais !== "BR" || b.r === x.r)) { d = q; x.z = b.z; } }
    if (d === Infinity && v.length) x.z = v[0];
  }
  return n;
}
fs.mkdirSync(saida, { recursive: true });
for (const f of fs.readdirSync(saida)) fs.unlinkSync(path.join(saida, f));
let tot = 0, corrigidas = 0; const lista = {};
for (const [pais, L] of Object.entries(porPais)) {
  const r = [], o = {}, z = [], idx = (t, v) => { let i = t.indexOf(v); if (i < 0) i = t.push(v) - 1; return i; };
  const visto = new Set(), usados = new Set();
  // Cidades com nome próprio na lista e sem população encontrada (o nome muda entre as fontes): contam como grandes.
  for (const x of L) if (!x.p && nomes[pais]?.[x.n]) x.p = 150000;
  L.sort((a, b) => b.p - a.p || a.n.localeCompare(b.n));
  const c = []; corrigidas += fusos(pais, L);
  for (const x of L) {
    const k = `${x.n}|${x.r}|${x.la.toFixed(1)}|${x.lo.toFixed(1)}`; if (visto.has(k)) continue; visto.add(k);
    const fuso = x.z; if (!fuso) continue;
    const al = !usados.has(x.n) && nomes[pais]?.[x.n], limpo = x.n.replace(/[|]/g, "/");
    if (al) usados.add(x.n);
    if (x.ro && x.ro !== x.r) o[x.r] = x.ro;
    c.push([al ? al[0] : limpo, idx(r, x.r), +x.la.toFixed(2), +x.lo.toFixed(2), idx(z, fuso), ...(al && al.length > 1 ? [al.slice(1).join("/")] : [])].join("|"));
  }
  fs.writeFileSync(path.join(saida, pais + ".json"), JSON.stringify({ r, ...(Object.keys(o).length ? { o: r.map((n) => o[n] || n) } : {}), z, c })); lista[pais] = c.length; tot += c.length;
}
fs.writeFileSync(path.join(saida, "paises.json"), JSON.stringify(Object.keys(lista).sort()));
for (const [p, o] of Object.entries(nomes)) for (const k in o) if (!porPais[p]?.some((x) => x.n === k)) console.log("nome por casar:", p, k);
console.log("fusos corrigidos", corrigidas);
console.log(tot, Object.keys(lista).length, ["BR", "PT", "ES", "FR", "IT", "US"].map((p) => p + lista[p]).join(" "));
