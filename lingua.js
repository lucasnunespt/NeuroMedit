/**
 * lingua.js — a língua da página para os módulos que ainda não usam translations.js (dez 2026).
 * Segue a escolha do cabeçalho (neuromedit-language); sem escolha, a do navegador; por omissão, inglês.
 * As páginas dos alunos têm PT e EN; as outras línguas mostram o inglês até serem traduzidas.
 */
const SUPORTADAS = ["pt", "en", "es", "it", "ru", "fr"];
const base = (l) => String(l || "").toLowerCase().split("-")[0];
export function lingua() {
  try {
    const s = base(localStorage.getItem("neuromedit-language") || localStorage.getItem("preferredLanguage"));
    if (SUPORTADAS.includes(s)) return s;
  } catch (e) { /* sem armazenamento */ }
  const nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]).map(base);
  return nav.find((l) => SUPORTADAS.includes(l)) || "en";
}
/** O locale para datas e números. */
export const locale = () => ({ pt: "pt-PT", en: "en-GB", es: "es-ES", it: "it-IT", ru: "ru-RU", fr: "fr-FR" })[lingua()] || "en-GB";
/** Escolhe o texto da língua atual: dic = { pt: {...}, en: {...} }. Sem a língua, inglês; sem inglês, português. */
export function tradutor(dic) {
  return (k, v) => {
    const l = lingua();
    let s = dic[l]?.[k] ?? dic.en?.[k] ?? dic.pt?.[k] ?? k;
    return v ? s.replace(/\{(\w+)\}/g, (_, n) => (v[n] ?? "")) : s;
  };
}
/** Nome do dia da semana (0 = domingo) na língua atual. */
export function nomeDia(i, formato = "long") {
  const d = new Date(2024, 0, 7 + i); // 7 jan 2024 foi domingo
  const s = d.toLocaleDateString(locale(), { weekday: formato });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
/** Recarrega a página quando a língua muda no cabeçalho (as páginas pintadas por JS voltam a pintar-se). */
export function recarregarAoMudar() {
  const atual = lingua();
  window.addEventListener("neuromedit:languagechange", (e) => { if (base(e.detail?.language) !== atual) location.reload(); });
}
