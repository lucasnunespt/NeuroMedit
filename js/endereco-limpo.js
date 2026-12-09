/* Endereço limpo (dez 2026): o mesmo que theme-sync.js faz nas outras páginas, para as páginas
   que não o carregam (luz, poema). No site publicado a barra mostra neuromedit.com/luz em vez de
   neuromedit.com/luz.html; o servidor já serve /luz a partir de luz.html. Nos ficheiros locais
   (Live Server) nada muda, e index.html fica como está. */
(() => {
  try {
    const h = location.hostname, p = location.pathname;
    if (/(^|\.)neuromedit\.com$|\.netlify\.app$|\.github\.io$/i.test(h) && /\.html$/i.test(p) && !/(^|\/)index\.html$/i.test(p)) {
      history.replaceState(history.state, "", p.replace(/\.html$/i, "") + location.search + location.hash);
    }
  } catch (e) {}
})();
