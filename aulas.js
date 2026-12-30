/**
 * aulas.js — aulas de grupo de um profissional (ClassCard do design system, decidido a 3 dez 2026).
 *
 * Caso de origem: a Micaela dá aulas de yoga em estúdios. As aulas são pagas aos estúdios, mas ela quer mostrá-las
 * no NeuroMedit com um link direto para marcar. O Lucas preenche tudo por ela; ela só aprova.
 *
 * Dados: perfil.aulas = [{ id, titulo, dia (0 = domingo … 6 = sábado), inicio "HH:MM", fim "HH:MM", lugar, bairro,
 *   nivel, idiomas, preco, formato: "grupo" | "particular",
 *   reserva: { tipo: "app" | "mensagem", link (aplicação ou site onde se marca), mensagem (WhatsApp ou link) },
 *   foto (opcional: imagem pequena 16:10 em data:, ou https), pausa, volta "AAAA-MM-DD", revisto "AAAA-MM-DD" }].
 * Vidro (aprovado a 31 dez 2026): com foto da aula, a foto enche o cartão e o texto fica num painel de vidro
 *   (token --vidro-blur); sem foto da aula, a foto do professor desfocada dá a cor; sem nenhuma, o cartão simples.
 * Aulas online: mostram a hora de quem vê, com a hora da cidade do professor por baixo (opcoes.fuso).
 * Como se marca (31 dez 2026): aula de grupo → "Marcar em {aplicação}", que leva direto à aplicação que a professora usa
 *   para essa aula; se também houver WhatsApp, "ou marcar por mensagem" por baixo. Aula particular → só por mensagem.
 *   Dados antigos: tipo "estudio" passa a "app"; em "mensagem", o número que estava em link passa a mensagem.
 * Vive no próprio perfil (/pros/{id}.perfil, /settings/perfil ou o perfil de um convite): lê-se e escreve-se com ele.
 *
 * Regras do ClassCard: sem vagas nem contagens; o botão diz sempre para onde leva; "Por confirmar" quando o horário
 * não é revisto há mais de 30 dias; "Em pausa" sem botão de marcar; um perfil com todas as aulas.
 * Revisto a 3 dez 2026 pelos artigos da NN/g: lista numa coluna agrupada por dia, links na mesma aba, botão sempre
 * secundário (um só primário por ecrã), "Por confirmar" em tom destaque, "Como chegar", erros junto ao campo.
 */

import { tradutor, nomeDia, locale } from "./lingua.js";
import { encolherFotoAula } from "./foto.js";

export const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
// Textos do ClassCard na página pública (PT e EN; as outras línguas mostram o inglês). O editor do painel fica em português.
const TA = tradutor({
  pt: { pausa: "Em pausa", confirmar: "Por confirmar", lugar: "Lugar a confirmar", chegar: "Como chegar", aula: "Aula de grupo",
    volta: "Volta a {data}.", semVolta: "Sem data de regresso, por agora.", cal: "Adicionar ao calendário", ics: "Outro calendário (.ics)",
    notaConf: "Confirme o horário com o estúdio antes de ir.", msg: "Marcar por mensagem", noEstudio: "Marcar no {lugar}", estudio: "estúdio",
    marcarEm: "Marcar em {app}", ouMsg: "ou marcar por mensagem", notaApp: "Abre o {app}. A marcação e o pagamento são feitos lá.", particular: "Aula particular", suaHora: "na sua hora", entrarEm: "Entrar no {app}", notaEntrar: "O link da aula ao vivo.", horaEm: "{hora} em {cidade}", horaProf: "{hora} na hora do professor", fotoDe: "Foto da aula {t}",
    notaEstudio: "Abre o site do estúdio. A marcação e o pagamento são feitos lá.", as: "às",
    "Todos os níveis": "Todos os níveis", "Iniciantes": "Iniciantes", "Intermédio": "Intermédio", "Avançado": "Avançado",
    detalhes: "Aula de grupo, vista no NeuroMedit. A marcação é feita no estúdio." },
  en: { pausa: "On a break", confirmar: "To be confirmed", lugar: "Place to be confirmed", chegar: "Directions", aula: "Group class",
    volta: "Back on {data}.", semVolta: "No return date yet.", cal: "Add to calendar", ics: "Other calendar (.ics)",
    notaConf: "Check the time with the studio before you go.", msg: "Book by message", noEstudio: "Book at {lugar}", estudio: "the studio",
    marcarEm: "Book on {app}", ouMsg: "or book by message", notaApp: "Opens {app}. Booking and payment happen there.", particular: "Private class", suaHora: "your time", entrarEm: "Join on {app}", notaEntrar: "The link to the live class.", horaEm: "{hora} in {cidade}", horaProf: "{hora} teacher's time", fotoDe: "Photo of the {t} class",
    notaEstudio: "Opens the studio's website. Booking and payment happen there.", as: "to",
    "Todos os níveis": "All levels", "Iniciantes": "Beginners", "Intermédio": "Intermediate", "Avançado": "Advanced",
    detalhes: "Group class, found on NeuroMedit. Booking happens at the studio." },
  fr: { pausa: "En pause", confirmar: "À confirmer", lugar: "Lieu à confirmer", chegar: "Itinéraire", aula: "Cours collectif",
    volta: "Reprise le {data}.", semVolta: "Pas encore de date de reprise.", cal: "Ajouter au calendrier", ics: "Autre calendrier (.ics)",
    notaConf: "Confirmez l'horaire avec le studio avant d'y aller.", msg: "Réserver par message", noEstudio: "Réserver chez {lugar}", estudio: "le studio",
    marcarEm: "Réserver sur {app}", ouMsg: "ou réserver par message", notaApp: "Ouvre {app}. La réservation et le paiement se font là-bas.", particular: "Cours particulier", suaHora: "votre heure", entrarEm: "Rejoindre sur {app}", notaEntrar: "Le lien du cours en direct.", horaEm: "{hora} à {cidade}", horaProf: "{hora} heure du professeur", fotoDe: "Photo du cours {t}",
    notaEstudio: "Ouvre le site du studio. La réservation et le paiement se font là-bas.", as: "à",
    "Todos os níveis": "Tous niveaux", "Iniciantes": "Débutants", "Intermédio": "Intermédiaire", "Avançado": "Avancé",
    detalhes: "Cours collectif, trouvé sur NeuroMedit. La réservation se fait au studio." },
  es: { pausa: "En pausa", confirmar: "Por confirmar", lugar: "Lugar por confirmar", chegar: "Cómo llegar", aula: "Clase de grupo",
    volta: "Vuelve el {data}.", semVolta: "Sin fecha de vuelta, por ahora.", cal: "Añadir al calendario", ics: "Otro calendario (.ics)",
    notaConf: "Confirma el horario con el estudio antes de ir.", msg: "Reservar por mensaje", noEstudio: "Reservar en {lugar}", estudio: "el estudio",
    marcarEm: "Reservar en {app}", ouMsg: "o reservar por mensaje", notaApp: "Abre {app}. La reserva y el pago se hacen allí.", particular: "Clase particular", suaHora: "tu hora", entrarEm: "Entrar en {app}", notaEntrar: "El enlace de la clase en directo.", horaEm: "{hora} en {cidade}", horaProf: "{hora} hora del profesor", fotoDe: "Foto de la clase {t}",
    notaEstudio: "Abre la web del estudio. La reserva y el pago se hacen allí.", as: "a",
    "Todos os níveis": "Todos los niveles", "Iniciantes": "Principiantes", "Intermédio": "Intermedio", "Avançado": "Avanzado",
    detalhes: "Clase de grupo, vista en NeuroMedit. La reserva se hace en el estudio." },
  it: { pausa: "In pausa", confirmar: "Da confermare", lugar: "Luogo da confermare", chegar: "Indicazioni", aula: "Lezione di gruppo",
    volta: "Riprende il {data}.", semVolta: "Ancora nessuna data di ripresa.", cal: "Aggiungi al calendario", ics: "Altro calendario (.ics)",
    notaConf: "Conferma l'orario con lo studio prima di andare.", msg: "Prenota con un messaggio", noEstudio: "Prenota da {lugar}", estudio: "lo studio",
    marcarEm: "Prenota su {app}", ouMsg: "o prenota con un messaggio", notaApp: "Apre {app}. Prenotazione e pagamento si fanno lì.", particular: "Lezione privata", suaHora: "la tua ora", entrarEm: "Entra su {app}", notaEntrar: "Il link della lezione dal vivo.", horaEm: "{hora} a {cidade}", horaProf: "{hora} ora dell'insegnante", fotoDe: "Foto della lezione {t}",
    notaEstudio: "Apre il sito dello studio. Prenotazione e pagamento si fanno lì.", as: "alle",
    "Todos os níveis": "Tutti i livelli", "Iniciantes": "Principianti", "Intermédio": "Intermedio", "Avançado": "Avanzato",
    detalhes: "Lezione di gruppo, trovata su NeuroMedit. La prenotazione si fa allo studio." },
  ru: { pausa: "Перерыв", confirmar: "Уточняется", lugar: "Место уточняется", chegar: "Как добраться", aula: "Групповое занятие",
    volta: "Возобновится {data}.", semVolta: "Дата возобновления пока неизвестна.", cal: "Добавить в календарь", ics: "Другой календарь (.ics)",
    notaConf: "Уточните время в студии перед визитом.", msg: "Записаться через сообщение", noEstudio: "Записаться в {lugar}", estudio: "студии",
    marcarEm: "Записаться в {app}", ouMsg: "или записаться через сообщение", notaApp: "Откроется {app}. Запись и оплата — там.", particular: "Индивидуальное занятие", suaHora: "ваше время", entrarEm: "Войти в {app}", notaEntrar: "Ссылка на занятие в прямом эфире.", horaEm: "{hora} в городе {cidade}", horaProf: "{hora} по времени преподавателя", fotoDe: "Фото занятия {t}",
    notaEstudio: "Откроется сайт студии. Запись и оплата — там.", as: "до",
    "Todos os níveis": "Все уровни", "Iniciantes": "Начинающие", "Intermédio": "Средний", "Avançado": "Продвинутый",
    detalhes: "Групповое занятие, найдено на NeuroMedit. Запись — в студии." }
});
/** O dia da semana na língua da página (para títulos e cartões públicos). */
export const diaPublico = (i) => nomeDia(i);
const ORDEM_DIAS = [1, 2, 3, 4, 5, 6, 0]; // segunda a domingo
export const NIVEIS = ["Todos os níveis", "Iniciantes", "Intermédio", "Avançado"];
export const FORMATOS = { grupo: "Aula de grupo", particular: "Aula particular" };
export const RESERVAS = {
  app: "Na aplicação ou site que uso para esta aula",
  mensagem: "Só por mensagem (WhatsApp)"
};
/** O nome da aplicação a partir do link (as mais usadas por estúdios e professores); sem nome conhecido, nada. */
const APPS = [
  [/momence\.com$/, "Momence"], [/mindbodyonline\.com$|mindbody\.io$/, "Mindbody"], [/eversports\./, "Eversports"],
  [/bsport\.io$/, "bsport"], [/classpass\.com$/, "ClassPass"], [/glofox\.com$/, "Glofox"], [/wellnessliving\.com$/, "WellnessLiving"],
  [/arketa\.co$/, "Arketa"], [/teamup\.com$|goteamup\.com$/, "TeamUp"], [/fitogram\./, "Fitogram"], [/calendly\.com$/, "Calendly"],
  [/setmore\.com$/, "Setmore"], [/acuityscheduling\.com$/, "Acuity"], [/zoom\.us$/, "Zoom"], [/instagram\.com$/, "Instagram"],
  [/(^|\.)wa\.me$|whatsapp\.com$/, "WhatsApp"], [/meet\.google\.com$/, "Google Meet"], [/forms\.gle$|docs\.google\.com$/, "Google Forms"]
];
export function nomeApp(link) {
  try { const h = new URL(link).hostname.replace(/^www\./, ""); return (APPS.find(([re]) => re.test(h)) || [])[1] || ""; } catch (e) { return ""; }
}
// "No NeuroMedit" fica para quando houver marcação de aulas de grupo: reservar.html marca sessões individuais.
const DIAS_POR_CONFIRMAR = 30;

const hojeISO = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Só links https: nada de javascript: nem outros esquemas. */
function linkSeguro(link) {
  const t = String(link || "").trim();
  return /^https:\/\/[^\s]+$/i.test(t) ? t : "";
}
/** Só fotos pequenas em data: (jpeg/png/webp) ou links https; o resto é ignorado. */
export function fotoSegura(f) {
  const t = String(f || "");
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(t) && t.length <= 200 * 1024) return t;
  return /^https:\/\/[^\s"'()]+$/i.test(t) ? t : "";
}
/** Online: o lugar diz online, Zoom, Meet ou vídeo. */
export const ehOnline = (a) => /online|zoom|meet|v[ií]deo/i.test(`${a.lugar || ""} ${a.bairro || ""}`);
/** Um número de telefone vira link do WhatsApp; um link https fica como está. */
function linkMensagem(valor) {
  const t = String(valor || "").trim();
  if (linkSeguro(t)) return t;
  const num = t.replace(/[^\d]/g, "");
  return num.length >= 9 ? `https://wa.me/${num.length === 9 ? "351" + num : num}` : "";
}

export function normalizar(a = {}) {
  // Dados antigos: "estudio" é a aplicação/site; em "mensagem", o número vivia em link.
  const antigo = a.reserva?.tipo;
  const tipo = antigo === "mensagem" ? "mensagem" : "app";
  const mensagem = String(a.reserva?.mensagem || (antigo === "mensagem" ? a.reserva?.link : "") || "").trim().slice(0, 300);
  const link = antigo === "mensagem" && !a.reserva?.mensagem ? "" : String(a.reserva?.link || "").trim().slice(0, 300);
  const formato = FORMATOS[a.formato] ? a.formato : "grupo";
  return {
    id: a.id || Math.random().toString(36).slice(2, 10),
    titulo: String(a.titulo || "").slice(0, 60),
    dia: Number.isInteger(+a.dia) && +a.dia >= 0 && +a.dia <= 6 ? +a.dia : 1,
    inicio: HORA.test(a.inicio) ? a.inicio : "",
    fim: HORA.test(a.fim) ? a.fim : "",
    lugar: String(a.lugar || "").slice(0, 60),
    bairro: String(a.bairro || "").slice(0, 40),
    nivel: NIVEIS.includes(a.nivel) ? a.nivel : "",
    idiomas: String(a.idiomas || "").slice(0, 20),
    preco: String(a.preco || "").slice(0, 30),
    formato,
    reserva: { tipo: formato === "particular" ? "mensagem" : tipo, link, mensagem },
    foto: fotoSegura(a.foto),
    pausa: !!a.pausa,
    volta: /^\d{4}-\d{2}-\d{2}$/.test(a.volta || "") ? a.volta : "",
    revisto: /^\d{4}-\d{2}-\d{2}$/.test(a.revisto || "") ? a.revisto : hojeISO()
  };
}

/** Segunda a domingo; dentro do dia, por hora. */
export function ordenar(lista = []) {
  return [...lista].sort((x, y) => ORDEM_DIAS.indexOf(x.dia) - ORDEM_DIAS.indexOf(y.dia) || String(x.inicio).localeCompare(String(y.inicio)));
}

export function porConfirmar(a, hoje = new Date()) {
  const r = Date.parse(a.revisto || "");
  return !r || (hoje - r) / 864e5 > DIAS_POR_CONFIRMAR;
}
export function emPausa(a, hoje = new Date()) {
  if (!a.pausa) return false;
  return !a.volta || Date.parse(a.volta + "T23:59:59") >= hoje.getTime();
}

/** A próxima vez que a aula acontece (ou a data de regresso, se estiver em pausa). */
export function proximaData(a, hoje = new Date()) {
  const [h, m] = (a.inicio || "00:00").split(":").map(Number);
  const base = a.pausa && a.volta ? new Date(a.volta + "T00:00:00") : new Date(hoje);
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate(), h, m);
  while (d.getDay() !== a.dia || d < hoje) d.setDate(d.getDate() + 1);
  return d;
}

// ---------- Fuso: a hora da aula num fuso → o instante real (para mostrar na hora de quem vê)
const fusoDeQuemVe = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { return ""; } };
function desvio(fuso, t) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: fuso, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - t;
}
function instante(y, m, d, h, mi, fuso) {
  const g = Date.UTC(y, m, d, h, mi);
  const t = g - desvio(fuso, g);
  return new Date(g - desvio(fuso, t));
}
/** A próxima aula na hora de quem vê, quando o fuso do professor é outro. null se for a mesma hora. */
export function horaDeQuemVe(a, fuso, hoje = new Date()) {
  const meu = fusoDeQuemVe();
  if (!fuso || !meu || fuso === meu || !a.inicio) return null;
  try {
    const d = proximaData(a, hoje);
    const [h, m] = a.inicio.split(":").map(Number);
    const ini = instante(d.getFullYear(), d.getMonth(), d.getDate(), h, m, fuso);
    if (Math.abs(ini - d) < 6e4) return null; // mesma hora, fusos com o mesmo desvio
    let fim = null;
    if (a.fim) { const [hf, mf] = a.fim.split(":").map(Number); fim = instante(d.getFullYear(), d.getMonth(), d.getDate(), hf, mf, fuso); }
    const fmt = (x) => x.toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const outroDia = ini.toDateString() !== d.toDateString();
    return { ini, texto: fmt(ini) + (fim ? "–" + fmt(fim) : ""), dia: outroDia ? nomeDia(ini.getDay()) : "" };
  } catch (e) { return null; }
}

/** Para onde leva o botão, e o que diz. Devolve também a alternativa por mensagem, quando há.
 *  Aula particular: só mensagem. Aula de grupo: a aplicação da professora; a mensagem fica como segunda opção. */
export function reservaDe(aBruta) {
  const a = normalizar(aBruta);
  const msg = linkMensagem(a.reserva.mensagem);
  const porMensagem = msg ? { href: msg, texto: TA("msg"), icone: "message", nota: "" } : null;
  if (a.formato === "particular" || a.reserva.tipo === "mensagem") return porMensagem;
  const href = linkSeguro(a.reserva.link);
  if (!href) return porMensagem;
  const app = nomeApp(href);
  if (app === "Zoom" || app === "Google Meet") return { href, texto: TA("entrarEm", { app }), icone: "external", nota: TA("notaEntrar"), alternativa: porMensagem };
  return app
    ? { href, texto: TA("marcarEm", { app }), icone: "external", nota: TA("notaApp", { app }), alternativa: porMensagem }
    : { href, texto: TA("noEstudio", { lugar: a.lugar || TA("estudio") }), icone: "external", nota: TA("notaEstudio"), alternativa: porMensagem };
}

// ---------- Adicionar ao calendário (sem servidor)
const p2 = (n) => String(n).padStart(2, "0");
const carimbo = (d) => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}T${p2(d.getHours())}${p2(d.getMinutes())}00`;
function intervalo(a) {
  const ini = proximaData(a);
  const [h, m] = (a.fim || a.inicio || "00:00").split(":").map(Number);
  const fim = new Date(ini.getFullYear(), ini.getMonth(), ini.getDate(), h, m);
  if (fim <= ini) fim.setTime(ini.getTime() + 60 * 6e4);
  return [ini, fim];
}
const ondeTexto = (a) => [a.lugar, a.bairro].filter(Boolean).join(", ");
/** "Como chegar": abre o mapa com o lugar e o bairro. */
export const linkMapa = (a) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(ondeTexto(a));

export function linkGoogle(a, nomePro = "") {
  const [ini, fim] = intervalo(a);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: a.titulo + (nomePro ? ` · ${nomePro}` : ""),
    dates: `${carimbo(ini)}/${carimbo(fim)}`,
    ctz: "Europe/Lisbon",
    location: ondeTexto(a),
    details: TA("detalhes"),
    recur: "RRULE:FREQ=WEEKLY"
  });
  return "https://calendar.google.com/calendar/render?" + q.toString();
}

export function ficheiroIcs(a, nomePro = "") {
  const [ini, fim] = intervalo(a);
  const esc = (s) => String(s || "").replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const texto = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NeuroMedit//Aulas//PT", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${a.id}@neuromedit.com`,
    `DTSTAMP:${carimbo(new Date())}`,
    `DTSTART:${carimbo(ini)}`,
    `DTEND:${carimbo(fim)}`,
    "RRULE:FREQ=WEEKLY",
    `SUMMARY:${esc(a.titulo + (nomePro ? " · " + nomePro : ""))}`,
    `LOCATION:${esc(ondeTexto(a))}`,
    "DESCRIPTION:Aula de grupo\\, vista no NeuroMedit.",
    "END:VEVENT", "END:VCALENDAR"
  ].join("\r\n");
  return URL.createObjectURL(new Blob([texto], { type: "text/calendar" }));
}

// ---------- ClassCard (página pública)
const SVG = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO = {
  clock: SVG('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  pin: SVG('<path d="M12 20.5s-6.5-5.6-6.5-10.7a6.5 6.5 0 0 1 13 0c0 5.1-6.5 10.7-6.5 10.7z"/><circle cx="12" cy="9.8" r="2.4"/>'),
  external: SVG('<path d="M14 4.5h5.5V10M19.5 4.5L11 13M17 14v4a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V8.5A1.5 1.5 0 0 1 6 7h4"/>'),
  message: SVG('<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 17H10l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z"/>'),
  alert: SVG('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.8v5"/><path d="M12 16.2h.01"/>'),
  check: SVG('<path d="M5.5 12.5l4.2 4.2 8.8-9.4"/>')
};
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const dataCurta = (iso) => new Date(iso + "T12:00:00").toLocaleDateString(locale(), { day: "numeric", month: "long" });

export function cartaoAula(aBruta, { nomePro = "", fotoPro = "", fuso = "", cidade = "" } = {}) {
  const a = normalizar(aBruta);
  const pausa = emPausa(a);
  const card = el("article", "cc" + (pausa ? " cc--pausa" : ""));
  // Vidro: a foto da aula, ou a do professor desfocada. Sem nenhuma, o cartão simples de sempre.
  const fundo = a.foto || fotoSegura(fotoPro);
  let corpo = card;
  if (fundo && !pausa) {
    card.classList.add("cc--foto");
    const f = el("div", "cc-foto" + (a.foto ? "" : " cc-foto--prof"));
    f.style.backgroundImage = `url("${fundo}")`;
    if (a.foto) { f.setAttribute("role", "img"); f.setAttribute("aria-label", TA("fotoDe", { t: a.titulo || TA("aula") })); }
    else f.setAttribute("aria-hidden", "true");
    corpo = el("div", "cc-vidro");
    card.append(f, corpo);
  }

  const quando = el("p", "cc-quando");
  quando.innerHTML = ICO.clock;
  // O dia já está no título do grupo (pintarAulas); o aria-label repete-o para quem ouve só o cartão.
  // Online noutro fuso: primeiro a hora de quem vê; a do professor fica por baixo.
  const outra = ehOnline(a) ? horaDeQuemVe(a, fuso) : null;
  const original = `${a.inicio}${a.fim ? "–" + a.fim : ""}`;
  quando.append(outra ? `${outra.dia ? outra.dia + " · " : ""}${outra.texto} (${TA("suaHora")})` : original);
  quando.setAttribute("aria-label", outra ? `${outra.dia || diaPublico(a.dia)}, ${outra.texto}, ${TA("suaHora")}` : `${diaPublico(a.dia)}, ${a.inicio}${a.fim ? ` ${TA("as")} ` + a.fim : ""}`);
  const confirmar = !pausa && porConfirmar(a);
  if (pausa) quando.append(el("span", "cc-badge cc-badge--neutro", TA("pausa")));
  else if (confirmar) quando.append(el("span", "cc-badge cc-badge--destaque", TA("confirmar")));

  const onde = el("p", "cc-onde");
  onde.innerHTML = ICO.pin;
  onde.append([a.lugar, a.bairro].filter(Boolean).join(" · ") || TA("lugar"));
  if (a.lugar && !pausa && !ehOnline(a)) {
    const mapa = el("a", "cc-mapa", TA("chegar"));
    mapa.href = linkMapa(a);
    onde.append(" ", mapa);
  }

  corpo.append(quando, el("h4", "cc-titulo", a.titulo || TA("aula")), onde);
  if (outra) corpo.append(el("p", "cc-nota", cidade ? TA("horaEm", { hora: original, cidade }) : TA("horaProf", { hora: original })));

  if (pausa) {
    card.append(el("p", "cc-nota", a.volta ? TA("volta", { data: dataCurta(a.volta) }) : TA("semVolta")));
    return card;
  }

  const chips = el("div", "cc-chips");
  [a.formato === "particular" ? TA("particular") : "", a.nivel ? TA(a.nivel) : "", a.idiomas, a.preco].filter(Boolean).forEach((t) => chips.append(el("span", "cc-chip", t)));
  if (chips.children.length) corpo.append(chips);

  const acoes = el("div", "cc-acoes");
  const r = reservaDe(a);
  if (r) {
    // Sempre secundário: o único primário da página é a ação principal do perfil. Mesma aba (NN/g): volta-se com Voltar.
    const b = el("a", "btn btn--secondary button cc-marcar");
    b.href = r.href;
    b.rel = "noopener";
    b.append(r.texto);
    b.insertAdjacentHTML("beforeend", ICO[r.icone]);
    acoes.append(b);
    // Segunda opção, mais discreta: a mesma aula, por mensagem.
    if (r.alternativa) {
      const m = el("a", "cc-msg", TA("ouMsg"));
      m.href = r.alternativa.href; m.rel = "noopener";
      acoes.append(m);
    }
  }
  // Adicionar ao calendário: dois caminhos, sem conta nem servidor.
  const cal = el("details", "cc-cal");
  const sum = el("summary", "", TA("cal"));
  const lista = el("div", "cc-cal-lista");
  const g = el("a", "", "Google Calendar"); g.href = linkGoogle(a, nomePro); g.rel = "noopener";
  const i = el("a", "", TA("ics")); i.download = `${(a.titulo || "aula").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
  i.addEventListener("click", () => { i.href = ficheiroIcs(a, nomePro); });
  i.href = "#";
  lista.append(g, i);
  cal.append(sum, lista);
  acoes.append(cal);
  corpo.append(acoes);
  if (confirmar) corpo.append(el("p", "cc-nota", TA("notaConf")));
  else if (r?.nota) corpo.append(el("p", "cc-nota", r.nota));
  return card;
}

/** A secção inteira: uma coluna, agrupada por dia (segunda a domingo). Só aparece se houver aulas. */
export function pintarAulas(caixa, aulas, opcoes) {
  if (!caixa) return 0;
  caixa.textContent = "";
  const lista = ordenar((aulas || []).map(normalizar).filter((a) => a.titulo && a.inicio));
  let dia = -1;
  lista.forEach((a) => {
    if (a.dia !== dia) { dia = a.dia; caixa.append(el("h3", "aulas-dia", diaPublico(dia))); }
    caixa.append(cartaoAula(a, opcoes));
  });
  return lista.length;
}

// ---------- Editor (painel): o Lucas ou o próprio profissional
/**
 * caixa: onde desenhar. ler(): devolve a lista atual. guardar(lista): grava (Promise).
 * Uma aula de cada vez, como o resto do painel: lista em cima, formulário em baixo.
 */
export function montarEditorAulas(caixa, { ler, guardar }) {
  if (!caixa) return;
  caixa.textContent = "";
  const lista = el("div", "aulas-lista");
  const form = el("div", "aj-grelha aulas-form");
  const estado = el("p", "ag-estado"); estado.setAttribute("aria-live", "polite");
  const campo = (rot, inp, largo) => { const l = el("label", "aj-campo-rot" + (largo ? " aj-largo" : "")); l.append(rot, inp); return l; };
  // Erro junto do campo (NN/g, Krause 2019): ícone alert + frase, nunca só a cor.
  let nErro = 0;
  const erros = new Map();
  const erroDe = (input) => {
    if (!erros.has(input)) {
      const p = el("p", "aj-erro"); p.id = `aulas-erro-${++nErro}`; p.hidden = true;
      input.closest("label").append(p);
      input.setAttribute("aria-describedby", p.id);
      erros.set(input, p);
    }
    return erros.get(input);
  };
  const mostrarErro = (input, msg) => {
    const p = erroDe(input);
    p.innerHTML = msg ? ICO.alert : "";
    if (msg) p.append(msg);
    p.hidden = !msg;
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    return !msg;
  };
  const inp = (tipo, extra = {}) => Object.assign(el("input", "aj-campo"), { type: tipo }, extra);
  const sel = (opcoes) => { const s = el("select", "aj-campo"); opcoes.forEach(([v, t]) => s.append(new Option(t, v))); return s; };

  const f = {
    titulo: inp("text", { maxLength: 60, placeholder: "Vinyasa Flow" }),
    dia: sel(ORDEM_DIAS.map((d) => [String(d), DIAS[d]])),
    inicio: inp("time"),
    fim: inp("time"),
    lugar: inp("text", { maxLength: 60, placeholder: "Nome do estúdio ou do parque" }),
    bairro: inp("text", { maxLength: 40, placeholder: "Arroios" }),
    nivel: sel([["", "—"], ...NIVEIS.map((n) => [n, n])]),
    idiomas: inp("text", { maxLength: 20, placeholder: "PT · EN" }),
    preco: inp("text", { maxLength: 30, placeholder: "12 € a aula" }),
    formato: sel(Object.entries(FORMATOS)),
    tipo: sel(Object.entries(RESERVAS)),
    link: inp("text", { maxLength: 300, placeholder: "https://momence.com/…" }),
    mensagem: inp("text", { maxLength: 300, placeholder: "912 345 678" }),
    pausa: inp("checkbox"),
    volta: inp("date")
  };
  const rotLink = el("span", "", "Link da aplicação onde se marca esta aula");
  const lLink = el("label", "aj-campo-rot aj-largo"); lLink.append(rotLink, f.link);
  const ajudaLink = el("span", "muted", "Momence, Mindbody, Eversports, o site do estúdio… O botão leva direto para lá.");
  lLink.append(ajudaLink);
  const rotMsg = el("span", "", "WhatsApp para marcar por mensagem (opcional)");
  const lMsg = el("label", "aj-campo-rot aj-largo"); lMsg.append(rotMsg, f.mensagem);
  const lTipo = campo("Como se marca", f.tipo);
  // Foto da aula (opcional): fica no perfil como imagem pequena 16:10; no cartão, o texto vai num painel de vidro.
  let fotoAula = "";
  const caixaFoto = el("div", "aj-campo-rot aj-largo aulas-foto");
  const rotFoto = el("span", "", "Foto da aula (opcional)");
  const preFoto = el("img", "aulas-foto-pre"); preFoto.alt = ""; preFoto.hidden = true;
  const ficheiroFoto = Object.assign(el("input"), { type: "file", accept: "image/*", hidden: true });
  const escolherFoto = el("button", "btn btn--secondary", "Escolher foto"); escolherFoto.type = "button";
  const tirarFoto = el("button", "btn btn--secondary", "Tirar foto"); tirarFoto.type = "button";
  const notaFoto = el("span", "muted", "Sem foto da aula, o cartão usa a sua foto de perfil, desfocada.");
  const botoesFoto = el("span", "dep-acoes"); botoesFoto.append(escolherFoto, tirarFoto);
  caixaFoto.append(rotFoto, preFoto, botoesFoto, notaFoto, ficheiroFoto);
  const mostrarFoto = () => { preFoto.hidden = !fotoAula; if (fotoAula) preFoto.src = fotoAula; tirarFoto.hidden = !fotoAula; };
  escolherFoto.addEventListener("click", () => ficheiroFoto.click());
  tirarFoto.addEventListener("click", () => { fotoAula = ""; mostrarFoto(); });
  ficheiroFoto.addEventListener("change", async () => {
    const file = ficheiroFoto.files?.[0]; ficheiroFoto.value = "";
    if (!file) return;
    notaFoto.textContent = "Preparando a foto…";
    try { fotoAula = await encolherFotoAula(file); notaFoto.textContent = "Foto pronta. Fica guardada com a aula."; }
    catch (e) { notaFoto.textContent = "Não consegui usar esta foto. Experimente outra."; }
    mostrarFoto();
  });
  const lPausa = el("label", "aj-check"); lPausa.append(f.pausa, "Em pausa (férias, época baixa)");
  const lVolta = campo("Volta a (opcional)", f.volta);
  // Particular: só mensagem. Grupo: aplicação (com mensagem opcional) ou só mensagem.
  const ajustarTipo = () => {
    const particular = f.formato.value === "particular";
    const soMsg = particular || f.tipo.value === "mensagem";
    lTipo.hidden = particular;
    lLink.hidden = soMsg;
    rotMsg.textContent = soMsg ? "WhatsApp para marcar (número ou link)" : "WhatsApp para marcar por mensagem (opcional)";
  };
  f.formato.addEventListener("change", ajustarTipo);
  const ajustarPausa = () => { lVolta.hidden = !f.pausa.checked; };
  f.tipo.addEventListener("change", ajustarTipo);
  f.pausa.addEventListener("change", ajustarPausa);

  const guardarBtn = el("button", "btn btn--primary", "Guardar aula"); guardarBtn.type = "button";
  const limparBtn = el("button", "btn btn--secondary", "Limpar"); limparBtn.type = "button";
  const botoes = el("div", "dep-acoes aj-largo"); botoes.append(guardarBtn, limparBtn);

  form.append(
    campo("Nome da aula", f.titulo, true), campo("Dia", f.dia), campo("Início", f.inicio), campo("Fim", f.fim),
    campo("Onde (estúdio ou parque)", f.lugar), campo("Bairro (opcional)", f.bairro), campo("Nível (opcional)", f.nivel), campo("Idiomas (opcional)", f.idiomas),
    campo("Preço (opcional)", f.preco), campo("Tipo de aula", f.formato), lTipo, lLink, lMsg, caixaFoto, lPausa, lVolta, botoes
  );

  // Validação: ao sair do campo e ao guardar. Cada regra devolve a frase de erro, ou "".
  const regras = {
    titulo: () => (f.titulo.value.trim() ? "" : "Escreva o nome da aula."),
    inicio: () => (HORA.test(f.inicio.value) ? "" : "Escolha a hora de início."),
    fim: () => (!HORA.test(f.fim.value) ? "Escolha a hora de fim." : f.inicio.value && f.fim.value <= f.inicio.value ? "A aula acaba depois de começar." : ""),
    lugar: () => (f.lugar.value.trim() ? "" : "Escreva onde a aula acontece."),
    link: () => (f.formato.value === "particular" || f.tipo.value === "mensagem" || linkSeguro(f.link.value) ? "" : "O link da aplicação tem de começar por https://."),
    mensagem: () => {
      const precisa = f.formato.value === "particular" || f.tipo.value === "mensagem";
      if (!f.mensagem.value.trim()) return precisa ? "Escreva o número de WhatsApp para marcar." : "";
      return linkMensagem(f.mensagem.value) ? "" : "Escreva um número de WhatsApp ou um link que comece por https://.";
    }
  };
  const validar = (k) => mostrarErro(f[k], regras[k]());
  Object.keys(regras).forEach((k) => f[k].addEventListener("blur", () => { if (f[k].value || erros.get(f[k])?.hidden === false) validar(k); }));

  let editando = "";
  const limpar = () => {
    editando = "";
    Object.entries(f).forEach(([k, e]) => { if (e.type === "checkbox") e.checked = false; else if (e.tagName === "SELECT") e.selectedIndex = 0; else e.value = ""; });
    f.dia.value = "1";
    guardarBtn.textContent = "Guardar aula";
    Object.keys(regras).forEach((k) => mostrarErro(f[k], ""));
    fotoAula = ""; notaFoto.textContent = "Sem foto da aula, o cartão usa a sua foto de perfil, desfocada."; mostrarFoto();
    ajustarTipo(); ajustarPausa();
  };
  const preencher = (a) => {
    editando = a.id;
    ["titulo", "inicio", "fim", "lugar", "bairro", "nivel", "idiomas", "preco", "volta"].forEach((k) => { f[k].value = a[k] || ""; });
    f.dia.value = String(a.dia); f.formato.value = a.formato; f.tipo.value = a.reserva.tipo; f.link.value = a.reserva.link || "";
    f.mensagem.value = a.reserva.mensagem || ""; f.pausa.checked = a.pausa;
    fotoAula = a.foto || ""; mostrarFoto();
    guardarBtn.textContent = "Guardar alterações";
    ajustarTipo(); ajustarPausa();
    f.titulo.focus();
  };

  // Estado visível (NN/g, Harley 2018): "Guardando…" no botão, depois "Salvo" com o ícone check.
  async function gravar(nova) {
    const texto = guardarBtn.textContent;
    guardarBtn.disabled = true; guardarBtn.textContent = "Guardando…";
    estado.textContent = "";
    try {
      await guardar(nova);
      estado.innerHTML = ICO.check; estado.append("Salvo");
      pintar(); return true;
    } catch (e) {
      estado.innerHTML = ICO.alert; estado.append("Não consegui guardar. Verifique a ligação e tente de novo.");
      return false;
    } finally { guardarBtn.disabled = false; guardarBtn.textContent = texto; }
  }

  function pintar() {
    const atuais = ordenar((ler() || []).map(normalizar));
    lista.textContent = "";
    if (!atuais.length) { lista.append(el("p", "muted", "Ainda sem aulas. Quando houver, aparecem na página pública, de segunda a domingo.")); return; }
    atuais.forEach((a) => {
      const item = el("div", "item aulas-item");
      const txt = el("span", "", `${DIAS[a.dia]} ${a.inicio}–${a.fim} · ${a.titulo} · ${a.lugar}`);
      if (emPausa(a)) txt.append(" · em pausa");
      else if (porConfirmar(a)) txt.append(" · por confirmar");
      const acoes = el("span", "dep-acoes");
      const ed = el("button", "btn btn--secondary", "Editar"); ed.type = "button"; ed.onclick = () => preencher(a);
      const ok = el("button", "btn btn--secondary", "Horário confirmado"); ok.type = "button";
      ok.hidden = !porConfirmar(a);
      ok.onclick = () => gravar(atuais.map((x) => (x.id === a.id ? { ...x, revisto: hojeISO() } : x)));
      const rm = el("button", "btn btn--secondary", "Remover"); rm.type = "button";
      rm.onclick = () => { if (confirm(`Remover a aula "${a.titulo}"?`)) gravar(atuais.filter((x) => x.id !== a.id)); };
      acoes.append(ed, ok, rm);
      item.append(txt, acoes);
      lista.append(item);
    });
  }

  guardarBtn.addEventListener("click", async () => {
    const base = editando ? (ler() || []).find((x) => x.id === editando) || {} : {};
    const a = normalizar({
      ...base, id: editando || undefined,
      titulo: f.titulo.value.trim(), dia: +f.dia.value, inicio: f.inicio.value, fim: f.fim.value,
      lugar: f.lugar.value.trim(), bairro: f.bairro.value.trim(), nivel: f.nivel.value, idiomas: f.idiomas.value.trim(), preco: f.preco.value.trim(),
      formato: f.formato.value, reserva: { tipo: f.tipo.value, link: f.link.value.trim(), mensagem: f.mensagem.value.trim() }, foto: fotoAula, pausa: f.pausa.checked, volta: f.volta.value, revisto: hojeISO()
    });
    const invalidos = Object.keys(regras).filter((k) => !validar(k));
    if (invalidos.length) { estado.textContent = ""; f[invalidos[0]].focus(); return; }
    const atuais = (ler() || []).map(normalizar);
    const nova = editando ? atuais.map((x) => (x.id === editando ? a : x)) : [...atuais, a];
    if (await gravar(nova)) limpar();
  });
  limparBtn.addEventListener("click", limpar);

  caixa.append(lista, form, estado);
  limpar();
  pintar();
  return { pintar };
}
