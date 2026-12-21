/* ==========================================================
   sem-carregar.js — quando a Comunidade não abre neste navegador (dez 2026).
   Computadores de empresa e algumas redes bloqueiam partes do site (o Firebase, os
   módulos de JavaScript). A página ficava em branco ou em "Um momento…" para sempre.
   Agora, se a Comunidade não ficar pronta em 12 segundos (ou se o navegador não
   suporta módulos), aparece um cartão com um QR code desta mesma página, para
   continuar no telemóvel. Se a Comunidade acabar por abrir, desenha por cima e o
   cartão desaparece sozinho.

   Script clássico e sem dependências, de propósito: tem de funcionar quando o resto falha.
   O QR é desenhado por js/qrcode.js (qrcode-generator, Kazuhiko Arase, licença MIT),
   carregado só quando é preciso. Textos: translations-*.js (com_semcarregar_*),
   com o português do Brasil aqui como reserva, porque as traduções também podem falhar.
   ========================================================== */
(function () {
  var ESPERA_MS = 12000;
  var PT = {
    com_semcarregar_t: "A Comunidade não abriu neste navegador",
    com_semcarregar_d: "Pode ser a rede ou um computador de empresa que bloqueia partes do site. Leia o código com a câmara do telemóvel e continue lá.",
    com_semcarregar_ou: "Ou abra este endereço:",
    com_semcarregar_tentar: "Tentar outra vez",
    com_semcarregar_qr: "QR code para abrir esta página no telemóvel"
  };

  function lingua() {
    try { return localStorage.getItem("neuromedit-language") || localStorage.getItem("preferredLanguage") || (document.documentElement.lang || "pt").slice(0, 2); }
    catch (e) { return "pt"; }
  }
  function t(k) {
    try {
      if (typeof window.getTranslation === "function") {
        var v = window.getTranslation(lingua(), k);
        if (v && v !== "[" + k + "]") return v;
      }
    } catch (e) { /* segue para a reserva */ }
    return PT[k];
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function pronto() { return document.documentElement.getAttribute("data-com-pronto") === "1"; }

  /** Desenha o QR em SVG, com as cores do design system (button-text sobre luz-glow-core em todos os temas). */
  function qrSvg(texto) {
    var q = window.qrcode(0, "M");
    q.addData(texto);
    q.make();
    var n = q.getModuleCount(), m = 4, total = n + m * 2, d = "";
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (q.isDark(y, x)) d += "M" + (x + m) + " " + (y + m) + "h1v1h-1z";
    return '<svg class="com-semcarregar-qr" viewBox="0 0 ' + total + " " + total + '" role="img" aria-label="' + esc(t("com_semcarregar_qr")) + '" shape-rendering="crispEdges">'
      + '<rect width="' + total + '" height="' + total + '" fill="var(--luz-glow-core)"/><path d="' + d + '" fill="var(--button-text)"/></svg>';
  }

  function carregarQr(feito) {
    if (window.qrcode) return feito();
    var s = document.createElement("script");
    s.src = "js/qrcode.js";
    s.onload = feito;
    s.onerror = feito; // sem o QR, fica o endereço escrito
    document.head.appendChild(s);
  }

  /** Mostra o cartão. Sem alvo, ocupa a área da Comunidade (#com-app); com alvo, junta o QR a esse elemento. */
  function mostrar(alvo) {
    var url = location.href;
    carregarQr(function () {
      if (!alvo && pronto()) return; // abriu entretanto
      var qr = "";
      try { if (window.qrcode) qr = qrSvg(url); } catch (e) { qr = ""; }
      var bloco = '<div class="com-semcarregar-bloco">' + qr
        + '<p class="com-suave com-peq">' + esc(t("com_semcarregar_ou")) + '<br><a href="' + esc(url) + '">' + esc(url.replace(/^https?:\/\//, "")) + "</a></p></div>";
      if (alvo) { if (!alvo.querySelector(".com-semcarregar-bloco")) alvo.insertAdjacentHTML("beforeend", bloco); return; }
      var app = document.getElementById("com-app");
      if (!app) return;
      app.innerHTML = '<section class="com-cartao com-semcarregar" role="alert"><h1 class="com-h1">' + esc(t("com_semcarregar_t")) + "</h1>"
        + '<p class="com-lead">' + esc(t("com_semcarregar_d")) + "</p>" + bloco
        + '<button type="button" class="com-opt" onclick="location.reload()">' + esc(t("com_semcarregar_tentar")) + "</button></section>";
    });
  }

  window.nmSemCarregar = { mostrar: mostrar };

  var semModulos = !("noModule" in document.createElement("script"));
  if (semModulos) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { mostrar(); });
    else mostrar();
    return;
  }
  setTimeout(function () { if (!pronto()) mostrar(); }, ESPERA_MS);
})();
