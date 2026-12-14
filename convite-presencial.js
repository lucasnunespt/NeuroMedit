/**
 * convite-presencial.js — no fim de uma meditação, para quem entrou com conta,
 * um cartão: "Se quiser, podemos meditar juntos, ao vivo." Aparece também a quem não tem conta (dez 2026).
 *
 * Regras (do mockup de 7 nov 2026, revistas a 14 dez 2026): nunca interrompe,
 * não aparece se o Lucas pausou os pedidos, e "Agora não" esconde por 14 dias.
 * No ecrã de feedback, só aparece depois de a pessoa responder.
 */
import { auth, db, onAuthStateChanged, doc, getDoc } from "./firebase-init.js";

const CHAVE = "nm-convite-presencial-ate";
const DIAS_ESCONDIDO = 14;

function escondidoAgora() {
  try { return Number(localStorage.getItem(CHAVE) || 0) > Date.now(); } catch (e) { return false; }
}

async function recebePedidos() {
  try {
    const s = await getDoc(doc(db, "settings", "sessao"));
    return !s.exists() || s.data().receberPedidos !== false;
  } catch (e) {
    return false;
  }
}

const tr = (k, reserva) => {
  if (typeof getTranslation !== "function" || typeof getPreferredLanguage !== "function") return reserva;
  const v = getTranslation(getPreferredLanguage(), k);
  return v && v !== k && v !== `[${k}]` ? v : reserva;
};

function criarCartao(lugar) {
  // Usa as mesmas peças do cartão de fim de sessão (complete.css): mesmo cartão, mesmo rótulo, mesmos botões.
  const caixa = document.createElement("div");
  caixa.className = "complete-card card-static convite-presencial";
  caixa.innerHTML = `
    <p class="complete-label" data-i18n="set_inperson">${tr("set_inperson", "Meditação presencial")}</p>
    <h2 data-i18n="inperson_title">${tr("inperson_title", "Se quiser, podemos meditar juntos, ao vivo.")}</h2>
    <p class="complete-meta" data-i18n="inperson_text">${tr("inperson_text", "Uma sessão individual de 30 minutos comigo, aqui em Lisboa. 3 sessões por 75 € por mês.")}</p>
    <div class="complete-actions">
      <a href="reservar.html" class="button primary-button" data-i18n="inperson_cta">${tr("inperson_cta", "Ver dias e horários")}</a>
      <button type="button" class="feedback-ghost-link" data-agora-nao data-i18n="inperson_later">${tr("inperson_later", "Agora não")}</button>
    </div>`;
  caixa.querySelector("[data-agora-nao]").addEventListener("click", () => {
    try { localStorage.setItem(CHAVE, String(Date.now() + DIAS_ESCONDIDO * 86400000)); } catch (e) {}
    caixa.remove();
  });
  lugar.after(caixa);
  // Um só botão principal por ecrã (design system): com o convite visível, "Continuar" passa a secundário.
  document.querySelector("[data-feedback-actions] .primary-button")?.classList.replace("primary-button", "secondary-button");
}

function quandoVisivel(el, fn) {
  if (!el.hidden) return fn();
  const obs = new MutationObserver(() => { if (!el.hidden) { obs.disconnect(); fn(); } });
  obs.observe(el, { attributes: true, attributeFilter: ["hidden"] });
}

const lugar = document.querySelector("[data-convite-presencial]");
if (lugar && !escondidoAgora()) {
  const sel = lugar.dataset.convitePresencial;
  const espera = sel ? document.querySelector(sel) : null;
  let feito = false;
  // Também para quem chega sem conta (por exemplo, de um anúncio): é a ação principal do fim da meditação.
  onAuthStateChanged(auth, async () => {
    if (feito || !(await recebePedidos())) return;
    feito = true;
    if (espera) quandoVisivel(espera, () => criarCartao(lugar));
    else criarCartao(lugar);
  });
}
