/* ==========================================================
   NEUROMEDIT — NAVEGAÇÃO INFERIOR (THUMB ZONE)
   Injeta a barra de 3 destinos (Início · Biblioteca · Menu),
   a folha "Menu" (Configurações + páginas de vitrine) e a
   busca ancorada embaixo na Biblioteca. Mesmo padrão de injeção
   de header-nav.js / settings-panel.js. Ícones reusados do
   header — comportamento deliberadamente previsível.
   ========================================================== */
(() => {
  if (!document.querySelector("[data-header]")) return;
  if (document.querySelector(".bottom-header")) return;

  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" focusable="false" aria-hidden="true"><path d="M3.5 10.5L12 3.75L20.5 10.5V19.5H14.75V14.25H9.25V19.5H3.5V10.5Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    library: '<svg viewBox="0 0 24 24" fill="none" focusable="false" aria-hidden="true"><path d="M12 6.5C10.3 5.4 8.3 4.85 6.25 4.9C5.03 4.93 3.83 5.18 2.7 5.65V18.35C3.83 17.88 5.03 17.63 6.25 17.6C8.3 17.55 10.3 18.1 12 19.2C13.7 18.1 15.7 17.55 17.75 17.6C18.97 17.63 20.17 17.88 21.3 18.35V5.65C20.17 5.18 18.97 4.93 17.75 4.9C15.7 4.85 13.7 5.4 12 6.5Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path><path d="M12 6.5V19.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    profile: '<svg viewBox="0 0 24 24" fill="none" focusable="false" aria-hidden="true"><circle cx="12" cy="8.6" r="3.6" stroke="currentColor" stroke-width="1.8"></circle><path d="M5.4 19.6C6 16.4 8.6 14.6 12 14.6C15.4 14.6 18 16.4 18.6 19.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" focusable="false" aria-hidden="true"><path d="M4.5 7.5H19.5M4.5 12H19.5M4.5 16.5H19.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>',
    about: '<svg viewBox="0 0 24 24" fill="none" focusable="false" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"></circle><path d="M15.4 8.6L13.4 13.4L8.6 15.4L10.6 10.6Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    science: '<svg viewBox="0 0 24 24" fill="none" focusable="false" aria-hidden="true"><path d="M9.25 3.75H14.75M10.25 3.75V9.5L5.35 17.9C4.75 18.95 5.5 20.25 6.7 20.25H17.3C18.5 20.25 19.25 18.95 18.65 17.9L13.75 9.5V3.75M7.6 14.75H16.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    why: '<svg viewBox="0 0 24 24" fill="none" focusable="false" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"></circle><path d="M9.7 9.7C9.7 8.43 10.73 7.4 12 7.4C13.27 7.4 14.3 8.43 14.3 9.7C14.3 10.53 13.86 11.13 13.09 11.57C12.38 11.98 12 12.41 12 13.15V13.45" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path><circle cx="12" cy="16.5" r="0.8" fill="currentColor"></circle></svg>',
    contributors: '<svg viewBox="0 0 24 24" fill="none" focusable="false" aria-hidden="true"><path d="M8.2 11.2C10.02 11.2 11.5 9.72 11.5 7.9C11.5 6.08 10.02 4.6 8.2 4.6C6.38 4.6 4.9 6.08 4.9 7.9C4.9 9.72 6.38 11.2 8.2 11.2Z" stroke="currentColor" stroke-width="1.8"></path><path d="M3.6 19.4C4.08 16.72 5.88 15.2 8.2 15.2C10.52 15.2 12.32 16.72 12.8 19.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path><path d="M15.8 10.7C17.3 10.7 18.5 9.5 18.5 8C18.5 6.5 17.3 5.3 15.8 5.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path><path d="M14.8 15.4C17.35 15.58 19.05 17 19.5 19.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" focusable="false" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></rect><path d="M4 10.5H20M8.25 3.75V7.25M15.75 3.75V7.25" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" focusable="false" aria-hidden="true"><path d="M14.5 5.5L8 12L14.5 18.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" focusable="false" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.8"></circle><path d="M15.8 15.8L20 20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg>'
  };

  /* Endereços limpos (dez 2026): no site publicado o endereço é /home e não /home.html.
     Tudo aqui compara com o nome do ficheiro, por isso devolvemos o ".html" a quem não o tem. */
  const pageName = (path, vazio) => {
    const p = (path.split("/").pop() || vazio).toLowerCase();
    return p.includes(".") ? p : p + ".html";
  };
  const page = pageName(window.location.pathname, "home.html");
  const LIBRARY_PAGES = [
    "library.html", "calm.html", "focus.html", "sleep.html", "states.html",
    "healing-return-to-yourself.html", "healing-remember-your-value.html",
    "complete.html", "body.html", "dream.html",
    "voltar.html", "observador.html", "a-voz-de-dentro.html",
    "radio.html", "eu-te-escuto.html"
  ];
  const activeTab = (page === "" || page === "home.html") ? "home"
    : LIBRARY_PAGES.includes(page) ? "library"
    : null;

  function navItem({ href, tab, i18nKey, fallback, icon }) {
    const current = activeTab === tab ? ' aria-current="page"' : "";
    return `
      <a href="${href}" class="bottom-nav-item${activeTab === tab ? " active" : ""}" data-nav-key="${tab}"${current}>
        <span class="bottom-nav-icon">${icon}</span>
        <span class="bottom-nav-label" data-i18n="${i18nKey}">${fallback}</span>
      </a>`;
  }

  /* --- Barra inferior: shell do header, 3 destinos rotulados --- */
  const bar = document.createElement("div");
  bar.className = "bottom-header";
  bar.innerHTML = `
    <div class="bottom-header-shell">
      <nav class="bottom-nav" aria-label="Main navigation" data-i18n="global_nav_aria" data-i18n-attr="aria-label">
        ${navItem({ href: "home.html", tab: "home", i18nKey: "global_nav_home", fallback: "Home", icon: ICONS.home })}
        ${navItem({ href: "library.html", tab: "library", i18nKey: "global_nav_library", fallback: "Library", icon: ICONS.library })}
        <button type="button" class="bottom-nav-item" data-profile-toggle aria-haspopup="dialog" aria-expanded="false" aria-controls="bottom-profile-sheet">
          <span class="bottom-nav-icon">${ICONS.menu}</span>
          <span class="bottom-nav-label" data-i18n="nav_menu">Menu</span>
        </button>
      </nav>
    </div>`;
  document.body.appendChild(bar);

  /* --- Voltar: em todas as páginas menos o Início ---
     Volta para a página anterior do site. Sem página anterior (link
     externo, página aberta direto) ou vindo da entrada, vai para a
     página "de cima": sessão → Biblioteca; resto → Início.
     No feedback vai sempre à Biblioteca, para não reabrir a sessão. */
  if (activeTab !== "home") {
    const parentPage = page === "about-lucas.html"
      ? "contributors.html"
      : (LIBRARY_PAGES.includes(page) && page !== "library.html") || page === "feedback.html"
      ? "library.html"
      : "home.html";

    const back = document.createElement("button");
    back.type = "button";
    back.className = "bottom-back";
    back.setAttribute("aria-label", "Back");
    back.dataset.i18n = "nav_back";
    back.dataset.i18nAttr = "aria-label,title";
    back.innerHTML = ICONS.back;
    bar.insertBefore(back, bar.firstChild);
    document.body.classList.add("has-back-btn");

    back.addEventListener("click", () => {
      let usableHistory = false;
      try {
        const ref = document.referrer ? new URL(document.referrer) : null;
        const refPage = ref ? pageName(ref.pathname, "index.html") : "";
        usableHistory = Boolean(ref) &&
          ref.origin === window.location.origin &&
          ref.pathname !== window.location.pathname &&
          refPage !== "index.html" &&
          window.history.length > 1;
      } catch (e) {
        usableHistory = false;
      }

      if (usableHistory && page !== "feedback.html") {
        window.history.back();
      } else {
        window.location.href = parentPage;
      }
    });
  }

  /* --- Folha "Menu": Configurações + páginas de vitrine --- */
  const overlay = document.createElement("div");
  overlay.className = "bottom-sheet-overlay";

  const sheet = document.createElement("section");
  sheet.className = "bottom-sheet";
  sheet.id = "bottom-profile-sheet";
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-modal", "true");
  sheet.setAttribute("aria-label", "Menu");
  sheet.dataset.i18n = "nav_menu";
  sheet.dataset.i18nAttr = "aria-label";
  sheet.innerHTML = `
    <p class="bottom-sheet-title" data-i18n="nav_menu">Menu</p>
    <ul class="bottom-sheet-list">
      <li>
        <button type="button" class="bottom-sheet-link" data-sheet-settings>
          <span class="bottom-nav-icon">${ICONS.settings}</span>
          <span data-i18n="mobile_menu_settings">Settings</span>
        </button>
      </li>
      <li class="bottom-sheet-lang">
        <p class="bottom-sheet-lang-label" data-i18n="nav_language">Language</p>
        <div class="bottom-sheet-lang-options" role="group" aria-label="Language" data-i18n="nav_language" data-i18n-attr="aria-label">
          ${["pt", "en", "es", "it", "ru"].map((code) => `<button type="button" data-sheet-lang="${code}" lang="${code}">${code.toUpperCase()}</button>`).join("")}
        </div>
      </li>
      <li class="bottom-sheet-divider" role="separator" aria-hidden="true"></li>
      <li>
        <a href="comunidade.html" class="bottom-sheet-link">
          <span class="bottom-nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true"><circle cx="9" cy="8.5" r="3"></circle><path d="M3.5 19c0-3.1 2.4-5.2 5.5-5.2s5.5 2.1 5.5 5.2"></path><path d="M15.2 5.8a2.8 2.8 0 0 1 0 5.4"></path><path d="M17 14.2c2.2.4 3.5 2.2 3.5 4.8"></path></svg></span>
          <span data-i18n="header_community">Comunidade</span>
        </a>
      </li>
      <li>
        <a href="reservar.html" class="bottom-sheet-link">
          <span class="bottom-nav-icon">${ICONS.calendar}</span>
          <span data-i18n="nav_presencial">In-person meditation</span>
        </a>
      </li>
      <li>
        <a href="about.html" class="bottom-sheet-link">
          <span class="bottom-nav-icon">${ICONS.about}</span>
          <span data-i18n="global_nav_about">About</span>
        </a>
      </li>
      <li>
        <a href="evidencia.html" class="bottom-sheet-link">
          <span class="bottom-nav-icon">${ICONS.science}</span>
          <span data-i18n="ev_003">Ciência</span>
        </a>
      </li>
      <li>
        <a href="contributors.html" class="bottom-sheet-link">
          <span class="bottom-nav-icon">${ICONS.contributors}</span>
          <span data-i18n="nav.contributors">Creators</span>
        </a>
      </li>
    </ul>`;

  document.body.appendChild(overlay);
  document.body.appendChild(sheet);

  const profileToggle = bar.querySelector("[data-profile-toggle]");
  let sheetOpen = false;

  function setSheet(open) {
    sheetOpen = open;
    sheet.classList.toggle("open", open);
    overlay.classList.toggle("open", open);
    profileToggle.setAttribute("aria-expanded", String(open));
    profileToggle.classList.toggle("active", open);
    if (open) {
      const first = sheet.querySelector("button, a, [tabindex]");
      if (first) first.focus({ preventScroll: true });
    } else if (document.activeElement && sheet.contains(document.activeElement)) {
      profileToggle.focus({ preventScroll: true });
    }
  }

  profileToggle.addEventListener("click", () => setSheet(!sheetOpen));
  overlay.addEventListener("click", () => setSheet(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sheetOpen) setSheet(false);
  });

  sheet.querySelector("[data-sheet-settings]").addEventListener("click", () => {
    setSheet(false);
    // Reusa o painel de configurações existente (conta, som, tema).
    // O FAB está oculto no mobile, mas .click() ainda dispara o handler.
    const fab = document.getElementById("settings-fab");
    if (fab) {
      fab.click();
    } else if (window.NeuroMeditSettings && typeof window.NeuroMeditSettings.open === "function") {
      window.NeuroMeditSettings.open();
    }
  });

  /* --- Idioma dentro do Menu (visível só no relógio, onde o
     seletor do topo não cabe no círculo — ver watch.css) --- */
  const langButtons = Array.from(sheet.querySelectorAll("[data-sheet-lang]"));
  function markLanguage() {
    const current = document.documentElement.lang || "en";
    langButtons.forEach((button) => {
      const active = button.dataset.sheetLang === current;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }
  langButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (typeof window.setLanguage === "function") {
        window.setLanguage(button.dataset.sheetLang);
      }
      markLanguage();
    });
  });
  window.addEventListener("neuromedit:languagechange", markLanguage);
  markLanguage();

  /* --- Biblioteca: busca com índice de todo o conteúdo ---
     Além de filtrar os cards, a busca entende sinônimos
     ("sono", "dormir", "psicologia", "ansiedade"...) e mostra
     um painel de resultados indicando para onde ir — sessões
     e também as páginas do site. --- */
  const libraryPage = document.querySelector(".library-page");
  if (libraryPage) {
    document.body.classList.add("has-search-dock");

    const normalize = (value) => value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    /* Sinônimos por destino (pt · en · es · it · ru) */
    const SYNONYMS = {
      "sleep.html": "sono dormir adormecer insonia descanso descansar noite noturno relaxar cansaco desacelerar a noite sleep insomnia rest night tired bedtime wind down dormire sonno riposo notte sueno dormirse descanso noche insomnio сон спать бессонница отдых ночь",
      "calm.html": "calma calmo ansiedade ansioso estresse stress respiracao respirar acalmar tranquilidade paz nervoso panico sobrecarregado respiracao calma calm anxiety anxious breath breathing relax peace overwhelmed ansia respiro calma ansiedad respirar paz agobiado спокойствие дыхание тревога стресс",
      "focus.html": "foco profundo concentracao atencao estudo estudar trabalho produtividade clareza mente deep focus concentration attention study work clarity productivity concentrazione attenzione lavoro concentracion atencion trabajo фокус внимание учеба работа",
      "voltar.html": "voltar retornar foco distracao distraido disperso dispersao atencao concentracao mente inquieta pensamentos estudo come back return focus distraction distracted wandering mind attention thoughts volver distraccion disperso atencion tornare distrazione distratto attenzione вернуться отвлечение рассеянность внимание мысли",
      "radio.html": "radio quem esta falando nomear pensamentos rotular mente tagarela voz interior pensamento intrusivo ruminacao arquiteto da frequencia who is speaking naming thoughts inner voice rumination quien esta hablando nombrar pensamientos chi sta parlando pensieri кто говорит мысли внутренний голос",
      "eu-te-escuto.html": "eu te escuto mas nao te compro desfusao pensamento negativo autocritica nao vou conseguir distancia acreditar radio i hear you but i dont buy it defusion negative thoughts self criticism te escucho pero no te compro ti ascolto ma non ti compro я тебя слышу негативные мысли",
      "observador.html": "observar observador consciencia presenca presente mindfulness atencao plena mente corpo pensamentos sensacoes aqui agora awareness observer presence present mind body thoughts sensations here now presencia observar cuerpo consapevolezza presenza osservare corpo mente осознанность присутствие наблюдать тело ум",
      "a-voz-de-dentro.html": "voz de dentro interior essencia autentico autenticidade ser eu mesmo identidade valor autoestima amor proprio aprovacao expectativas escutar inner voice essence authentic self-worth approval expectations esencia autenticidad aprobacion voz interior essenza autenticita approvazione voce interiore суть подлинность самооценка одобрение внутренний голос",
      "body.html": "corpo tensao tenso relaxamento muscular escaneamento soltar ombros reinicio corporal body scan tension tense muscles release shoulders body reset corpo tensione cuerpo tension hombros тело напряжение мышцы",
      "healing-return-to-yourself.html": "cura curar emocional psicologia autocompaixao acolhimento culpa perdao passado regresso a si voltar para si sentimentos emocoes healing emotional self-compassion guilt past forgiveness feelings emotions guarigione emozioni colpa passato sanacion emociones culpa pasado исцеление эмоции вина прошлое",
      "healing-remember-your-value.html": "valor autoestima confianca merecimento amor proprio autoimagem insegura inseguranca lembre o seu valor worth self-esteem confidence self-worth insecure self-love autostima valore autoestima confianza valor самооценка ценность уверенность"
    };

    /* Sugestões ao abrir a busca vazia, conforme a hora do dia */
    const SUGGESTIONS = {
      morning: ["voltar.html", "focus.html", "calm.html"],
      afternoon: ["calm.html", "body.html", "observador.html"],
      evening: ["healing-return-to-yourself.html", "healing-remember-your-value.html", "body.html"],
      night: ["sleep.html", "calm.html", "observador.html"]
    };

    function momentOfDay() {
      const hour = new Date().getHours();
      if (hour >= 5 && hour < 12) return "morning";
      if (hour >= 12 && hour < 18) return "afternoon";
      if (hour >= 18 && hour < 22) return "evening";
      return "night";
    }

    /* Páginas do site também entram na busca */
    const PAGES = [
      { href: "about.html", key: "global_nav_about", fallback: "About", icon: ICONS.about, kw: "filosofia philosophy filosofia философия sobre projeto missao historia neuromedit contato about project mission story contact por que porque ciencia neurociencia cerebro mente psicologia evidencia beneficios why science neuroscience brain mind evidence benefits scienza neurociencia ciencia наука мозг" },
      { href: "evidencia.html", key: "ev_003", fallback: "Ciência", icon: ICONS.science, kw: "ciencia science scienza estudos estudios studies studi artigos articulos articles articoli neurociencia neuroscience neuroscienza pesquisa evidencia cerebro brain cervello наука исследования статьи" },
      { href: "contributors.html", key: "nav.contributors", fallback: "Creators", icon: ICONS.contributors, kw: "creators creator criador criadores colaboradores equipe creditos pessoas contributors team credits people" }
    ];

    const dock = document.createElement("form");
    dock.className = "library-search-dock";
    dock.setAttribute("role", "search");
    dock.innerHTML = `
      ${ICONS.search}
      <input type="search" autocomplete="off" enterkeyhint="search"
        placeholder="Search sessions" aria-label="Search sessions"
        aria-controls="library-search-results"
        data-i18n="library_search_placeholder" data-i18n-attr="placeholder,aria-label">`;
    document.body.appendChild(dock);

    const results = document.createElement("nav");
    results.className = "library-search-results";
    results.id = "library-search-results";
    results.setAttribute("aria-label", "Search results");
    results.dataset.i18n = "library_search_results";
    results.dataset.i18nAttr = "aria-label";
    document.body.appendChild(results);

    const input = dock.querySelector("input");
    const cards = Array.from(libraryPage.querySelectorAll(".session-card"));
    const sections = Array.from(libraryPage.querySelectorAll("section")).filter(
      (section) => section.querySelector(".session-card")
    );

    function t(key, fallback) {
      const lang = document.documentElement.lang || "en";
      const dict = window.NeuroMeditTranslations || {};
      return (dict[lang] && dict[lang][key]) || (dict.en && dict.en[key]) || fallback;
    }

    const linkOf = (card) => card.getAttribute("href") || (card.querySelector("a[href]") && card.querySelector("a[href]").getAttribute("href")) || "";
    const hrefOf = (card) => linkOf(card).split("/").pop();

    /* Busca por início de palavra ("dorm" encontra "dormir", mas
       "ciencia" não encontra "consciencia"). Palavras com menos de 3
       letras ("de", "a") são ignoradas. */
    const asWords = (value) => " " + normalize(value).replace(/[^a-z0-9\u0400-\u04ff]+/g, " ") + " ";
    const hasWord = (words, token) => words.includes(" " + token);
    const queryTokens = (query) => query.split(/\s+/).filter((token) => token.length >= 3 || /^\d+$/.test(token));

    /* Pontua cada card: título (3) > texto do card (2) > sinónimos (1).
       Mais palavras encontradas = mais acima. */
    function scoreCard(card, query) {
      const tokens = queryTokens(query);
      if (!tokens.length) return 0;
      const titleEl = card.querySelector("h3");
      const title = asWords(titleEl ? titleEl.textContent : "");
      const text = asWords(card.textContent);
      const synonyms = asWords(SYNONYMS[hrefOf(card)] || "");
      let score = 0;
      for (const token of tokens) {
        // cada palavra encontrada vale 100; o lugar onde aparece desempata
        if (hasWord(title, token)) score += 130;
        else if (hasWord(text, token)) score += 120;
        else if (hasWord(synonyms, token)) score += 110;
      }
      return score;
    }

    const openCards = () => cards.filter((card) => !card.classList.contains("session-card--locked"));

    function sessionRow(card) {
      const titleEl = card.querySelector("h3");
      const metaEl = card.querySelector(".session-meta");
      const title = titleEl ? titleEl.textContent.trim() : "";
      const meta = metaEl ? metaEl.textContent.trim() : "";
      return `
            <a href="${linkOf(card)}" class="search-result">
              <span class="bottom-nav-icon">${ICONS.library}</span>
              <span class="search-result-text">${title}</span>
              <span class="search-result-meta">${meta}</span>
            </a>`;
    }

    function buildSuggestions() {
      const wanted = SUGGESTIONS[momentOfDay()];
      const rows = wanted
        .map((href) => openCards().find((card) => hrefOf(card) === href))
        .filter(Boolean)
        .map(sessionRow);
      if (!rows.length) return "";
      return `<p class="search-result-label" data-i18n="library_search_suggest">${t("library_search_suggest", "Suggested for now")}</p>` + rows.join("");
    }

    function buildResults(query) {
      const rows = openCards()
        .map((card) => ({ card, score: scoreCard(card, query) }))
        .filter((item) => item.score > 0)
        .sort((x, y) => y.score - x.score)
        .slice(0, 5)
        .map((item) => sessionRow(item.card));

      const tokens = queryTokens(query);
      const pageRows = PAGES
        .filter((p) => {
          const haystack = asWords(p.kw + " " + p.fallback + " " + t(p.key, p.fallback));
          return tokens.some((token) => hasWord(haystack, token));
        })
        .map((p) => `
          <a href="${p.href}" class="search-result search-result--page">
            <span class="bottom-nav-icon">${p.icon}</span>
            <span class="search-result-text" data-i18n="${p.key}">${t(p.key, p.fallback)}</span>
          </a>`);

      if (pageRows.length) {
        if (rows.length) rows.push('<div class="search-result-divider" aria-hidden="true"></div>');
        rows.push(...pageRows);
      }

      if (!rows.length) {
        rows.push(`<p class="search-result-empty" data-i18n="library_search_noresults">${t("library_search_noresults", "No results found.")}</p>`);
      }

      // As pessoas (professores, profissionais e membros) chegam depois, sem atrasar o resto.
      rows.push('<div data-search-people></div>');
      return rows.join("");
    }

    const escapar = (v) => String(v || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const PESSOA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 19.5c0-3.7 3.1-6.2 7-6.2s7 2.5 7 6.2"/></svg>';
    let pessoasMod = null;
    function fillPeople(query) {
      pessoasMod ??= import("./pesquisa-pessoas.js").catch(() => null);
      pessoasMod.then((m) => m && m.pessoasPara(query)).then((lista) => {
        if (!lista || !lista.length || normalize(input.value.trim()) !== query) return;
        const box = results.querySelector("[data-search-people]");
        if (!box) return;
        results.querySelector(".search-result-empty")?.remove();
        box.innerHTML = `<div class="search-result-divider" aria-hidden="true"></div><p class="search-result-label" data-i18n="library_search_people">${t("library_search_people", "People")}</p>` +
          lista.map((p) => `
          <a href="${escapar(p.href)}" class="search-result search-result--person">
            <span class="bottom-nav-icon search-person-photo">${p.foto ? `<img src="${escapar(p.foto)}" alt="" referrerpolicy="no-referrer">` : PESSOA}</span>
            <span class="search-result-text">${escapar(p.nome)}</span>
            <span class="search-result-meta">${escapar([p.sub, p.cidade].filter(Boolean).join(" · "))}</span>
          </a>`).join("");
      }).catch(() => {});
    }

    function filterLibrary() {
      const query = normalize(input.value.trim());

      cards.forEach((card) => {
        const match = !query || card.classList.contains("session-card--locked")
          ? !query
          : scoreCard(card, query) > 0;
        card.style.display = match ? "" : "none";
      });
      sections.forEach((section) => {
        const visible = Array.from(section.querySelectorAll(".session-card"))
          .some((card) => card.style.display !== "none");
        section.style.display = visible ? "" : "none";
      });

      if (query) {
        results.innerHTML = buildResults(query);
        fillPeople(query);
        results.classList.add("open");
      } else if (dock.classList.contains("is-expanded")) {
        showSuggestions();
      } else {
        results.classList.remove("open");
        results.innerHTML = "";
      }
    }

    function showSuggestions() {
      const html = buildSuggestions();
      results.innerHTML = html;
      results.classList.toggle("open", Boolean(html));
    }

    input.addEventListener("input", filterLibrary);

    /* Busca recolhida num círculo ao lado da barra (padrão das apps
       atuais): abre ao tocar, fecha ao sair se estiver vazia */
    function setSearchExpanded(open) {
      dock.classList.toggle("is-expanded", open);
      document.body.classList.toggle("search-expanded", open);
      if (open && !input.value.trim()) {
        showSuggestions();
      } else if (!open) {
        results.classList.remove("open");
      }
    }

    // Tocar num resultado não deve fechar a busca antes de o link abrir
    let pointerInResults = false;
    results.addEventListener("pointerdown", () => { pointerInResults = true; });

    dock.addEventListener("click", () => {
      if (!dock.classList.contains("is-expanded")) {
        setSearchExpanded(true);
        input.focus();
      }
    });
    input.addEventListener("focus", () => setSearchExpanded(true));
    input.addEventListener("blur", () => {
      window.setTimeout(() => {
        const active = document.activeElement;
        if (!pointerInResults && !input.value.trim() && !dock.contains(active) && !results.contains(active)) {
          setSearchExpanded(false);
        }
      }, 150);
    });

    dock.addEventListener("submit", (event) => {
      event.preventDefault();
      const first = results.querySelector("a.search-result");
      if (first) window.location.href = first.getAttribute("href");
    });

    input.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (input.value) {
          input.value = "";
          filterLibrary();
        } else {
          input.blur();
          setSearchExpanded(false);
        }
      }
    });

    /* Título grande encolhe suavemente ao rolar — só visual */
    let condensed = false;
    window.addEventListener("scroll", () => {
      const shouldCondense = window.scrollY > 32;
      if (shouldCondense !== condensed) {
        condensed = shouldCondense;
        document.body.classList.toggle("title-condensed", condensed);
      }
    }, { passive: true });
  }
})();
