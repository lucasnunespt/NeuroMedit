/* ==========================================================
   comunidade-partilhar.js — a folha de partilha de um post (dez 2026).
   Inspirada no Instagram: em cima, enviar a alguém dentro do NeuroMedit (só as
   pessoas com quem já conversa, para não expor a lista de membros); em baixo, uma
   grelha de apps (WhatsApp, Telegram, Facebook, LinkedIn, X, e-mail), copiar o link
   e "Mais opções" (a folha do próprio telemóvel, onde estão o Instagram e o resto).
   Os ícones são genéricos, de linha, com o nome da app por baixo: nada de logótipos.
   ========================================================== */
const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
const ICONES = {
  balao: I('<path d="M5 18.5l1.2-3.4A7.5 7.5 0 1 1 9 18.2z"/>'),
  aviao: I('<path d="M20 4L3.5 11l6 2.2L12 20l3-6.2z"/><path d="M9.5 13.2L20 4"/>'),
  pessoas: I('<circle cx="9" cy="9" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M15.5 6.5a3 3 0 0 1 0 5.5"/><path d="M17 14.5A5.5 5.5 0 0 1 20.5 19"/>'),
  pasta: I('<rect x="3.5" y="7" width="17" height="12" rx="2.5"/><path d="M9 7V5.5h6V7"/><path d="M3.5 12h17"/>'),
  cardinal: I('<path d="M9 4L7 20"/><path d="M17 4l-2 16"/><path d="M4.5 9h16"/><path d="M3.5 15h16"/>'),
  carta: I('<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M4 7l8 6 8-6"/>'),
  elo: I('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  mais: I('<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>'),
  fechar: I('<path d="M6 6l12 12"/><path d="M18 6L6 18"/>')
};
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

let dlg = null;

export function abrirFolhaPartilha({ url, texto, t, aviso, contactos, enviarA }) {
  const msg = `${t("part_msg")}${texto ? `\n\n“${texto}”` : ""}\n${url}`;
  const e = encodeURIComponent;
  const apps = [
    ["WhatsApp", "balao", `https://wa.me/?text=${e(msg)}`],
    ["Telegram", "aviao", `https://t.me/share/url?url=${e(url)}&text=${e(t("part_msg") + (texto ? ` “${texto}”` : ""))}`],
    ["Facebook", "pessoas", `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`],
    ["LinkedIn", "pasta", `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}`],
    ["X", "cardinal", `https://x.com/intent/post?text=${e(t("part_msg"))}&url=${e(url)}`],
    [t("part_email"), "carta", `mailto:?subject=${e(t("part_assunto"))}&body=${e(msg)}`]
  ];
  if (!dlg) { dlg = document.createElement("dialog"); dlg.className = "com-dialogo com-folha-partilha"; document.body.appendChild(dlg); }
  dlg.innerHTML = `<div class="com-dlg">
    <div class="com-linha"><h2>${t("compartilhar")}</h2><span class="com-esp"></span><button type="button" class="com-fp-fechar" data-f="fechar" aria-label="${t("fechar")}">${ICONES.fechar}</button></div>
    <section aria-labelledby="fp-dentro"><h3 id="fp-dentro" class="com-fp-h">${t("part_dentro")}</h3><div class="com-fp-pessoas" data-fp-pessoas><p class="com-suave com-peq">${t("um_momento")}</p></div></section>
    <section aria-labelledby="fp-fora"><h3 id="fp-fora" class="com-fp-h">${t("part_fora")}</h3>
      <div class="com-fp-grelha">
        ${apps.map(([nome, ic, href]) => `<a class="com-fp-app" href="${esc(href)}" target="_blank" rel="noopener"><span class="com-fp-ic">${ICONES[ic]}</span><span>${esc(nome)}</span></a>`).join("")}
        <button type="button" class="com-fp-app" data-f="copiar"><span class="com-fp-ic">${ICONES.elo}</span><span>${t("copiar_link")}</span></button>
        ${navigator.share ? `<button type="button" class="com-fp-app" data-f="nativo"><span class="com-fp-ic">${ICONES.mais}</span><span>${t("part_mais")}</span></button>` : ""}
      </div>
      ${navigator.share ? `<p class="com-suave com-peq">${t("part_instagram")}</p>` : ""}
    </section></div>`;
  dlg.onclick = async (ev) => {
    if (ev.target === dlg) return dlg.close();
    const b = ev.target.closest("[data-f]"); if (!b) return;
    if (b.dataset.f === "fechar") return dlg.close();
    if (b.dataset.f === "copiar") { try { await navigator.clipboard.writeText(url); aviso(t("link_copiado")); } catch { prompt(t("copiar_link"), url); } return; }
    if (b.dataset.f === "nativo") { try { await navigator.share({ title: t("part_assunto"), text: t("part_msg"), url }); } catch { /* fechou a folha */ } return; }
    if (b.dataset.f === "enviar") {
      b.disabled = true;
      try { await enviarA(b.dataset.uid, msg); b.textContent = t("part_enviado"); b.classList.add("is-on"); }
      catch { b.disabled = false; aviso(t("msg_nao_pode")); }
    }
  };
  dlg.showModal();
  contactos().then((gente) => {
    const caixa = dlg.querySelector("[data-fp-pessoas]"); if (!caixa) return;
    caixa.innerHTML = gente.length
      ? gente.map((p) => `<div class="com-fp-pessoa"><span class="com-ini${p.foto ? " com-ini--foto" : ""}" aria-hidden="true">${p.foto ? `<img src="${esc(p.foto)}" alt="" referrerpolicy="no-referrer">` : esc((p.nome || "?").trim()[0] || "?")}</span><span class="com-fp-nome">${esc((p.nome || "").split(" ")[0])}</span><button type="button" class="com-opt com-fp-enviar" data-f="enviar" data-uid="${esc(p.id)}" aria-label="${esc(t("part_enviar_a").replace("{n}", p.nome || ""))}">${t("enviar")}</button></div>`).join("")
      : `<p class="com-suave com-peq">${t("part_sem_contactos")}</p>`;
  }).catch(() => { const c = dlg.querySelector("[data-fp-pessoas]"); if (c) c.innerHTML = `<p class="com-suave com-peq">${t("part_sem_contactos")}</p>`; });
}
