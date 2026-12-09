(() => {
  "use strict";

  const STORAGE_KEY = "neuromedit-settings";
  const THEME_CLASSES = [
    "theme-morning",
    "theme-dawn",
    "theme-afternoon",
    "theme-day",
    "theme-sunset",
    "theme-evening",
    "theme-night",
    "theme-warm-night",
    "theme-sleep",
    "theme-late-night",
  ];

  const DEFAULTS = {
    vocalIsolation: false,
    ambientVolume: 40,
    smoothTransition: true,
    visualTheme: "auto",
    focusMode: false,
    muteAnimations: false,
    silenceStart: "22:00",
    silenceEnd: "07:00",
    hideMetrics: false,
    handedness: "right",
    // O ser de luz é o design oficial ao meditar. altDesign é derivado:
    // fica ligado a não ser que a pessoa escolha a versão com orbe.
    altDesign: true,
    orbDesign: false,
    captions: false,
  };

  const KEY_ALIASES = {
    "vocal-isolation": "vocalIsolation",
    "ambient-volume": "ambientVolume",
    "smooth-transition": "smoothTransition",
    "light-mode": "visualTheme",
    "focus-mode": "focusMode",
    "mute-animations": "muteAnimations",
    "silence-start": "silenceStart",
    "silence-end": "silenceEnd",
    "hide-metrics": "hideMetrics",
  };

  const THEME_MAP = {
    light: "day",
    dark: "night",
    "low-contrast": "evening",
  };

  const TEMPLATE = `
<button type="button" id="settings-fab" class="settings-fab" aria-label="Abrir configurações" title="Abrir configurações" data-i18n="set_open" data-i18n-attr="aria-label,title">
  <svg class="settings-fab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <line x1="4" y1="7" x2="20" y2="7"></line>
    <line x1="4" y1="12" x2="20" y2="12"></line>
    <line x1="4" y1="17" x2="20" y2="17"></line>
    <circle cx="8" cy="7" r="1.5" fill="currentColor" stroke="none"></circle>
    <circle cx="16" cy="12" r="1.5" fill="currentColor" stroke="none"></circle>
    <circle cx="10" cy="17" r="1.5" fill="currentColor" stroke="none"></circle>
  </svg>
</button>

<div id="settings-overlay" class="settings-overlay" aria-hidden="true"></div>

<aside id="settings-panel" class="settings-panel" role="dialog" aria-modal="true" aria-label="Configurações" data-i18n="set_title" data-i18n-attr="aria-label" aria-hidden="true" inert>
  <div class="settings-header">
    <h2 class="settings-title" data-i18n="set_title">Configurações</h2>
    <button type="button" id="settings-close" class="settings-close" aria-label="Fechar configurações" title="Fechar configurações" data-i18n="set_close" data-i18n-attr="aria-label,title">
      <svg class="settings-close-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">
        <path d="M6.5 6.5L17.5 17.5"></path>
        <path d="M17.5 6.5L6.5 17.5"></path>
      </svg>
    </button>
  </div>

  <div class="settings-body">
    <!--
      Só aparecem aqui as opções que já funcionam. Ficam guardadas em
      DEFAULTS, prontas para voltar quando existirem:
      - vocalIsolation / ambientVolume → quando houver música ambiente
      - silenceStart / silenceEnd      → quando houver horário de silêncio
    -->
    <section class="settings-section" aria-labelledby="settings-section-visual">
      <p class="settings-section-label" id="settings-section-visual" data-i18n="set_appearance">Aparência</p>

      <div class="setting-row setting-row--stacked">
        <div class="setting-info">
          <p class="setting-label" data-i18n="set_theme">Tema</p>
        </div>
        <div class="setting-select-group setting-select-group--grid" data-setting-key="visualTheme" role="group" aria-label="Tema" data-i18n="set_theme" data-i18n-attr="aria-label">
          <button type="button" class="setting-select-option" data-value="auto" aria-pressed="false" data-i18n="set_theme_auto">Automático</button>
          <button type="button" class="setting-select-option" data-value="light" aria-pressed="false" data-i18n="set_theme_light">Claro</button>
          <button type="button" class="setting-select-option" data-value="dark" aria-pressed="false" data-i18n="set_theme_dark">Escuro</button>
          <button type="button" class="setting-select-option" data-value="low-contrast" aria-pressed="false" data-i18n="set_theme_low">Baixo contraste</button>
        </div>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <p class="setting-label" data-i18n="set_motion">Reduzir animações</p>
          <p class="setting-hint" data-i18n="set_motion_hint">Menos movimento na tela.</p>
        </div>
        <input type="checkbox" class="setting-toggle" data-setting-key="muteAnimations" id="toggle-mute-animations" aria-label="Reduzir animações" data-i18n="set_motion" data-i18n-attr="aria-label">
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <p class="setting-label" data-i18n="set_alt">Versão com orbe</p>
          <p class="setting-hint" data-i18n="set_alt_hint">Menos movimento: um orbe que respira no centro, no lugar do ser de luz.</p>
        </div>
        <input type="checkbox" class="setting-toggle" data-setting-key="orbDesign" id="toggle-orb-design" aria-label="Versão com orbe" data-i18n="set_alt" data-i18n-attr="aria-label">
      </div>
    </section>

    <section class="settings-section" aria-labelledby="settings-section-use">
      <p class="settings-section-label" id="settings-section-use" data-i18n="set_use">Uso</p>

      <div class="setting-row setting-row--stacked">
        <div class="setting-info">
          <p class="setting-label" data-i18n="set_hand">Mão dominante</p>
          <p class="setting-hint" data-i18n="set_hand_hint">Põe o menu e a busca do lado do seu polegar.</p>
        </div>
        <div class="setting-select-group setting-select-group--grid" data-setting-key="handedness" role="group" aria-label="Mão dominante" data-i18n="set_hand" data-i18n-attr="aria-label">
          <button type="button" class="setting-select-option" data-value="left" aria-pressed="false" data-i18n="set_hand_left">Esquerda</button>
          <button type="button" class="setting-select-option" data-value="right" aria-pressed="false" data-i18n="set_hand_right">Direita</button>
        </div>
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <p class="setting-label" data-i18n="set_focus">Modo foco</p>
          <p class="setting-hint" data-i18n="set_focus_hint">Esconde as barras após 7 segundos sem mexer.</p>
        </div>
        <input type="checkbox" class="setting-toggle" data-setting-key="focusMode" id="toggle-focus-mode" aria-label="Modo foco" data-i18n="set_focus" data-i18n-attr="aria-label">
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <p class="setting-label" data-i18n="set_metrics">Ocultar progresso</p>
          <p class="setting-hint" data-i18n="set_metrics_hint">Esconde o bloco de progresso no Início.</p>
        </div>
        <input type="checkbox" class="setting-toggle" data-setting-key="hideMetrics" id="toggle-hide-metrics" aria-label="Ocultar progresso" data-i18n="set_metrics" data-i18n-attr="aria-label">
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <p class="setting-label" data-i18n="set_smooth">Final suave</p>
          <p class="setting-hint" data-i18n="set_smooth_hint">O som diminui devagar ao terminar a sessão.</p>
        </div>
        <input type="checkbox" class="setting-toggle" data-setting-key="smoothTransition" id="toggle-smooth-transition" aria-label="Final suave" data-i18n="set_smooth" data-i18n-attr="aria-label">
      </div>

      <div class="setting-row">
        <div class="setting-info">
          <p class="setting-label" data-i18n="set_captions">Legendas</p>
          <p class="setting-hint" data-i18n="set_captions_hint">Mostra o texto da voz guiada, para meditar lendo.</p>
        </div>
        <input type="checkbox" class="setting-toggle" data-setting-key="captions" id="toggle-captions" aria-label="Legendas" data-i18n="set_captions" data-i18n-attr="aria-label">
      </div>
    </section>

    <section class="settings-section" id="settings-ensinar" aria-labelledby="settings-section-ensinar" hidden>
      <p class="settings-section-label" id="settings-section-ensinar">Ensinar</p>
      <div id="settings-ensinar-corpo"></div>
    </section>

    <section class="settings-section" aria-labelledby="settings-section-account">
      <p class="settings-section-label" id="settings-section-account" data-i18n="set_account">Conta</p>

      <div id="settings-auth-container" class="settings-auth-container"></div>

      <button type="button" class="setting-ghost-btn" id="btn-disconnect" data-i18n="set_reset">
        Restaurar configurações padrão
      </button>
      <div id="settings-signout-slot"></div>
      <p class="settings-status" id="settings-status" role="status" aria-live="polite"></p>
    </section>
  </div>
</aside>`;

  const AUTH_MODAL_TEMPLATE = `
<div id="auth-modal-overlay" class="auth-modal-overlay" aria-hidden="true" inert>
  <div class="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
    <button type="button" class="auth-modal-close" id="auth-modal-close" aria-label="Fechar" title="Fechar" data-i18n="set_close_short" data-i18n-attr="aria-label,title">
      <svg class="auth-modal-close-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">
        <path d="M18 6L6 18M6 6l12 12"></path>
      </svg>
    </button>
    <div class="auth-modal-content">
      <h2 id="auth-modal-title" class="auth-modal-title" data-i18n="set_auth_title">Personalizar o seu silêncio</h2>
      <p class="auth-modal-desc" data-i18n="set_auth_desc">Ao criar a sua conta NeuroMedit, guardamos as suas preferências de som e temas, permitindo que a sua experiência seja consistente em qualquer dispositivo.</p>
      
      <button type="button" class="auth-google-btn" id="auth-btn-signin">
        <svg class="google-icon" viewBox="0 0 24 24" width="22" height="22" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 6.16l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
        </svg>
        <span data-i18n="set_auth_google">Continuar com o Google</span>
      </button>
      
      <button type="button" class="auth-modal-cancel" id="auth-btn-cancel" data-i18n="set_auth_offline">Continuar offline</button>
    </div>
  </div>
</div>`;

  // Tradução: usa translations.js quando a página o carrega; senão fica o português do Brasil.
  const tr = (key, fallback) => {
    if (typeof getTranslation !== "function" || typeof getPreferredLanguage !== "function") return fallback;
    const v = getTranslation(getPreferredLanguage(), key);
    return v && v !== key && v !== "[" + key + "]" ? v : fallback;
  };
  function traduzir(root) {
    if (!root || typeof getTranslation !== "function") return;
    const els = [...root.querySelectorAll("[data-i18n]")];
    if (root.matches && root.matches("[data-i18n]")) els.push(root);
    els.forEach((el) => {
      const v = tr(el.dataset.i18n, null);
      if (v == null) return;
      const attrs = (el.dataset.i18nAttr || "").split(",").map((a) => a.trim()).filter(Boolean);
      if (attrs.length) attrs.forEach((a) => el.setAttribute(a, v));
      else el.textContent = v;
    });
  }

  let state = loadSettings();
  let focusIdleTimer = 0;
  // Conta: partilhada com a barra do topo (avatar e menu da conta, em header-nav.js).
  let currentUser = null;
  let openSettingsPanel = null;

  function announceAuth(user) {
    currentUser = user || null;
    window.dispatchEvent(new CustomEvent("neuromedit:authchange", { detail: { user: currentUser } }));
  }

  // Firebase integration variables
  let auth, db, doc, getDoc, setDoc, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged;

  async function initFirebase() {
    try {
      const fb = await import('./firebase-init.js');
      auth = fb.auth;
      db = fb.db;
      doc = fb.doc;
      getDoc = fb.getDoc;
      setDoc = fb.setDoc;
      GoogleAuthProvider = fb.GoogleAuthProvider;
      signInWithPopup = fb.signInWithPopup;
      signOut = fb.signOut;
      onAuthStateChanged = fb.onAuthStateChanged;

      setupAuthListener();
    } catch (e) {
      console.warn("Firebase failed to load. Operating in local mode.", e);
      renderAuthUI();
      announceAuth(null);
    }
  }

  function openAuthModal() {
    const authOverlay = document.getElementById("auth-modal-overlay");
    if (authOverlay) {
      // Close settings panel so they can see the modal clearly
      const panel = document.getElementById("settings-panel");
      const overlay = document.getElementById("settings-overlay");
      if (panel && overlay) {
        document.body.classList.remove("settings-open");
        overlay.classList.remove("is-open");
        panel.classList.remove("is-open");
        panel.setAttribute("aria-hidden", "true"); panel.inert = true;
        syncFocusIdleState();
      }

      authOverlay.classList.add("is-active");
      authOverlay.setAttribute("aria-hidden", "false"); authOverlay.inert = false;
      document.getElementById("auth-btn-signin")?.focus();
      document.addEventListener("keydown", onAuthModalEscape);
    }
  }

  function closeAuthModal() {
    const authOverlay = document.getElementById("auth-modal-overlay");
    if (authOverlay) {
      authOverlay.classList.remove("is-active");
      authOverlay.setAttribute("aria-hidden", "true"); authOverlay.inert = true;
      document.removeEventListener("keydown", onAuthModalEscape);
    }
  }

  function onAuthModalEscape(event) {
    if (event.key === "Escape") closeAuthModal();
  }

  function setupAuthModalEvents() {
    const authOverlay = document.getElementById("auth-modal-overlay");
    const authClose = document.getElementById("auth-modal-close");
    const authCancel = document.getElementById("auth-btn-cancel");
    const authBtnSignin = document.getElementById("auth-btn-signin");

    authClose?.addEventListener("click", closeAuthModal);
    authCancel?.addEventListener("click", closeAuthModal);
    authOverlay?.addEventListener("click", (event) => {
      if (event.target === authOverlay) closeAuthModal();
    });

    authBtnSignin?.addEventListener("click", async () => {
      if (!auth || !GoogleAuthProvider || !signInWithPopup) {
        console.error("Firebase Auth not loaded yet.");
        return;
      }
      try {
        authBtnSignin.disabled = true;
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
        closeAuthModal();
      } catch (error) {
        console.error("Sign in failed", error);
        authBtnSignin.disabled = false;
      }
    });
  }

  function setupAuthListener() {
    if (!auth || !onAuthStateChanged) return;

    onAuthStateChanged(auth, async (user) => {
      renderAuthUI();
      announceAuth(user);
      if (user) {
        try {
          const userRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(userRef);
          
          if (!docSnap.exists()) {
            // First-time login: save ONLY email and default preferences (NeuroMedit data minimization rule)
            await setDoc(userRef, {
              email: user.email,
              preferences: {
                theme: 'system',
                audioMode: 'voice+ambient'
              }
            });
            // Apply default preferences locally
            setSettings({
              visualTheme: "auto",
              vocalIsolation: false
            }, { notify: true, skipCloudSync: true });
          } else {
            // Load and apply preferences from Firestore
            const data = docSnap.data();
            if (data && data.preferences) {
              const prefs = data.preferences;
              const mapped = {};
              if (prefs.theme) {
                mapped.visualTheme = prefs.theme === "system" ? "auto" : prefs.theme;
              }
              if (prefs.audioMode) {
                mapped.vocalIsolation = prefs.audioMode === "voice";
              }
              // Map remaining preferences fields if present
              Object.entries(prefs).forEach(([k, v]) => {
                if (k !== 'theme' && k !== 'audioMode' && k in DEFAULTS) {
                  mapped[k] = v;
                }
              });
              setSettings(mapped, { notify: true, skipCloudSync: true });
            }
          }
        } catch (error) {
          console.error("Error loading user preferences from Firestore", error);
        }
      } else {
        // Logged out: revert to local settings from localStorage
        const local = loadSettings();
        setSettings(local, { notify: true, skipCloudSync: true });
      }
    });
  }

  // A secção "Ensinar" muda de cara: quem já tem página não precisa de ser convidado a criá-la.
  // Fica escondida até sabermos qual é o caso, para não mostrar o estado errado por um instante.
  async function pintarEnsinar(user) {
    const sec = document.getElementById("settings-ensinar");
    const corpo = document.getElementById("settings-ensinar-corpo");
    const titulo = document.getElementById("settings-section-ensinar");
    if (!sec || !corpo) return;

    const convidar = () => {
      titulo.textContent = tr("set_teach", "Ensinar");
      corpo.innerHTML = `
        <div class="setting-row setting-row--stacked">
          <div class="setting-info">
            <p class="setting-label">${tr("set_teach_offer", "Oferecer sessões")}</p>
            <p class="setting-hint">${tr("set_teach_offer_hint", "É professor ou terapeuta? Tenha a sua página de reservas no NeuroMedit.")}</p>
          </div>
          <a class="button setting-ghost-btn" href="profissional.html">${tr("set_teach_create", "Crie a sua página")}</a>
        </div>`;
      sec.hidden = false;
    };
    const painel = () => {
      titulo.textContent = tr("set_teach_page", "A sua página");
      corpo.innerHTML = `
        <div class="setting-row">
          <div class="setting-info">
            <p class="setting-label">${tr("set_teach_panel", "Painel")}</p>
            <p class="setting-hint">${tr("set_teach_panel_hint", "A sua agenda, os pedidos e o seu perfil público.")}</p>
          </div>
          <a class="button setting-ghost-btn setting-row-acao" href="painel.html">${tr("set_teach_panel_open", "Abrir o painel")}</a>
        </div>`;
      sec.hidden = false;
    };

    if (!user) { convidar(); return; }
    if (!db || !doc || !getDoc) { convidar(); return; }

    const chave = "neuromedit-tem-painel-" + user.uid;
    const guardado = sessionStorage.getItem(chave);
    if (guardado !== null) { guardado === "1" ? painel() : convidar(); return; }

    sec.hidden = true;
    try {
      const [admin, pro] = await Promise.all([
        getDoc(doc(db, "admins", user.uid)).then((s) => s.exists()).catch(() => false),
        getDoc(doc(db, "pros", user.uid)).then((s) => s.exists()).catch(() => false)
      ]);
      const tem = admin || pro;
      sessionStorage.setItem(chave, tem ? "1" : "0");
      tem ? painel() : convidar();
    } catch {
      convidar();
    }
  }

  function renderAuthUI() {
    const container = document.getElementById("settings-auth-container");
    if (!container) return;

    if (!auth) {
      container.innerHTML = `
        <div class="setting-row">
          <p class="setting-hint">${tr("set_auth_loading", "Carregando autenticação…")}</p>
        </div>
      `;
      pintarEnsinar(null);
      return;
    }

    const user = auth.currentUser;
    pintarEnsinar(user);
    if (user) {
      container.innerHTML = `
        <div class="setting-row auth-user-row">
          <div class="setting-info" style="max-width: 60%;">
            <p class="setting-label">${tr("set_account", "Conta")}</p>
            <p class="setting-hint" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${user.email}">${user.email}</p>
          </div>
        </div>
        <div class="setting-row">
          <div class="setting-info">
            <p class="setting-label">${tr("set_inperson", "Meditação presencial")}</p>
            <p class="setting-hint">${tr("set_inperson_hint", "As sessões que marcou comigo, em Lisboa.")}</p>
          </div>
          <a class="setting-ghost-btn setting-row-acao" href="reservar.html#minhas">${tr("account_my_sessions", "As minhas sessões")}</a>
        </div>
      `;
      const sairSlot = document.getElementById("settings-signout-slot");
      if (sairSlot) sairSlot.innerHTML = `<button type="button" class="setting-ghost-btn" id="btn-signout">${tr("account_sign_out", "Sair da conta")}</button>`;
      document.getElementById("btn-signout")?.addEventListener("click", async () => {
        try {
          await signOut(auth);
        } catch (error) {
          console.error("Sign out failed", error);
        }
      });
    } else {
      const sairVazio = document.getElementById("settings-signout-slot");
      if (sairVazio) sairVazio.innerHTML = "";
      container.innerHTML = `
        <div class="setting-row auth-login-row" style="flex-direction: column; align-items: stretch; gap: 0.75rem; width: 100%;">
          <div class="setting-info" style="margin-bottom: 0.25rem;">
            <p class="setting-label">${tr("set_sync", "Sincronização na nuvem")}</p>
            <p class="setting-hint">${tr("set_sync_hint", "Sincronize suas preferências em todos os seus dispositivos usando sua conta Google.")}</p>
          </div>
          <button type="button" class="google-signin-btn" id="btn-signin">
            <svg class="google-icon" viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 6.16l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <span>${tr("set_sync_google", "Entrar com o Google")}</span>
          </button>
        </div>
      `;
      document.getElementById("btn-signin")?.addEventListener("click", () => {
        openAuthModal();
      });
    }
  }

  function normalizeSettings(raw) {
    const normalized = { ...DEFAULTS };
    if (!raw || typeof raw !== "object") return normalized;

    Object.entries(raw).forEach(([key, value]) => {
      const normalizedKey = KEY_ALIASES[key] || key;
      if (!(normalizedKey in normalized)) return;
      normalized[normalizedKey] = value;
    });

    normalized.ambientVolume = Math.max(0, Math.min(100, Number(normalized.ambientVolume) || 0));
    if (!["auto", "light", "dark", "low-contrast"].includes(normalized.visualTheme)) {
      normalized.visualTheme = normalized.visualTheme === "night" || normalized.visualTheme === "dark"
        ? "dark"
        : normalized.visualTheme === "day" || normalized.visualTheme === "light"
          ? "light"
          : "auto";
    }

    if (!["right", "left"].includes(normalized.handedness)) {
      normalized.handedness = "right";
    }

    normalized.orbDesign = Boolean(normalized.orbDesign);
    normalized.altDesign = !normalized.orbDesign;

    return normalized;
  }

  function loadSettings() {
    try {
      return normalizeSettings(JSON.parse(localStorage.getItem(STORAGE_KEY)));
    } catch {
      return { ...DEFAULTS };
    }
  }

  async function persistSettings(skipCloudSync = false) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      
      // If logged in and not skipping cloud sync, save to Firestore
      if (!skipCloudSync && auth && auth.currentUser && db && setDoc && doc) {
        const userRef = doc(db, "users", auth.currentUser.uid);
        await setDoc(userRef, {
          email: auth.currentUser.email,
          preferences: {
            theme: state.visualTheme === "auto" ? "system" : state.visualTheme,
            audioMode: state.vocalIsolation ? "voice" : "voice+ambient",
            vocalIsolation: state.vocalIsolation,
            ambientVolume: state.ambientVolume,
            smoothTransition: state.smoothTransition,
            focusMode: state.focusMode,
            muteAnimations: state.muteAnimations,
            silenceStart: state.silenceStart,
            silenceEnd: state.silenceEnd,
            hideMetrics: state.hideMetrics,
            handedness: state.handedness,
            altDesign: Boolean(state.altDesign),
            orbDesign: Boolean(state.orbDesign),
            captions: Boolean(state.captions)
          }
        }, { merge: true });
      }
    } catch (error) {
      console.error("Failed to persist settings", error);
    }
  }

  function setForcedTheme(theme) {
    const forcedTheme = THEME_MAP[theme] || "";
    const targets = [document.documentElement, document.body].filter(Boolean);

    if (!forcedTheme) {
      document.documentElement.removeAttribute("data-force-theme");
      targets.forEach((target) => {
        target.removeAttribute("data-theme");
        target.removeAttribute("data-settings-theme");
      });
      window.NeuroMeditTheme?.apply?.();
      return;
    }

    document.documentElement.setAttribute("data-force-theme", forcedTheme);
    targets.forEach((target) => {
      target.classList.remove(...THEME_CLASSES);
      target.classList.add(`theme-${forcedTheme}`);
      target.dataset.theme = forcedTheme;
      target.dataset.settingsTheme = theme;
    });
  }

  function applyVolume() {
    const volume = state.ambientVolume / 100;
    document.documentElement.style.setProperty("--settings-ambient-volume", String(volume));

    // Só mexe em mídias marcadas como ambiente (ainda não existem).
    // Antes afetava todo <audio>/<video>, incluindo a voz guiada.
    document.querySelectorAll("audio[data-ambient], video[data-ambient]").forEach((media) => {
      if (media.dataset.settingsVolume === "ignore") return;
      media.volume = volume;
      media.dataset.settingsManagedVolume = "true";
    });
  }

  function syncFocusIdleState() {
    window.clearTimeout(focusIdleTimer);
    document.body?.classList.remove("settings-focus-idle");

    if (!state.focusMode || document.body?.classList.contains("settings-open")) {
      return;
    }

    focusIdleTimer = window.setTimeout(() => {
      if (state.focusMode && !document.body.classList.contains("settings-open")) {
        document.body.classList.add("settings-focus-idle");
      }
    }, 7000);
  }

  function applySettings({ notify = false } = {}) {
    const body = document.body;
    if (!body) return;

    setForcedTheme(state.visualTheme);
    body.classList.toggle("settings-vocal-isolation", state.vocalIsolation);
    body.classList.toggle("settings-smooth-transition", state.smoothTransition);
    body.classList.toggle("settings-focus-mode", state.focusMode);
    body.classList.toggle("settings-muted-motion", state.muteAnimations);
    body.classList.toggle("settings-hide-metrics", state.hideMetrics);
    body.classList.toggle("settings-hand-left", state.handedness === "left");
    body.classList.toggle("settings-low-contrast", state.visualTheme === "low-contrast");
    body.classList.toggle("settings-alt-design", Boolean(state.altDesign));
    body.dataset.silenceStart = state.silenceStart;
    body.dataset.silenceEnd = state.silenceEnd;
    applyVolume();
    syncFocusIdleState();

    if (notify) {
      window.dispatchEvent(new CustomEvent("neuromedit:settingschange", { detail: { settings: { ...state } } }));
    }
  }

  function setSettings(patch, options = {}) {
    state = normalizeSettings({ ...state, ...patch });
    persistSettings(options.skipCloudSync);
    applySettings({ notify: options.notify !== false });
    syncPanelControls();
  }

  function resetSettings() {
    state = { ...DEFAULTS };
    persistSettings();
    applySettings({ notify: true });
    syncPanelControls();
  }

  function syncPanelControls() {
    const panel = document.getElementById("settings-panel");
    if (!panel) return;

    panel.querySelectorAll("[data-setting-key]").forEach((control) => {
      const key = control.dataset.settingKey;
      const value = state[key];

      if (control.matches('input[type="checkbox"]')) {
        control.checked = Boolean(value);
      } else if (control.matches('input[type="range"], input[type="time"]')) {
        control.value = value;
      }
    });

    panel.querySelectorAll(".setting-slider").forEach((slider) => {
      const valueEl = slider.parentElement?.querySelector(".setting-slider-value");
      if (valueEl) valueEl.textContent = `${slider.value}%`;
    });

    panel.querySelectorAll(".setting-select-group[data-setting-key]").forEach((group) => {
      const value = state[group.dataset.settingKey];
      group.querySelectorAll(".setting-select-option").forEach((button) => {
        const active = button.dataset.value === value;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
    });
  }

  function bindControls() {
    const fab = document.getElementById("settings-fab");
    const overlay = document.getElementById("settings-overlay");
    const panel = document.getElementById("settings-panel");
    const closeBtn = document.getElementById("settings-close");
    const resetBtn = document.getElementById("btn-disconnect");
    const accountLink = document.getElementById("settings-account-link");
    const status = document.getElementById("settings-status");

    if (!fab || !overlay || !panel || !closeBtn) return;

    function openSettings() {
      document.body.classList.add("settings-open");
      document.body.classList.remove("settings-focus-idle");
      overlay.classList.add("is-open");
      panel.classList.add("is-open");
      panel.setAttribute("aria-hidden", "false"); panel.inert = false;
      closeBtn.focus();
      document.addEventListener("keydown", onEscape);
    }

    function closeSettings() {
      document.body.classList.remove("settings-open");
      overlay.classList.remove("is-open");
      panel.classList.remove("is-open");
      panel.setAttribute("aria-hidden", "true"); panel.inert = true;
      document.removeEventListener("keydown", onEscape);
      syncFocusIdleState();
      fab.focus();
    }

    function onEscape(event) {
      if (event.key === "Escape") closeSettings();
    }

    openSettingsPanel = openSettings;
    fab.addEventListener("click", openSettings);
    closeBtn.addEventListener("click", closeSettings);
    overlay.addEventListener("click", closeSettings);

    document.body.addEventListener("click", (event) => {
      const target = event.target.closest("#mobile-menu-settings");
      if (target) {
        openSettings();
        const closeBtnMobile = document.querySelector("[data-mobile-close]");
        if (closeBtnMobile) {
          closeBtnMobile.click();
        }
      }
    });

    panel.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;

      const focusable = Array.from(panel.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )).filter((element) => !element.disabled && element.offsetParent !== null);

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    // "input" only for live slider feedback (skips cloud sync to avoid a write per drag tick);
    // "change" is the single source of truth that persists (checkbox/time/range fire it once).
    panel.addEventListener("input", (event) => {
      const control = event.target.closest("[data-setting-key]");
      if (!control || !control.matches('input[type="range"]')) return;

      setSettings({ [control.dataset.settingKey]: control.value }, { skipCloudSync: true });
    });

    panel.addEventListener("change", (event) => {
      const control = event.target.closest("[data-setting-key]");
      if (!control || control.classList.contains("setting-select-group")) return;

      const key = control.dataset.settingKey;
      const value = control.matches('input[type="checkbox"]') ? control.checked : control.value;
      const wasAltDesign = Boolean(state.altDesign);
      setSettings({ [key]: value });
      if (key === "orbDesign" && value === false && !wasAltDesign) welcomeAltDesign();
    });

    panel.querySelectorAll(".setting-select-group").forEach((group) => {
      group.addEventListener("click", (event) => {
        const button = event.target.closest(".setting-select-option");
        if (!button) return;
        setSettings({ [group.dataset.settingKey]: button.dataset.value });
      });
    });

    resetBtn?.addEventListener("click", () => {
      resetSettings();
      if (status) {
        status.textContent = tr("set_reset_done", "Configurações restauradas.");
        window.setTimeout(() => {
          status.textContent = "";
        }, 2400);
      }
    });

    accountLink?.addEventListener("click", (event) => {
      event.preventDefault();
      if (status) {
        if (auth && auth.currentUser) {
          status.textContent = "Your settings are synced to the cloud.";
        } else {
          status.textContent = "Account data is stored locally in this prototype.";
        }
        window.setTimeout(() => {
          status.textContent = "";
        }, 3000);
      }
    });

    // Initial auth UI rendering
    renderAuthUI();
  }

  function bindGlobalSettingsEvents() {
    ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"].forEach((eventName) => {
      window.addEventListener(eventName, syncFocusIdleState, { passive: true });
    });

    document.addEventListener("play", (event) => {
      if (event.target instanceof HTMLMediaElement) {
        applyVolume();
      }
    }, true);
  }

  // Versão alternativa do design e legendas: carregamos só onde fazem sentido.
  // A pessoa de luz e o feedback de luz só agem se a opção estiver ligada.
  function loadAltDesignForAirlocks() {
    const add = (src, next) => {
      if (document.querySelector(`script[src="${src}"]`)) { next && next(); return; }
      const el = document.createElement("script");
      el.src = src;
      el.onload = () => { el.dataset.loaded = "1"; next && next(); };
      document.head.appendChild(el);
    };
    if (document.querySelector("[data-session-flow]")) {
      add("js/luz-figure.js", () => add("js/luz-dust.js", () => add("js/luz-airlock.js")));
    }
    if (document.body.classList.contains("home-body") && !document.body.classList.contains("bh-body")) {
      add("js/luz-convite.js");
    }
    if (document.querySelector("#airlockAudio, [data-session-audio]")) {
      add("js/legendas.js");
    }
    if (document.querySelector("[data-feedback-options]")) {
      add("js/luz-figure.js", () => add("js/feedback-luz.js"));
    }
  }

  // Boas-vindas ao ligar a versão alternativa: o site vira poeira de luz,
  // forma a pessoa meditando e convida para meditar.
  function welcomeAltDesign() {
    const status = document.getElementById("settings-status");
    const reduced = state.muteAnimations || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reduced) {
      if (status) {
        status.textContent = tr("set_alt_on", "Versão alternativa ligada. Ela aparece quando “Reduzir animações” estiver desligado.");
        window.setTimeout(() => { status.textContent = ""; }, 5000);
      }
      return;
    }
    const add = (src, next) => {
      const found = document.querySelector(`script[src="${src}"]`);
      if (found) { if (found.dataset.loaded) next(); else found.addEventListener("load", next, { once: true }); return; }
      const el = document.createElement("script");
      el.src = src;
      el.addEventListener("load", () => { el.dataset.loaded = "1"; next(); }, { once: true });
      document.head.appendChild(el);
    };
    add("js/luz-figure.js", () => add("js/luz-dust.js", () => add("js/luz-pause.js", () => add("js/luz-welcome.js", () => window.NeuroMeditLuzWelcome?.start()))));
  }

  // A versão de luz tem o seu próprio airlock (luz.html), separado do antigo
  // (index.html). Com ela ligada, tudo o que levaria ao airlock antigo leva
  // direto ao novo — nunca passam os dois.
  function altDesignActive() {
    return Boolean(state.altDesign) && !state.muteAnimations
      && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function routeToLuzAirlock() {
    if (document.getElementById("airlockStartBtn") && altDesignActive()) {
      window.location.replace("luz.html");
      return true;
    }
    document.addEventListener("click", (event) => {
      if (!altDesignActive() || event.defaultPrevented || event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const trigger = event.target.closest?.("[data-airlock-link], a[href]");
      if (!trigger || trigger.target === "_blank") return;
      let toOldAirlock = trigger.hasAttribute("data-airlock-link");
      if (!toOldAirlock && trigger.tagName === "A") {
        try {
          const url = new URL(trigger.getAttribute("href"), window.location.href);
          toOldAirlock = url.origin === window.location.origin && (/\/index\.html$/i.test(url.pathname) || url.pathname === "/");
        } catch (e) {}
      }
      if (!toOldAirlock) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      window.location.href = "luz.html";
    }, true);
    return false;
  }

  function init() {
    if (!document.body) return;

    if (!document.getElementById("settings-fab")) {
      const wrapper = document.createElement("div");
      wrapper.innerHTML = TEMPLATE.trim();
      while (wrapper.firstChild) {
        document.body.appendChild(wrapper.firstChild);
      }
    }

    if (!document.getElementById("auth-modal-overlay")) {
      const wrapper = document.createElement("div");
      wrapper.innerHTML = AUTH_MODAL_TEMPLATE.trim();
      while (wrapper.firstChild) {
        document.body.appendChild(wrapper.firstChild);
      }
      setupAuthModalEvents();
    }

    const mobileNav = document.querySelector(".header-mobile-nav");
    if (mobileNav && !document.getElementById("mobile-menu-settings")) {
      const settingsBtn = document.createElement("button");
      settingsBtn.type = "button";
      settingsBtn.id = "mobile-menu-settings";
      settingsBtn.className = "header-mobile-link nav-link";
      settingsBtn.setAttribute("aria-label", tr("mobile_menu_settings", "Configurações"));
      settingsBtn.setAttribute("title", tr("mobile_menu_settings", "Configurações"));
      settingsBtn.dataset.i18n = "mobile_menu_settings";
      settingsBtn.dataset.i18nAttr = "aria-label,title";
      settingsBtn.innerHTML = `
        <span class="header-nav-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width: 20px; height: 20px;">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        </span>
        <span class="header-mobile-text" data-i18n="mobile_menu_settings">Configurações</span>
      `;
      mobileNav.appendChild(settingsBtn);
    }

    traduzir(document.getElementById("settings-panel"));
    traduzir(document.getElementById("settings-fab"));
    traduzir(document.getElementById("auth-modal-overlay"));
    window.addEventListener("neuromedit:languagechange", () => renderAuthUI());

    if (routeToLuzAirlock()) return;
    loadAltDesignForAirlocks();
    bindControls();
    bindGlobalSettingsEvents();
    syncPanelControls();
    applySettings({ notify: true });
    
    // Load Firebase configuration and state
    initFirebase();
  }

  window.NeuroMeditSettings = {
    get: () => ({ ...state }),
    set: (patch) => setSettings(patch),
    reset: resetSettings,
    apply: () => applySettings({ notify: true }),
    // Volume da voz guiada. O antigo slider "Volume ambiente" (40% por
    // padrão) baixava a narração por engano; a voz fica sempre a 100%.
    // ambientVolume continua guardado para a futura música ambiente.
    getVolume: () => 1,
    getAmbientVolume: () => state.ambientVolume / 100,
    // usado pelo convite da home: liga a versão de luz e mostra as boas-vindas
    // Conta (usado pelo menu do avatar na barra do topo)
    getUser: () => currentUser,
    open: () => openSettingsPanel?.(),
    canOpen: () => Boolean(openSettingsPanel),
    signIn: () => openAuthModal(),
    signOut: async () => {
      if (!auth || !signOut) return;
      try { await signOut(auth); } catch (error) { console.error("Sign out failed", error); }
    },
    enableAltDesign: () => {
      const was = Boolean(state.altDesign);
      setSettings({ orbDesign: false });
      if (!was) welcomeAltDesign();
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
