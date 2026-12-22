/* Filosofia: o Ser de Luz no topo, a respirar no ciclo de 11 s (duration-breath).
   Só desenha enquanto está à vista; com movimento reduzido, fica parado. */
(() => {
  const canvas = document.querySelector("[data-philo-ser]");
  const Luz = window.NeuroMeditLuzFigure;
  if (!canvas || !Luz) return;
  const ctx = canvas.getContext("2d");
  const figure = Luz.create({ points: 700 });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let visible = false;

  function draw(now) {
    const parado = reduced.matches;
    const t = parado ? 0 : now / 1000;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    figure.draw(ctx, canvas.width / 2, canvas.height * 0.52, canvas.width * 0.62, t, { breath: parado ? 0.5 : Luz.breath(t), still: parado });
    frame = !parado && visible ? requestAnimationFrame(draw) : 0;
  }
  const ligar = () => { if (!frame) frame = requestAnimationFrame(draw); };

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) ligar(); }).observe(canvas);
  }
  reduced.addEventListener?.("change", ligar);
  ligar();
})();
