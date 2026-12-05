/*
 * breath-sync.js — põe a respiração da Home no mesmo compasso.
 *
 * As palavras Inspire / Expire (home.css) e a aura da marca atrás delas
 * (hero-redesign.css) têm o ciclo-mestre de 11 s: 0–4,5 s inspira (a aura cresce),
 * 4,5–11 s expira (a aura encolhe). Cada animação começa quando o seu elemento é
 * pintado, e isso pode diferir uns milissegundos. Aqui as três passam a ter o
 * mesmo instante de arranque, o Expire começa a 41 % do ciclo.
 */
(() => {
  const NAMES = new Set(["home-breathe-in", "home-breathe-out", "heroAuraBreathe"]);

  function sync() {
    if (typeof document.getAnimations !== "function") return;
    const animations = document.getAnimations().filter((animation) => NAMES.has(animation.animationName));
    if (animations.length < 2) return;
    const start = document.timeline.currentTime;
    animations.forEach((animation) => { animation.startTime = start; });
  }

  if (document.readyState === "complete") {
    sync();
  } else {
    window.addEventListener("load", sync, { once: true });
  }

  // Ao voltar ao separador, recompõe o compasso
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) sync();
  });
})();
