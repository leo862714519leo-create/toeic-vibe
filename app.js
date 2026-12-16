/* ==========================================================================
   TOEIC Vibe — Core Intuition Engine, 2D Tone Map, SM-2 SRS, TTS & AI Coach
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "toeic_vibe_state_v1";
  const API_KEY_STORAGE = "toeic_vibe_gemini_key";
  const LEGACY_MASTER_KEY_STORAGE = "toeic_master_gemini_key";
  const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

  const RETIRED_MODELS = new Set([
    "gemini-2.5-flash",
    "gemini-2.5-pro",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-3.5-flash"
  ]);

  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeRegExp(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function todayKey() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  function normalizeModelId(m) {
    const clean = String(m || "").replace(/^models\//, "").trim();
    if (!clean || RETIRED_MODELS.has(clean)) return DEFAULT_GEMINI_MODEL;
    return clean;
  }

  function clamp(num, min, max) {
    return Math.min(max, Math.max(min, Number(num) || 0));
  }

  // ==================== State Persistence ====================
  function loadState() {
    const defaults = {
      customCards: [],
      customNuances: [],
      srs: {},
      starred: {},
      dailyLog: {},
      settings: {
        theme: "light",
        accent: "en-US",
        rate: 1,
        blindAudio: false,
        model: DEFAULT_GEMINI_MODEL
      }
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      const mergedSettings = Object.assign({}, defaults.settings, parsed.settings || {});
      mergedSettings.model = normalizeModelId(mergedSettings.model);
      return {
        customCards: Array.isArray(parsed.customCards) ? parsed.customCards : [],
        customNuances: Array.isArray(parsed.customNuances) ? parsed.customNuances : [],
        srs: parsed.srs && typeof parsed.srs === "object" ? parsed.srs : {},
        starred: parsed.starred && typeof parsed.starred === "object" ? parsed.starred : {},
        dailyLog: parsed.dailyLog && typeof parsed.dailyLog === "object" ? parsed.dailyLog : {},
        settings: mergedSettings
      };
    } catch (err) {
      console.warn("Failed to parse saved state:", err);
      return defaults;
    }
  }

  const state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("Failed to save state:", err);
    }
  }

  function getApiKey() {
    const own = (localStorage.getItem(API_KEY_STORAGE) || "").trim();
    if (own) return own;
    return (localStorage.getItem(LEGACY_MASTER_KEY_STORAGE) || "").trim();
  }

  function getAllCards() {
    return [...state.customCards, ...(window.VIBE_CARDS || [])];
  }

  function getCardById(id) {
    return getAllCards().find((c) => c.id === id) || null;
  }

  function getSceneMeta(sceneId) {
    return (
      (window.VIBE_SCENES || []).find((s) => s.id === sceneId) || {
        id: "email",
        name: "職場通用語感",
        short: "通用語感"
      }
    );
  }

  function getPolarityMeta(pol) {
    return (
      (window.VIBE_POLARITIES || {})[pol] || {
        label: "核心語感",
        toneClass: "tone-dynamic"
      }
    );
  }

  // ==================== Ephemeral UI State ====================
  const ui = {
    view: "vibe",
    vibeScene: "all",
    vibeCurrentId: null,
    vibeOptionsShuffled: [], // [{ text, origIdx }]
    vibeChosenOrigIdx: null,
    vibePeeked: false,

    chunkMode: "collocation", // 'collocation' | 'ear'
    chunkCurrentId: null,
    chunkOptionsShuffled: [], // [{ text, isCorrect, subtext }]
    chunkChosenIdx: null,
    earAudioText: "",

    atlasScene: "all",
    atlasSearch: "",
    atlasLevelFilter: "all",
    atlasStatusFilter: "all",
    atlasSelectedId: "v01",

    fc: {
      level: "all",
      scene: "all",
      frontMode: "en-zh", // 'en-zh' | 'zh-en' | 'audio'
      deckIds: [],
      index: 0,
      flipped: false,
      showHint: false,
      spellInput: "",
      spellResult: null,
      autoplay: false,
      autoplayTimer: null
    },

    srsSession: {
      active: false,
      queue: [], // [{ cardId, format: 'vibe' | 'chunk' }]
      index: 0,
      optionsShuffled: [],
      chosenIdx: null
    },

    coachTab: "expand",
    lastExpandedPack: [],
    offlineMatches: null,
    deferredInstallPrompt: null
  };

  // ==================== Toast Notification ====================
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast-banner");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("show");
    }, 2800);
  }

  // ==================== Theme Management ====================
  function applyTheme(theme) {
    state.settings.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", state.settings.theme);
    const label = document.getElementById("theme-toggle-label");
    if (label) {
      label.textContent = state.settings.theme === "dark" ? "淺色" : "深色";
    }
    const metaTheme = document.getElementById("meta-theme-color");
    if (metaTheme) {
      metaTheme.setAttribute("content", state.settings.theme === "dark" ? "#1A1715" : "#F5F1E8");
    }
  }

  // ==================== Web Speech Audio Engine ====================
  let cachedVoices = [];
  function refreshVoices() {
    if (!("speechSynthesis" in window)) return;
    cachedVoices = window.speechSynthesis.getVoices() || [];
  }

  if ("speechSynthesis" in window) {
    refreshVoices();
    if (typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    }
  }

  function pickBestVoice(langCode) {
    if (!cachedVoices.length) refreshVoices();
    const target = (langCode || "en-US").toLowerCase();
    const exact = cachedVoices.filter((v) => (v.lang || "").toLowerCase().startsWith(target));
    const pool = exact.length
      ? exact
      : cachedVoices.filter((v) => (v.lang || "").toLowerCase().startsWith("en"));
    if (!pool.length) return null;

    const preferredKeywords = ["natural", "google", "premium", "samantha", "daniel", "karen", "aria", "guy"];
    pool.sort((a, b) => {
      const aName = (a.name || "").toLowerCase();
      const bName = (b.name || "").toLowerCase();
      const aScore = preferredKeywords.some((k) => aName.includes(k)) ? 1 : 0;
      const bScore = preferredKeywords.some((k) => bName.includes(k)) ? 1 : 0;
      return bScore - aScore;
    });
    return pool[0];
  }

  function speakText(text, customRate, triggerBtn) {
    if (!text) return;
    if (!("speechSynthesis" in window)) {
      showToast("此瀏覽器不支援內建語音合成");
      return;
    }
    try {
      window.speechSynthesis.cancel();
      document.querySelectorAll(".speaking").forEach((b) => b.classList.remove("speaking"));

      const utter = new SpeechSynthesisUtterance(String(text));
      const lang = state.settings.accent || "en-US";
      utter.lang = lang;
      const voice = pickBestVoice(lang);
      if (voice) utter.voice = voice;
      utter.rate = Number(customRate || state.settings.rate || 1);

      if (triggerBtn) {
        triggerBtn.classList.add("speaking");
        const clear = () => triggerBtn.classList.remove("speaking");
        utter.onend = clear;
        utter.onerror = clear;
      }
      window.speechSynthesis.speak(utter);
    } catch (e) {
      console.warn("TTS failed:", e);
    }
  }

  // ==================== SM-2 Spaced Repetition Engine ====================
  function getCardSrs(cardId) {
    return state.srs[cardId] || null;
  }

  function previewNextIntervals(cardId) {
    const cur = getCardSrs(cardId) || { reps: 0, intervalDays: 0, ease: 2.35 };
    const goodDays =
      cur.reps === 0 ? 3 : cur.reps === 1 ? 7 : Math.max(4, Math.round(cur.intervalDays * cur.ease));
    const easyDays =
      cur.reps === 0 ? 7 : Math.max(10, Math.round((cur.intervalDays || 4) * cur.ease * 1.35));
    return {
      again: "1 分鐘",
      hard: "12 小時",
      good: `${goodDays} 天`,
      easy: `${easyDays} 天`,
      goodDays,
      easyDays
    };
  }

  function recordSrsRating(cardId, grade, isCorrectAttempt) {
    const now = Date.now();
    const prev = getCardSrs(cardId) || {
      reps: 0,
      intervalDays: 0,
      ease: 2.35,
      dueAt: now,
      level: "learning",
      correctCount: 0,
      wrongCount: 0
    };
    const previews = previewNextIntervals(cardId);
    let reps = prev.reps;
    let intervalDays = prev.intervalDays;
    let ease = prev.ease || 2.35;
    let dueAt = now;
    let level = "learning";

    if (grade === "again") {
      reps = 0;
      intervalDays = 1 / 1440;
      ease = Math.max(1.3, ease - 0.2);
      dueAt = now + 60 * 1000;
      level = "learning";
    } else if (grade === "hard") {
      reps = Math.max(1, reps);
      intervalDays = 0.5;
      ease = Math.max(1.3, ease - 0.1);
      dueAt = now + 12 * 3600 * 1000;
      level = "learning";
    } else if (grade === "good") {
      reps += 1;
      intervalDays = previews.goodDays;
      dueAt = now + intervalDays * 86400 * 1000;
      level = intervalDays >= 7 ? "mastered" : "learning";
    } else if (grade === "easy") {
      reps += 1;
      intervalDays = previews.easyDays;
      ease = Math.min(2.85, ease + 0.15);
      dueAt = now + intervalDays * 86400 * 1000;
      level = "mastered";
    }

    state.srs[cardId] = {
      reps,
      intervalDays,
      ease,
      dueAt,
      lastRatedAt: now,
      level,
      correctCount: (prev.correctCount || 0) + (isCorrectAttempt === false ? 0 : 1),
      wrongCount: (prev.wrongCount || 0) + (isCorrectAttempt === false ? 1 : 0)
    };

    const tk = todayKey();
    state.dailyLog[tk] = (state.dailyLog[tk] || 0) + 1;
    saveState();
    updateGlobalStats();
  }

  function bumpAttemptActivity(cardId, wasCorrect) {
    const tk = todayKey();
    state.dailyLog[tk] = (state.dailyLog[tk] || 0) + 1;
    const now = Date.now();
    if (!state.srs[cardId]) {
      state.srs[cardId] = {
        reps: wasCorrect ? 1 : 0,
        intervalDays: wasCorrect ? 3 : 1 / 1440,
        ease: 2.35,
        dueAt: wasCorrect ? now + 3 * 86400 * 1000 : now + 60 * 1000,
        lastRatedAt: now,
        level: "learning",
        correctCount: wasCorrect ? 1 : 0,
        wrongCount: wasCorrect ? 0 : 1
      };
    } else {
      const cur = state.srs[cardId];
      if (wasCorrect) {
        cur.correctCount = (cur.correctCount || 0) + 1;
      } else {
        cur.wrongCount = (cur.wrongCount || 0) + 1;
        cur.dueAt = Math.min(cur.dueAt, now + 5 * 60 * 1000);
        cur.level = "learning";
      }
    }
    saveState();
    updateGlobalStats();
  }

  function getDueCards() {
    const now = Date.now();
    return getAllCards().filter((c) => {
      const s = state.srs[c.id];
      return s && s.dueAt <= now;
    });
  }

  function updateGlobalStats() {
    const all = getAllCards();
    const mastered = all.filter((c) => state.srs[c.id]?.level === "mastered").length;
    const due = getDueCards().length;
    const todayCount = state.dailyLog[todayKey()] || 0;

    const elMastered = document.getElementById("stat-mastered-count");
    const elDue = document.getElementById("stat-due-count");
    const elToday = document.getElementById("stat-today-count");
    const dBadge = document.getElementById("desktop-due-badge");
    const mBadge = document.getElementById("mobile-due-badge");

    if (elMastered) elMastered.textContent = `${mastered} / ${all.length}`;
    if (elDue) elDue.textContent = String(due);
    if (elToday) elToday.textContent = `${todayCount} 題`;
    if (dBadge) dBadge.textContent = String(due);
    if (mBadge) {
      mBadge.textContent = String(due);
      mBadge.style.display = due > 0 ? "inline-block" : "none";
    }
  }

  function toggleStar(cardId) {
    if (state.starred[cardId]) {
      delete state.starred[cardId];
      showToast("已取消重點收藏");
    } else {
      state.starred[cardId] = true;
      showToast("已加入重點收藏 ⭐");
    }
    saveState();
  }

  // ==================== Helpers: Shuffle & Highlight ====================
  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function renderHighlightedSentence(sentence, highlight) {
    const rawS = String(sentence || "");
    const rawH = String(highlight || "").trim();
    if (!rawH) return esc(rawS);
    const regex = new RegExp(`(${escapeRegExp(rawH)})`, "i");
    const parts = rawS.split(regex);
    if (parts.length === 1) return esc(rawS);
    return parts
      .map((part) =>
        regex.test(part) ? `<span class="vibe-highlight">${esc(part)}</span>` : esc(part)
      )
      .join("");
  }

  function formatRelativeDue(dueAt) {
    if (!dueAt) return "尚未練習";
    const diffMs = dueAt - Date.now();
    if (diffMs <= 0) return "現在待喚醒";
    const mins = Math.round(diffMs / 60000);
    if (mins < 60) return `${mins} 分鐘後`;
    const hours = Math.round(mins / 60);
    if (hours < 36) return `${hours} 小時後`;
    const days = Math.round(hours / 24);
    return `${days} 天後`;
  }

  // ==================== Shared Holographic Reveal Renderer ====================
  function renderHologramSection(card, opts) {
    const options = opts || {};
    const pol = getPolarityMeta(card.polarity);
    const isStarred = Boolean(state.starred[card.id]);
    const intervals = previewNextIntervals(card.id);

    const chunksHtml = (card.chunks || [])
      .map(
        (ch) => `
        <button type="button" class="chunk-item" data-speak-text="${esc(ch.en)}">
          <div>
            <div class="chunk-en">${esc(ch.en)}</div>
            <div class="chunk-zh">${esc(ch.zh)}</div>
          </div>
          <span class="chunk-play-icon">🔊 點擊順口聽</span>
        </button>`
      )
      .join("");

    const hotspotsHtml = (card.hotspots || [])
      .map((h) => `<span class="hotspot-pill">📍 ${esc(h)}</span>`)
      .join("");

    const feedbackBanner = options.feedbackHtml || "";
    const srsFooter = options.showSrsButtons
      ? `
        <div>
          <p class="srs-prompt-title">這張字的「畫面與語感」現在進到腦袋裡了嗎？（點擊自動排入記憶曲線並換下一張）</p>
          <div class="srs-rating-grid">
            <button type="button" class="srs-btn again" data-srs-rate="again">
              <span class="srs-btn-title">沒畫面</span>
              <span class="srs-btn-interval">${intervals.again}後重見</span>
            </button>
            <button type="button" class="srs-btn hard" data-srs-rate="hard">
              <span class="srs-btn-title">有點卡</span>
              <span class="srs-btn-interval">${intervals.hard}後</span>
            </button>
            <button type="button" class="srs-btn good" data-srs-rate="good">
              <span class="srs-btn-title">順口有感</span>
              <span class="srs-btn-interval">${intervals.good}後</span>
            </button>
            <button type="button" class="srs-btn easy" data-srs-rate="easy">
              <span class="srs-btn-title">秒懂直覺</span>
              <span class="srs-btn-interval">${intervals.easy}後</span>
            </button>
          </div>
        </div>
      `
      : "";

    return `
      <div class="${options.noTopBorder ? "" : "vibe-reveal"}">
        ${feedbackBanner}
        <div class="reveal-hero">
          <div class="word-display-group">
            <h3 class="word-headline" id="${options.isModal ? "modal-word-title" : ""}">${esc(card.word)}</h3>
            ${card.phonetic ? `<span class="word-phonetic">${esc(card.phonetic)}</span>` : ""}
            <span class="tone-badge ${pol.toneClass}">${esc(pol.label)}</span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <button type="button" class="speak-btn" data-speak-text="${esc(card.word)}">
              🔊 唸單字
            </button>
            <button
              type="button"
              class="icon-btn bookmark-star ${isStarred ? "saved" : ""}"
              data-toggle-star="${esc(card.id)}"
              title="收藏重點語感"
            >
              ${isStarred ? "★ 已收藏" : "☆ 收藏"}
            </button>
          </div>
        </div>

        <div class="core-feel-banner">核心氣場：${esc(card.coreFeel)}</div>

        <div class="mental-image-box">
          <p class="section-micro-title">老外腦中畫面（不背詞性，直接抓感覺）</p>
          <p class="mental-image-text">${esc(card.mentalImage)}</p>
          ${
            card.scenario?.translation
              ? `<p class="translation-note"><strong>原句語意：</strong>${esc(card.scenario.translation)}</p>`
              : ""
          }
        </div>

        <div class="spectrum-grid">
          <div class="spectrum-row">
            <div class="spectrum-labels">
              <span>口語日常</span>
              <span>場合正式度 ${clamp(card.formality, 0, 100)}%</span>
              <span>正式公文</span>
            </div>
            <div class="spectrum-track">
              <div class="spectrum-fill" style="width: ${clamp(card.formality, 0, 100)}%;"></div>
              <div class="spectrum-dot" style="left: ${clamp(card.formality, 0, 100)}%;"></div>
            </div>
          </div>

          <div class="spectrum-row">
            <div class="spectrum-labels">
              <span>委婉柔和</span>
              <span>語氣強硬度 ${clamp(card.firmness, 0, 100)}%</span>
              <span>強硬鐵律</span>
            </div>
            <div class="spectrum-track">
              <div class="spectrum-fill firmness-fill" style="width: ${clamp(card.firmness, 0, 100)}%;"></div>
              <div class="spectrum-dot firmness-dot" style="left: ${clamp(card.firmness, 0, 100)}%;"></div>
            </div>
          </div>
        </div>

        ${hotspotsHtml ? `<div class="hotspot-row">${hotspotsHtml}</div>` : ""}

        <p class="section-micro-title">聲音語塊（整塊唸順，聽力閱讀直接秒反應）</p>
        <div class="chunks-list">${chunksHtml}</div>

        ${
          card.nuance?.diff
            ? `<div class="nuance-callout">
                <strong>微差雷達（跟 ${esc(card.nuance.rival || "近似字")} 差在哪？）：</strong>
                ${esc(card.nuance.diff)}
              </div>`
            : ""
        }

        ${srsFooter}
      </div>
    `;
  }

  // ==================== VIEW 1: 情境氣場盲測 (Vibe Check) ====================
  function getFilteredVibePool() {
    const all = getAllCards();
    if (ui.vibeScene === "all") return all;
    if (ui.vibeScene === "unmastered") {
      const pool = all.filter((c) => state.srs[c.id]?.level !== "mastered");
      return pool.length ? pool : all;
    }
    if (ui.vibeScene === "starred") {
      return all.filter((c) => state.starred[c.id]);
    }
    return all.filter((c) => c.scene === ui.vibeScene);
  }

  function pickNextVibeCard(forceDifferentFromId) {
    const pool = getFilteredVibePool();
    if (!pool.length) {
      ui.vibeCurrentId = null;
      return;
    }
    const candidates =
      pool.length > 1 && forceDifferentFromId
        ? pool.filter((c) => c.id !== forceDifferentFromId)
        : pool;

    const now = Date.now();
    // Prioritize: 1) Due cards, 2) Unseen cards, 3) Learning cards, 4) Any
    const due = candidates.filter((c) => state.srs[c.id] && state.srs[c.id].dueAt <= now);
    const unseen = candidates.filter((c) => !state.srs[c.id]);
    const learning = candidates.filter((c) => state.srs[c.id]?.level !== "mastered");

    const bucket = due.length
      ? due
      : unseen.length
      ? unseen
      : learning.length
      ? learning
      : candidates;

    const chosen = bucket[Math.floor(Math.random() * bucket.length)];
    loadVibeCard(chosen.id);
  }

  function loadVibeCard(cardId) {
    const card = getCardById(cardId);
    if (!card) return;
    ui.vibeCurrentId = card.id;
    ui.vibeChosenOrigIdx = null;
    ui.vibePeeked = false;
    const rawOpts = (card.scenario?.vibeOptions || []).map((text, origIdx) => ({
      text,
      origIdx
    }));
    ui.vibeOptionsShuffled = shuffleArray(rawOpts);

    if (state.settings.blindAudio && ui.view === "vibe") {
      setTimeout(() => speakText(card.scenario?.sentence), 120);
    }
  }

  function renderVibeSceneFilters() {
    const mount = document.getElementById("vibe-scene-filters");
    if (!mount) return;
    const items = [
      { id: "all", label: "全部職場情境" },
      { id: "unmastered", label: "只練未熟語感" },
      ...(window.VIBE_SCENES || []).map((s) => ({ id: s.id, label: s.short })),
      { id: "starred", label: "★ 已收藏" }
    ];
    mount.innerHTML = items
      .map(
        (it) => `
        <button
          type="button"
          class="filter-chip ${ui.vibeScene === it.id ? "active" : ""}"
          data-vibe-scene="${esc(it.id)}"
        >
          ${esc(it.label)}
        </button>`
      )
      .join("");
  }

  function renderVibeView() {
    renderVibeSceneFilters();
    const mount = document.getElementById("vibe-card-mount");
    if (!mount) return;

    const pool = getFilteredVibePool();
    if (!pool.length) {
      mount.innerHTML = `
        <div class="paper-card" style="text-align: center; padding: 40px 20px;">
          <p style="font-weight: 700; margin: 0 0 8px 0;">此分類目前還沒有收藏的語感卡</p>
          <p style="font-size: 0.88rem; color: var(--ink-secondary); margin: 0 0 16px 0;">
            你可以在練習時點擊右上角「☆ 收藏」，或切回全部職場情境開始盲測。
          </p>
          <button type="button" class="primary-btn" id="btn-reset-vibe-scene">回到全部職場情境</button>
        </div>
      `;
      return;
    }

    if (!ui.vibeCurrentId || !pool.some((c) => c.id === ui.vibeCurrentId)) {
      pickNextVibeCard(null);
    }
    const card = getCardById(ui.vibeCurrentId);
    if (!card) return;

    const scene = getSceneMeta(card.scene);
    const answered = ui.vibeChosenOrigIdx !== null;
    const correctOrigIdx = Number(card.scenario?.vibeAnswer || 0);
    const isBlurred = state.settings.blindAudio && !answered && !ui.vibePeeked;
    const keys = ["A", "B", "C", "D"];

    const optionsHtml = ui.vibeOptionsShuffled
      .map((opt, idx) => {
        let cls = "option-btn";
        if (answered) {
          if (opt.origIdx === correctOrigIdx) cls += " correct";
          else if (opt.origIdx === ui.vibeChosenOrigIdx) cls += " wrong";
          else cls += " dimmed";
        }
        return `
          <button
            type="button"
            class="${cls}"
            data-vibe-pick="${opt.origIdx}"
            ${answered ? "disabled" : ""}
          >
            <span class="option-key">${keys[idx] || idx + 1}</span>
            <span>${esc(opt.text)}</span>
          </button>
        `;
      })
      .join("");

    let revealHtml = "";
    if (answered) {
      const hit = ui.vibeChosenOrigIdx === correctOrigIdx;
      const fb = `
        <div style="padding: 12px 15px; border-radius: var(--radius-md); margin-bottom: 16px; background: ${
          hit ? "var(--success-soft)" : "var(--danger-soft)"
        }; color: var(--ink-primary); font-size: 0.9rem;">
          <strong>${hit ? "🎯 語感直覺命中！" : "💡 氣場校準一下："}</strong>
          ${esc(card.scenario?.vibeWhy || "")}
        </div>
      `;
      revealHtml = renderHologramSection(card, {
        feedbackHtml: fb,
        showSrsButtons: true
      });
    }

    mount.innerHTML = `
      <article class="paper-card">
        <div class="card-topbar">
          <div class="tag-group">
            <span class="scene-tag">${esc(scene.name)}</span>
            <span class="context-tag">${esc(card.scenario?.contextTag || "真實語境")}</span>
            ${card.isCustom ? `<span class="tone-badge tone-dynamic">✨ AI 自建</span>` : ""}
          </div>

          <div style="display: flex; align-items: center; gap: 8px;">
            <button
              type="button"
              class="toggle-pill ${state.settings.blindAudio ? "on" : ""}"
              id="btn-toggle-blind-audio"
              title="開啟後先用耳朵聽整句語氣，文字會暫時柔焦隱藏"
            >
              🎧 先聽不看字 ${state.settings.blindAudio ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              class="icon-btn"
              id="btn-skip-vibe-card"
              title="換下一張語感卡"
            >
              換題 →
            </button>
          </div>
        </div>

        <div class="scenario-stage">
          <p class="scenario-sentence ${isBlurred ? "blurred" : ""}" id="vibe-sentence-text">
            ${renderHighlightedSentence(card.scenario?.sentence, card.scenario?.highlight)}
          </p>
          <div class="stage-controls">
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <button
                type="button"
                class="speak-btn"
                id="btn-speak-scenario"
                data-speak-text="${esc(card.scenario?.sentence || "")}"
              >
                🔊 聽整句真實語氣
              </button>
              ${
                isBlurred
                  ? `<button type="button" class="icon-btn" id="btn-peek-sentence">👁️ 偷看文字</button>`
                  : ""
              }
            </div>
            <span style="font-size: 0.76rem; color: var(--ink-muted);">
              快速鍵：1-4 作答・空白鍵朗讀
            </span>
          </div>
        </div>

        <p class="vibe-question-label">
          <span>直覺判斷：${esc(card.scenario?.vibeQuestion || "這句話的真實處境與氣場是什麼？")}</span>
        </p>

        <div class="options-stack">${optionsHtml}</div>

        ${revealHtml}
      </article>
    `;
  }

  // ==================== VIEW 1B: 經典翻面單字卡專區 (Classic Flashcards) ====================
  function stopFlashcardAutoplay() {
    if (ui.fc.autoplayTimer) {
      clearTimeout(ui.fc.autoplayTimer);
      ui.fc.autoplayTimer = null;
    }
    ui.fc.autoplay = false;
  }

  function getFilteredFlashcardPool() {
    return getAllCards().filter((c) => {
      if (ui.fc.scene !== "all" && c.scene !== ui.fc.scene) return false;
      const lv = ui.fc.level;
      if (lv === "600" || lv === "750" || lv === "860") {
        return String(c.level || "750") === lv;
      }
      if (lv === "unmastered") return state.srs[c.id]?.level !== "mastered";
      if (lv === "starred") return Boolean(state.starred[c.id]);
      if (lv === "custom") return Boolean(c.isCustom);
      return true;
    });
  }

  function rebuildFlashcardDeck(shouldShuffle) {
    const pool = getFilteredFlashcardPool();
    const ids = pool.map((c) => c.id);
    ui.fc.deckIds = shouldShuffle ? shuffleArray(ids) : ids;
    ui.fc.index = 0;
    ui.fc.flipped = false;
    ui.fc.showHint = false;
    ui.fc.spellInput = "";
    ui.fc.spellResult = null;
  }

  function getCurrentFlashcard() {
    const pool = getFilteredFlashcardPool();
    const poolSet = new Set(pool.map((c) => c.id));
    const validIds = ui.fc.deckIds.filter((id) => poolSet.has(id));
    if (validIds.length !== pool.length) {
      ui.fc.deckIds = pool.map((c) => c.id);
    } else {
      ui.fc.deckIds = validIds;
    }
    if (!ui.fc.deckIds.length) return null;
    if (ui.fc.index >= ui.fc.deckIds.length) ui.fc.index = 0;
    if (ui.fc.index < 0) ui.fc.index = ui.fc.deckIds.length - 1;
    return getCardById(ui.fc.deckIds[ui.fc.index]);
  }

  function stepFlashcard(delta) {
    if (!ui.fc.deckIds.length) return;
    ui.fc.index = (ui.fc.index + delta + ui.fc.deckIds.length) % ui.fc.deckIds.length;
    ui.fc.flipped = false;
    ui.fc.showHint = false;
    ui.fc.spellInput = "";
    ui.fc.spellResult = null;
    renderFlashcardsView();
    const card = getCurrentFlashcard();
    if (card && ui.fc.frontMode === "audio") {
      setTimeout(() => speakText(card.word), 80);
    }
  }

  function runAutoplayCycle() {
    if (!ui.fc.autoplay || ui.view !== "flashcards") {
      stopFlashcardAutoplay();
      return;
    }
    const card = getCurrentFlashcard();
    if (!card) {
      stopFlashcardAutoplay();
      renderFlashcardsView();
      return;
    }

    if (!ui.fc.flipped) {
      speakText(card.word);
      ui.fc.autoplayTimer = setTimeout(() => {
        if (!ui.fc.autoplay || ui.view !== "flashcards") return;
        ui.fc.flipped = true;
        renderFlashcardsView();
        if (card.scenario?.sentence) {
          speakText(card.scenario.sentence);
        }
        const waitMs = Math.min(5500, Math.max(2800, (card.scenario?.sentence?.length || 40) * 58));
        ui.fc.autoplayTimer = setTimeout(() => {
          if (!ui.fc.autoplay || ui.view !== "flashcards") return;
          stepFlashcard(1);
          runAutoplayCycle();
        }, waitMs);
      }, 2100);
    } else {
      stepFlashcard(1);
      ui.fc.autoplayTimer = setTimeout(runAutoplayCycle, 400);
    }
  }

  function renderFlashcardLevelFilters() {
    const mount = document.getElementById("fc-level-filters");
    if (!mount) return;
    const all = getAllCards();
    const c600 = all.filter((c) => String(c.level) === "600").length;
    const c750 = all.filter((c) => String(c.level || "750") === "750").length;
    const c860 = all.filter((c) => String(c.level) === "860").length;

    const tabs = [
      { id: "all", label: `全部字卡 (${all.length})` },
      { id: "600", label: `600+ 基礎必背 (${c600})` },
      { id: "750", label: `750+ 商務主力 (${c750})` },
      { id: "860", label: `860+ 金色高頻 (${c860})` },
      { id: "unmastered", label: "只刷未熟卡" },
      { id: "starred", label: "★ 已收藏" },
      { id: "custom", label: `✨ AI擴充 (${state.customCards.length})` }
    ];

    mount.innerHTML = tabs
      .map(
        (t) => `
        <button
          type="button"
          class="filter-chip ${ui.fc.level === t.id ? "active" : ""}"
          data-fc-level="${esc(t.id)}"
        >
          ${esc(t.label)}
        </button>`
      )
      .join("");
  }

  function renderFlashcardsView() {
    renderFlashcardLevelFilters();
    const mount = document.getElementById("fc-stage-mount");
    if (!mount) return;

    const card = getCurrentFlashcard();
    const total = ui.fc.deckIds.length;

    const toolbarHtml = `
      <div class="flashcard-toolbar">
        <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
          <select id="select-fc-scene" class="mini-select" style="height: 34px;" aria-label="字卡情境篩選">
            <option value="all" ${ui.fc.scene === "all" ? "selected" : ""}>全部 6 大情境</option>
            ${(window.VIBE_SCENES || [])
              .map(
                (s) =>
                  `<option value="${esc(s.id)}" ${ui.fc.scene === s.id ? "selected" : ""}>${esc(
                    s.short
                  )}</option>`
              )
              .join("")}
          </select>

          <select id="select-fc-front-mode" class="mini-select" style="height: 34px;" aria-label="字卡正面模式">
            <option value="en-zh" ${ui.fc.frontMode === "en-zh" ? "selected" : ""}>正面：看英文想中文</option>
            <option value="zh-en" ${ui.fc.frontMode === "zh-en" ? "selected" : ""}>正面：看中文回想／拼英文</option>
            <option value="audio" ${ui.fc.frontMode === "audio" ? "selected" : ""}>正面：🎧 純聽音辨字</option>
          </select>
        </div>

        <div style="display: flex; gap: 6px; flex-wrap: wrap; align-items: center;">
          <button type="button" class="icon-btn" id="btn-fc-shuffle" title="隨機打亂目前這組字卡順序">
            🔀 洗牌
          </button>
          <button
            type="button"
            class="icon-btn ${ui.fc.autoplay ? "autoplay-active" : ""}"
            id="btn-fc-autoplay"
            title="免動手通勤模式：自動唸單字 → 翻面唸例句 → 換下一張"
          >
            ${ui.fc.autoplay ? "⏸ 停止連播" : "🎧 通勤連播"}
          </button>
          <button
            type="button"
            class="icon-btn"
            data-jump-ai-expand="1"
            title="用 AI 自動擴充更多不重複新單字"
          >
            🚀 擴充新字
          </button>
        </div>
      </div>
    `;

    if (!card) {
      mount.innerHTML = `
        ${toolbarHtml}
        <div class="paper-card" style="text-align: center; padding: 40px 20px;">
          <p style="font-weight: 800; font-size: 1.05rem; margin: 0 0 8px 0;">此篩選分類目前沒有字卡</p>
          <p style="font-size: 0.88rem; color: var(--ink-secondary); margin: 0 0 18px 0;">
            ${
              ui.fc.level === "custom"
                ? "你還沒有生成過 AI 擴充單字包，點擊下方按鈕就能一鍵自動補進全新多益單字！"
                : "可以切換回「全部字卡」，或點「🚀 擴充新字」自動生成更多單字。"
            }
          </p>
          <div style="display: flex; justify-content: center; gap: 10px; flex-wrap: wrap;">
            <button type="button" class="secondary-btn" id="btn-fc-reset-filters">顯示全部 ${getAllCards().length} 張字卡</button>
            <button type="button" class="primary-btn" data-jump-ai-expand="1">🚀 去一鍵擴充新單字包</button>
          </div>
        </div>
      `;
      return;
    }

    const posText = card.pos || "核心詞";
    const zhDefText = card.zhDef || card.coreFeel;
    const lv = String(card.level || "750");
    const lvClass = lv === "600" ? "lv-600" : lv === "860" ? "lv-860" : "lv-750";
    const isStarred = Boolean(state.starred[card.id]);
    const srs = state.srs[card.id];
    const progressPct = total > 0 ? Math.round(((ui.fc.index + 1) / total) * 100) : 0;

    let cardInnerHtml = "";
    if (!ui.fc.flipped) {
      // FRONT OF CLASSIC FLASHCARD
      let centerContent = "";
      if (ui.fc.frontMode === "en-zh") {
        const hintChunk = card.chunks?.[0]?.en || "";
        centerContent = `
          <span class="fc-pos-pill">${esc(posText)}</span>
          <h2 class="fc-big-word">${esc(card.word)}</h2>
          ${card.phonetic ? `<span class="word-phonetic" style="font-size: 1.05rem;">${esc(card.phonetic)}</span>` : ""}
          <div style="display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; margin-top: 6px;">
            <button type="button" class="speak-btn" data-speak-text="${esc(card.word)}">🔊 聽發音</button>
            ${
              hintChunk
                ? `<button type="button" class="icon-btn" id="btn-fc-hint">
                    ${ui.fc.showHint ? `💡 ${esc(hintChunk)}` : "💡 搭配詞提示"}
                  </button>`
                : ""
            }
          </div>
        `;
      } else if (ui.fc.frontMode === "zh-en") {
        centerContent = `
          <span class="fc-pos-pill">${esc(posText)}</span>
          <h2 style="font-size: clamp(1.3rem, 3.2vw, 1.75rem); font-weight: 800; margin: 4px 0; max-width: 540px;">
            ${esc(zhDefText)}
          </h2>
          <p style="font-size: 0.86rem; color: var(--ink-secondary); margin: 0;">
            氣場提示：${esc(card.coreFeel)}
          </p>
          <div class="fc-spell-box" data-no-flip="1">
            <input
              type="text"
              id="input-fc-spell"
              class="text-input"
              style="height: 36px; font-size: 0.9rem;"
              placeholder="選用：試拼英文（首字母 ${esc(card.word.charAt(0))}...）"
              value="${esc(ui.fc.spellInput)}"
              autocomplete="off"
            />
            <button type="button" class="secondary-btn" id="btn-fc-check-spell" style="height: 36px; padding: 0 12px;">
              對答案
            </button>
          </div>
          ${
            ui.fc.spellResult === "ok"
              ? `<span style="color: var(--success); font-weight: 700; font-size: 0.85rem;">✅ 拼字完全正確！點卡片翻看完整家族與例句</span>`
              : ui.fc.spellResult === "miss"
              ? `<span style="color: var(--danger); font-weight: 700; font-size: 0.85rem;">差一點點！提示開頭是「${esc(
                  card.word.slice(0, 2)
                )}...」，或直接點卡片翻面</span>`
              : ""
          }
        `;
      } else {
        // Audio-only front
        centerContent = `
          <button
            type="button"
            class="big-listen-btn"
            data-speak-text="${esc(card.word)}"
            aria-label="播放單字發音"
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
            </svg>
          </button>
          <div style="display: flex; gap: 8px; align-items: center;">
            <span class="fc-pos-pill">${esc(posText)}</span>
            <button type="button" class="icon-btn" data-speak-slow="${esc(card.word)}">🐢 0.78x 慢速重聽</button>
          </div>
          <div class="fc-spell-box" data-no-flip="1">
            <input
              type="text"
              id="input-fc-spell"
              class="text-input"
              style="height: 36px; font-size: 0.9rem;"
              placeholder="選用：聽音試拼單字..."
              value="${esc(ui.fc.spellInput)}"
              autocomplete="off"
            />
            <button type="button" class="secondary-btn" id="btn-fc-check-spell" style="height: 36px; padding: 0 12px;">
              檢查
            </button>
          </div>
          ${
            ui.fc.spellResult === "ok"
              ? `<span style="color: var(--success); font-weight: 700; font-size: 0.85rem;">✅ 聽音拼字命中！</span>`
              : ui.fc.spellResult === "miss"
              ? `<span style="color: var(--danger); font-weight: 700; font-size: 0.85rem;">再聽一次，或直接點卡片翻看正解！</span>`
              : ""
          }
        `;
      }

      cardInnerHtml = `
        <div class="fc-front-center">${centerContent}</div>
        <div class="fc-flip-hint">
          點擊卡片任意處（或按空白鍵）翻看詞性家族、同義字與雙語例句 ↻
        </div>
      `;
    } else {
      // BACK OF CLASSIC FLASHCARD (Complete Traditional Dictionary + Vibe Bridge)
      cardInnerHtml = `
        <div class="fc-back-body">
          <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
            <div style="display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap;">
              <h2 style="font-size: clamp(1.65rem, 3.8vw, 2.2rem); font-weight: 800; margin: 0; letter-spacing: -0.02em;">
                ${esc(card.word)}
              </h2>
              ${card.phonetic ? `<span class="word-phonetic">${esc(card.phonetic)}</span>` : ""}
            </div>
            <button type="button" class="speak-btn" data-speak-text="${esc(card.word)}">🔊 單字發音</button>
          </div>

          <div class="fc-def-row">
            <span class="fc-pos-pill">${esc(posText)}</span>
            <p class="fc-zh-def">${esc(zhDefText)}</p>
          </div>

          <div class="fc-meta-grid">
            <div class="fc-meta-box">
              <div class="fc-meta-label">詞性變化家族 (Word Family)</div>
              <div class="fc-meta-val">${esc(card.family || `${card.word} (${posText})`)}</div>
            </div>
            <div class="fc-meta-box">
              <div class="fc-meta-label">多益常考同義換字 (Synonyms)</div>
              <div class="fc-meta-val">${esc(card.synonyms || card.nuance?.rival || "—")}</div>
            </div>
          </div>

          ${
            card.scenario?.sentence
              ? `
              <div class="fc-example-box">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
                  <p style="margin: 0 0 6px 0; font-weight: 700; font-size: 0.98rem; line-height: 1.5;">
                    ${renderHighlightedSentence(card.scenario.sentence, card.scenario.highlight)}
                  </p>
                  <button
                    type="button"
                    class="speak-btn"
                    style="padding: 4px 10px; font-size: 0.76rem; flex-shrink: 0;"
                    data-speak-text="${esc(card.scenario.sentence)}"
                  >
                    🔊 例句
                  </button>
                </div>
                <p style="margin: 0; font-size: 0.86rem; color: var(--ink-secondary);">
                  ${esc(card.scenario.translation || "")}
                </p>
              </div>
            `
              : ""
          }

          <div style="display: flex; gap: 7px; flex-wrap: wrap;">
            ${(card.chunks || [])
              .map(
                (ch) => `
                <button
                  type="button"
                  class="icon-btn"
                  style="height: auto; padding: 5px 10px; font-size: 0.8rem;"
                  data-speak-text="${esc(ch.en)}"
                >
                  🔊 <strong>${esc(ch.en)}</strong> <span style="color: var(--ink-muted);">${esc(ch.zh)}</span>
                </button>`
              )
              .join("")}
          </div>

          <div style="padding: 10px 13px; border-radius: var(--radius-sm); background: var(--brand-soft); font-size: 0.85rem; color: var(--ink-primary);">
            <strong>⚡ 語感畫面秒記：</strong>${esc(card.mentalImage)}
          </div>
        </div>

        <div class="fc-flip-hint" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
          <span>點擊卡片空白處翻回正面 ↺</span>
          <button type="button" class="icon-btn" style="height: 28px; font-size: 0.76rem;" data-jump-vibe="${esc(card.id)}">
            ⚡ 去情境盲測考這張 →
          </button>
        </div>
      `;
    }

    mount.innerHTML = `
      ${toolbarHtml}

      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; color: var(--ink-secondary); margin-bottom: 6px;">
        <span>第 <strong style="font-family: var(--font-mono);">${ui.fc.index + 1}</strong> / <strong style="font-family: var(--font-mono);">${total}</strong> 張字卡</span>
        <span>${
          !srs
            ? "狀態：尚未標記"
            : srs.level === "mastered"
            ? "狀態：⭕ 已記熟（排入長期複習）"
            : "狀態：🌱 複習強化中"
        }</span>
      </div>
      <div class="flashcard-progress-track">
        <div class="flashcard-progress-fill" style="width: ${progressPct}%;"></div>
      </div>

      <div class="fc-stage-wrapper">
        <article
          class="fc-card ${ui.fc.flipped ? "flipped" : ""}"
          id="fc-interactive-card"
          aria-label="點擊翻面單字卡"
        >
          <div class="card-topbar" style="margin-bottom: 6px;">
            <div class="tag-group">
              <span class="fc-level-pill ${lvClass}">TOEIC ${esc(lv)}+</span>
              <span class="scene-tag">${esc(getSceneMeta(card.scene).short)}</span>
              ${card.isCustom ? `<span class="tone-badge tone-dynamic">✨ AI 擴充</span>` : ""}
            </div>
            <button
              type="button"
              class="icon-btn bookmark-star ${isStarred ? "saved" : ""}"
              data-toggle-star="${esc(card.id)}"
            >
              ${isStarred ? "★ 已收藏" : "☆ 收藏"}
            </button>
          </div>

          ${cardInnerHtml}
        </article>
      </div>

      <div class="fc-actions-bar">
        <button type="button" class="secondary-btn" id="btn-fc-prev" title="快捷鍵：←">
          ← 上一張
        </button>
        <button type="button" class="fc-btn-unfamiliar" id="btn-fc-unfamiliar" title="快捷鍵：1（自動排入 SRS 近期複習）">
          ❌ 還不熟（稍後再刷）
        </button>
        <button type="button" class="fc-btn-familiar" id="btn-fc-familiar" title="快捷鍵：2（標為已熟記並換下一張）">
          ⭕ 記熟了！（下一張）
        </button>
        <button type="button" class="secondary-btn" id="btn-fc-next" title="快捷鍵：→">
          下一張 →
        </button>
      </div>
      <p style="text-align: center; font-size: 0.75rem; color: var(--ink-muted); margin: 10px 0 0 0;">
        支援手機左右滑動切卡 ｜ 電腦快捷鍵：空白鍵翻面・左右方向鍵切卡・數字 1 還不熟・數字 2 記熟了
      </p>
    `;
  }

  // ==================== VIEW 2: 語塊順口練 (Chunk Flow) ====================
  function pickNextChunkCard(prevId) {
    const all = getAllCards().filter((c) => c.chunkQuiz && Array.isArray(c.chunkQuiz.options));
    if (!all.length) return;
    const pool = all.length > 1 && prevId ? all.filter((c) => c.id !== prevId) : all;
    const card = pool[Math.floor(Math.random() * pool.length)];
    ui.chunkCurrentId = card.id;
    ui.chunkChosenIdx = null;

    if (ui.chunkMode === "collocation") {
      const ansIdx = Number(card.chunkQuiz.answer || 0);
      const opts = card.chunkQuiz.options.map((txt, idx) => ({
        text: txt,
        isCorrect: idx === ansIdx
      }));
      ui.chunkOptionsShuffled = shuffleArray(opts);
    } else {
      // Ear-Only Intuition Sprint
      const targetChunk = (card.chunks && card.chunks[0]) || {
        en: card.word,
        zh: card.coreFeel
      };
      ui.earAudioText = targetChunk.en;

      const others = shuffleArray(all.filter((c) => c.id !== card.id)).slice(0, 3);
      const opts = [
        {
          text: `${targetChunk.zh}（${card.coreFeel}）`,
          isCorrect: true,
          enChunk: targetChunk.en
        },
        ...others.map((o) => {
          const oc = (o.chunks && o.chunks[0]) || { en: o.word, zh: o.coreFeel };
          return {
            text: `${oc.zh}（${o.coreFeel}）`,
            isCorrect: false,
            enChunk: oc.en
          };
        })
      ];
      ui.chunkOptionsShuffled = shuffleArray(opts);
      setTimeout(() => speakText(ui.earAudioText), 120);
    }
  }

  function renderChunksView() {
    document.querySelectorAll("[data-chunk-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-chunk-mode") === ui.chunkMode);
    });

    const mount = document.getElementById("chunks-stage-mount");
    if (!mount) return;

    if (!ui.chunkCurrentId || !getCardById(ui.chunkCurrentId)) {
      pickNextChunkCard(null);
    }
    const card = getCardById(ui.chunkCurrentId);
    if (!card) return;

    const answered = ui.chunkChosenIdx !== null;
    const keys = ["A", "B", "C", "D"];

    const optionsHtml = ui.chunkOptionsShuffled
      .map((opt, idx) => {
        let cls = "option-btn";
        if (answered) {
          if (opt.isCorrect) cls += " correct";
          else if (idx === ui.chunkChosenIdx) cls += " wrong";
          else cls += " dimmed";
        }
        return `
          <button
            type="button"
            class="${cls}"
            data-chunk-pick="${idx}"
            ${answered ? "disabled" : ""}
          >
            <span class="option-key">${keys[idx] || idx + 1}</span>
            <span style="font-weight: 600;">${esc(opt.text)}</span>
          </button>
        `;
      })
      .join("");

    if (ui.chunkMode === "collocation") {
      const rightText =
        card.chunkQuiz.options[Number(card.chunkQuiz.answer || 0)] || card.word;
      const blankDisplay = answered
        ? `<span class="vibe-highlight">${esc(rightText)}</span>`
        : `<span style="display:inline-block; min-width: 120px; border-bottom: 2px solid var(--brand); text-align:center; color:var(--brand-ink); font-family:var(--font-mono);">________</span>`;
      const rawPrompt = esc(card.chunkQuiz.sentenceWithBlank || "").replace(
        /_{3,}/,
        blankDisplay
      );
      const completedSentence = String(card.chunkQuiz.sentenceWithBlank || "").replace(
        /_{3,}/,
        rightText
      );

      mount.innerHTML = `
        <article class="paper-card">
          <div class="card-topbar">
            <div class="tag-group">
              <span class="scene-tag">${esc(getSceneMeta(card.scene).name)}</span>
              <span class="context-tag">順口語塊配對</span>
            </div>
            <button type="button" class="icon-btn" id="btn-next-chunk">換一組 →</button>
          </div>

          <div class="scenario-stage">
            <p class="scenario-sentence">${rawPrompt}</p>
            <div class="stage-controls">
              <button
                type="button"
                class="speak-btn"
                data-speak-text="${esc(answered ? completedSentence : card.scenario?.sentence || card.word)}"
              >
                🔊 ${answered ? "再聽一次完整順口句" : "聽同字情境參考音"}
              </button>
            </div>
          </div>

          <p class="vibe-question-label">哪一組才是母語者真正順口講出來的自然搭檔（避開中式直譯）？</p>
          <div class="options-stack">${optionsHtml}</div>

          ${
            answered
              ? `
              <div class="vibe-reveal">
                <div style="padding: 13px 16px; border-radius: var(--radius-md); background: var(--brand-soft); margin-bottom: 16px; font-size: 0.9rem;">
                  <strong>🗣️ 耳朵記住這串聲音：</strong> ${esc(card.chunkQuiz.note || "")}
                </div>

                <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 12px;">
                  <div>
                    <strong style="font-size: 1.2rem;">${esc(card.word)}</strong>
                    <span style="color: var(--ink-secondary); font-size: 0.9rem; margin-left: 8px;">${esc(card.coreFeel)}</span>
                  </div>
                  <div style="display: flex; gap: 8px;">
                    <button type="button" class="secondary-btn" data-open-word-modal="${esc(card.id)}">看完整全息卡</button>
                    <button type="button" class="primary-btn" id="btn-next-chunk-after">下一組順口練 →</button>
                  </div>
                </div>

                <div class="chunks-list">
                  ${(card.chunks || [])
                    .map(
                      (ch) => `
                      <button type="button" class="chunk-item" data-speak-text="${esc(ch.en)}">
                        <div>
                          <div class="chunk-en">${esc(ch.en)}</div>
                          <div class="chunk-zh">${esc(ch.zh)}</div>
                        </div>
                        <span class="chunk-play-icon">🔊 點擊跟讀</span>
                      </button>`
                    )
                    .join("")}
                </div>
              </div>
            `
              : ""
          }
        </article>
      `;
    } else {
      // Ear-only mode
      mount.innerHTML = `
        <article class="paper-card">
          <div class="card-topbar">
            <div class="tag-group">
              <span class="scene-tag">純聽覺直覺</span>
              <span class="context-tag">不看字母直接抓畫面</span>
            </div>
            <button type="button" class="icon-btn" id="btn-next-chunk">換一題 →</button>
          </div>

          <div class="ear-stage">
            <button
              type="button"
              class="big-listen-btn"
              id="btn-ear-main-play"
              data-speak-text="${esc(ui.earAudioText)}"
              aria-label="播放語塊發音"
            >
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
              </svg>
            </button>
            <div style="font-weight: 700; font-size: 0.96rem; margin-bottom: 6px;">
              ${answered ? `<span style="font-size: 1.25rem; color: var(--brand-ink);">${esc(ui.earAudioText)}</span>` : "點擊上方圓鈕聽聲音語塊"}
            </div>
            <button
              type="button"
              class="icon-btn"
              id="btn-ear-slow-play"
              data-speak-slow="${esc(ui.earAudioText)}"
            >
              🐢 0.78x 慢速清晰重聽
            </button>
          </div>

          <p class="vibe-question-label">剛才聽到的這串聲音，老外是在表達哪個畫面？</p>
          <div class="options-stack">${optionsHtml}</div>

          ${
            answered
              ? `
              <div class="vibe-reveal">
                <div class="mental-image-box">
                  <p class="section-micro-title">${esc(card.word)} ${esc(card.phonetic || "")}</p>
                  <p class="mental-image-text">${esc(card.mentalImage)}</p>
                </div>
                <div style="display: flex; justify-content: flex-end; gap: 8px;">
                  <button type="button" class="secondary-btn" data-open-word-modal="${esc(card.id)}">展開全息卡</button>
                  <button type="button" class="primary-btn" id="btn-next-chunk-after">下一題盲聽 →</button>
                </div>
              </div>
            `
              : ""
          }
        </article>
      `;
    }
  }

  // ==================== VIEW 3: 語氣座標圖 & 字庫 (Vibe Atlas) ====================
  function getFilteredAtlasCards() {
    const q = ui.atlasSearch.trim().toLowerCase();
    return getAllCards().filter((card) => {
      if (ui.atlasScene !== "all" && card.scene !== ui.atlasScene) return false;
      if (ui.atlasLevelFilter !== "all" && String(card.level || "750") !== ui.atlasLevelFilter) {
        return false;
      }

      const srs = state.srs[card.id];
      if (ui.atlasStatusFilter === "starred" && !state.starred[card.id]) return false;
      if (ui.atlasStatusFilter === "unseen" && srs) return false;
      if (ui.atlasStatusFilter === "learning" && (!srs || srs.level === "mastered")) return false;
      if (ui.atlasStatusFilter === "mastered" && srs?.level !== "mastered") return false;
      if (ui.atlasStatusFilter === "custom" && !card.isCustom) return false;

      if (!q) return true;
      const haystack = [
        card.word,
        card.pos || "",
        card.zhDef || "",
        card.family || "",
        card.synonyms || "",
        card.coreFeel,
        card.mentalImage,
        ...(card.hotspots || []),
        ...(card.chunks || []).map((c) => `${c.en} ${c.zh}`)
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderAtlasView() {
    const sceneMount = document.getElementById("atlas-scene-filters");
    if (sceneMount) {
      const tabs = [
        { id: "all", label: `全部 (${getAllCards().length})` },
        ...(window.VIBE_SCENES || []).map((s) => ({
          id: s.id,
          label: s.short
        }))
      ];
      sceneMount.innerHTML = tabs
        .map(
          (t) => `
          <button
            type="button"
            class="filter-chip ${ui.atlasScene === t.id ? "active" : ""}"
            data-atlas-scene="${esc(t.id)}"
          >
            ${esc(t.label)}
          </button>`
        )
        .join("");
    }

    const cards = getFilteredAtlasCards();
    if (cards.length && !cards.some((c) => c.id === ui.atlasSelectedId)) {
      ui.atlasSelectedId = cards[0].id;
    }

    // Render 2D Coordinate Dots with subtle collision-avoidance offset
    const dotsMount = document.getElementById("vibe-map-dots");
    if (dotsMount) {
      const usedCoords = {};
      dotsMount.innerHTML = cards
        .map((c) => {
          let x = 8 + (clamp(c.formality, 0, 100) / 100) * 84;
          let y = 13 + (clamp(c.firmness, 0, 100) / 100) * 73;
          const key = `${Math.round(x / 3)}_${Math.round(y / 3)}`;
          const count = usedCoords[key] || 0;
          usedCoords[key] = count + 1;
          if (count > 0) {
            const angle = count * 2.2;
            x = clamp(x + Math.cos(angle) * 2.6, 7, 93);
            y = clamp(y + Math.sin(angle) * 2.4, 12, 87);
          }
          const dotClass =
            c.polarity === "positive"
              ? "dot-positive"
              : c.polarity === "caution"
              ? "dot-caution"
              : c.polarity === "tactful"
              ? "dot-tactful"
              : "dot-dynamic";
          const selected = c.id === ui.atlasSelectedId ? "selected" : "";
          return `
            <button
              type="button"
              class="map-dot ${dotClass} ${selected}"
              style="left: ${x}%; bottom: ${y}%;"
              data-map-select="${esc(c.id)}"
              title="${esc(c.word)} — ${esc(c.coreFeel)}"
              aria-label="${esc(c.word)}"
            ></button>
          `;
        })
        .join("");
    }

    // Render Inspector
    const inspector = document.getElementById("atlas-inspector-mount");
    if (inspector) {
      const sel = getCardById(ui.atlasSelectedId) || cards[0];
      if (!sel) {
        inspector.innerHTML = `<p style="color: var(--ink-muted); margin: auto;">沒有符合篩選條件的語感卡</p>`;
      } else {
        const pol = getPolarityMeta(sel.polarity);
        inspector.innerHTML = `
          <div>
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px;">
              <div>
                <span class="tone-badge ${pol.toneClass}">${esc(pol.label)}</span>
                <span class="scene-tag" style="margin-left: 4px;">${esc(getSceneMeta(sel.scene).short)}</span>
              </div>
              <span style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--ink-muted);">
                正式 ${sel.formality}% · 強硬 ${sel.firmness}%
              </span>
            </div>

            <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 6px;">
              <div>
                <h3 style="font-size: 1.55rem; font-weight: 800; margin: 0; display: inline;">${esc(sel.word)}</h3>
                <span class="word-phonetic" style="margin-left: 6px;">${esc(sel.phonetic || "")}</span>
              </div>
              <button type="button" class="speak-btn" data-speak-text="${esc(sel.word)}">🔊 發音</button>
            </div>

            <div class="core-feel-banner" style="margin-bottom: 10px;">${esc(sel.coreFeel)}</div>
            <p style="font-size: 0.88rem; color: var(--ink-secondary); margin: 0 0 12px 0; line-height: 1.6;">
              ${esc(sel.mentalImage)}
            </p>

            <div class="chunks-list" style="margin-bottom: 14px;">
              ${(sel.chunks || [])
                .slice(0, 2)
                .map(
                  (ch) => `
                  <button type="button" class="chunk-item" style="padding: 8px 11px;" data-speak-text="${esc(ch.en)}">
                    <div>
                      <div class="chunk-en" style="font-size: 0.88rem;">${esc(ch.en)}</div>
                      <div class="chunk-zh" style="font-size: 0.78rem;">${esc(ch.zh)}</div>
                    </div>
                    <span class="chunk-play-icon">🔊</span>
                  </button>`
                )
                .join("")}
            </div>
          </div>

          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button type="button" class="secondary-btn" style="flex: 1;" data-open-word-modal="${esc(sel.id)}">
              全息詳解
            </button>
            <button type="button" class="primary-btn" style="flex: 1;" data-jump-vibe="${esc(sel.id)}">
              去盲測這張 →
            </button>
          </div>
        `;
      }
    }

    // Render Card Grid
    const grid = document.getElementById("atlas-deck-grid");
    if (grid) {
      if (!cards.length) {
        grid.innerHTML = `
          <div class="paper-card" style="grid-column: 1 / -1; text-align: center;">
            找不到符合「${esc(ui.atlasSearch)}」的語感卡。想直接用 AI 生成這張字嗎？點上方「微差 &amp; AI 造卡」即可一鍵打造！
          </div>
        `;
      } else {
        grid.innerHTML = cards
          .map((c) => {
            const pol = getPolarityMeta(c.polarity);
            const srs = state.srs[c.id];
            const statusText = !srs
              ? "未練"
              : srs.level === "mastered"
              ? "⚡ 已內化"
              : "🌱 養成中";
            return `
              <button type="button" class="deck-card" data-open-word-modal="${esc(c.id)}">
                <div class="deck-card-top">
                  <span class="deck-word">${esc(c.word)} ${state.starred[c.id] ? "★" : ""}</span>
                  <span class="tone-badge ${pol.toneClass}">${esc(pol.label)}</span>
                </div>
                <div class="deck-feel">${esc(c.coreFeel)}</div>
                <div style="display: flex; justify-content: space-between; align-items: center; width: 100%; margin-top: auto; padding-top: 6px;">
                  <span class="deck-chunk-preview">${esc(c.chunks?.[0]?.en || "")}</span>
                  <span style="font-size: 0.73rem; color: var(--ink-muted); font-weight: 600;">${statusText}</span>
                </div>
              </button>
            `;
          })
          .join("");
      }
    }
  }

  // ==================== VIEW 4: SRS 智慧記憶曲線複習 ====================
  function startSrsSession(mode) {
    const all = getAllCards();
    let targets = [];
    if (mode === "due") {
      targets = getDueCards();
    } else {
      // Weakest or unseen 10 cards
      const learning = all.filter((c) => state.srs[c.id] && state.srs[c.id].level !== "mastered");
      const unseen = all.filter((c) => !state.srs[c.id]);
      targets = shuffleArray([...learning, ...unseen]).slice(0, 10);
      if (!targets.length) targets = shuffleArray(all).slice(0, 10);
    }
    if (!targets.length) return;

    ui.srsSession = {
      active: true,
      queue: targets.map((c, idx) => ({
        cardId: c.id,
        format: idx % 2 === 1 && c.chunkQuiz ? "chunk" : "vibe"
      })),
      index: 0,
      optionsShuffled: [],
      chosenIdx: null
    };
    prepareCurrentSrsStep();
    renderSrsView();
  }

  function prepareCurrentSrsStep() {
    const sess = ui.srsSession;
    const item = sess.queue[sess.index];
    if (!item) return;
    const card = getCardById(item.cardId);
    if (!card) return;
    sess.chosenIdx = null;
    if (item.format === "chunk" && card.chunkQuiz) {
      const ans = Number(card.chunkQuiz.answer || 0);
      sess.optionsShuffled = shuffleArray(
        card.chunkQuiz.options.map((t, idx) => ({ text: t, isCorrect: idx === ans }))
      );
    } else {
      const ans = Number(card.scenario?.vibeAnswer || 0);
      sess.optionsShuffled = shuffleArray(
        (card.scenario?.vibeOptions || []).map((t, idx) => ({ text: t, isCorrect: idx === ans }))
      );
    }
  }

  function renderSrsView() {
    const mount = document.getElementById("srs-view-mount");
    if (!mount) return;

    if (ui.srsSession.active) {
      const sess = ui.srsSession;
      if (sess.index >= sess.queue.length) {
        mount.innerHTML = `
          <div class="paper-card" style="text-align: center; padding: 38px 24px;">
            <h2 style="font-size: 1.5rem; font-weight: 800; margin: 0 0 10px 0;">今日語感喚醒完成！</h2>
            <p style="color: var(--ink-secondary); margin: 0 0 22px 0;">
              你剛完成了 ${sess.queue.length} 張記憶曲線雙模複習，大腦對這些聲音與情境的直覺又更穩固了一層。
            </p>
            <button type="button" class="primary-btn" id="btn-finish-srs-session">返回記憶曲線總覽</button>
          </div>
        `;
        return;
      }

      const step = sess.queue[sess.index];
      const card = getCardById(step.cardId);
      const answered = sess.chosenIdx !== null;
      const keys = ["A", "B", "C", "D"];

      const promptBox =
        step.format === "chunk"
          ? `
            <div class="scenario-stage">
              <p class="scenario-sentence">${esc(card.chunkQuiz.sentenceWithBlank)}</p>
            </div>
            <p class="vibe-question-label">記憶喚醒（順口語塊）：選出最道地順口的英文搭檔</p>
          `
          : `
            <div class="scenario-stage">
              <p class="scenario-sentence">${renderHighlightedSentence(
                card.scenario?.sentence,
                card.scenario?.highlight
              )}</p>
              <button type="button" class="speak-btn" data-speak-text="${esc(card.scenario?.sentence || "")}">
                🔊 聽整句語氣
              </button>
            </div>
            <p class="vibe-question-label">記憶喚醒（情境氣場）：${esc(card.scenario?.vibeQuestion || "")}</p>
          `;

      const optsHtml = sess.optionsShuffled
        .map((opt, idx) => {
          let cls = "option-btn";
          if (answered) {
            if (opt.isCorrect) cls += " correct";
            else if (idx === sess.chosenIdx) cls += " wrong";
            else cls += " dimmed";
          }
          return `
            <button type="button" class="${cls}" data-srs-step-pick="${idx}" ${answered ? "disabled" : ""}>
              <span class="option-key">${keys[idx]}</span>
              <span>${esc(opt.text)}</span>
            </button>
          `;
        })
        .join("");

      mount.innerHTML = `
        <article class="paper-card">
          <div class="card-topbar">
            <span class="scene-tag">SRS 記憶喚醒 ${sess.index + 1} / ${sess.queue.length}</span>
            <button type="button" class="icon-btn" id="btn-exit-srs-session">結束本次複習</button>
          </div>
          ${promptBox}
          <div class="options-stack">${optsHtml}</div>
          ${
            answered
              ? renderHologramSection(card, {
                  showSrsButtons: true
                })
              : ""
          }
        </article>
      `;
      return;
    }

    // Overview state
    const all = getAllCards();
    const dueCards = getDueCards();
    const learningCount = all.filter(
      (c) => state.srs[c.id] && state.srs[c.id].level !== "mastered"
    ).length;
    const masteredCount = all.filter((c) => state.srs[c.id]?.level === "mastered").length;

    const scheduledCards = all
      .filter((c) => state.srs[c.id])
      .sort((a, b) => (state.srs[a.id].dueAt || 0) - (state.srs[b.id].dueAt || 0))
      .slice(0, 12);

    mount.innerHTML = `
      <div class="srs-hero-stats">
        <div class="stat-tile">
          <div class="stat-tile-num" style="color: var(--terracotta);">${dueCards.length}</div>
          <div class="stat-tile-label">現在待喚醒語感</div>
        </div>
        <div class="stat-tile">
          <div class="stat-tile-num" style="color: var(--ochre);">${learningCount}</div>
          <div class="stat-tile-label">微弱記憶養成中</div>
        </div>
        <div class="stat-tile">
          <div class="stat-tile-num" style="color: var(--brand-ink);">${masteredCount}</div>
          <div class="stat-tile-label">已內化母語直覺</div>
        </div>
        <div class="stat-tile">
          <div class="stat-tile-num">${all.length}</div>
          <div class="stat-tile-label">全息字庫總數</div>
        </div>
      </div>

      <div class="paper-card" style="margin-bottom: 20px;">
        <h2 style="font-size: 1.2rem; font-weight: 800; margin: 0 0 8px 0;">
          免費完整 SM-2 智慧間隔重複（無任何付費牆）
        </h2>
        <p style="font-size: 0.9rem; color: var(--ink-secondary); margin: 0 0 18px 0;">
          系統會根據你每次對單字畫面的熟悉度（1 分鐘 → 12 小時 → 3 天 → 7 天以上），在記憶快要模糊的那一刻自動排程喚醒，並交替出「情境盲測」與「語塊順口題」防止死背位置。
        </p>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          ${
            dueCards.length > 0
              ? `<button type="button" class="primary-btn" id="btn-start-due-srs">
                  開始今日到期喚醒（${dueCards.length} 張）
                </button>`
              : ""
          }
          <button type="button" class="secondary-btn" id="btn-start-boost-srs">
            ${dueCards.length > 0 ? "額外抽 10 張強化微弱／新字" : "目前無到期卡・抽 10 張新字／微弱字熱身 →"}
          </button>
        </div>
      </div>

      ${
        scheduledCards.length
          ? `
          <div class="paper-card">
            <h3 style="font-size: 1rem; font-weight: 800; margin: 0 0 12px 0;">近期記憶排程佇列</h3>
            <div class="chunks-list">
              ${scheduledCards
                .map((c) => {
                  const s = state.srs[c.id];
                  const isDue = s.dueAt <= Date.now();
                  return `
                    <button type="button" class="chunk-item" data-open-word-modal="${esc(c.id)}">
                      <div>
                        <span class="chunk-en">${esc(c.word)}</span>
                        <span class="chunk-zh" style="margin-left: 8px;">${esc(c.coreFeel)}</span>
                      </div>
                      <span style="font-family: var(--font-mono); font-size: 0.78rem; font-weight: 700; color: ${
                        isDue ? "var(--terracotta)" : "var(--ink-muted)"
                      };">
                        ${formatRelativeDue(s.dueAt)}
                      </span>
                    </button>
                  `;
                })
                .join("")}
            </div>
          </div>
        `
          : ""
      }
    `;
  }

  // ==================== Gemini API Helper with Live Discovery & Fallback ====================
  function extractJsonBlock(rawText) {
    const cleaned = String(rawText || "")
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();
    try {
      return JSON.parse(cleaned);
    } catch (_) {
      const firstBrace = cleaned.search(/[\[{]/);
      const lastBrace = Math.max(cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]"));
      if (firstBrace >= 0 && lastBrace > firstBrace) {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
      }
      throw new Error("AI 回傳格式無法解析為 JSON，請再試一次");
    }
  }

  function ensureModelOption(modelId, labelText) {
    const sel = document.getElementById("select-gemini-model");
    if (!sel || !modelId) return;
    const exists = Array.from(sel.options).some((opt) => opt.value === modelId);
    if (!exists) {
      const opt = document.createElement("option");
      opt.value = modelId;
      opt.textContent = labelText || modelId;
      sel.insertBefore(opt, sel.firstChild);
    }
  }

  async function callGeminiWithFallback(apiKey, requestedModel, bodyObj) {
    const primary = normalizeModelId(requestedModel);
    const sendReq = async (m) => {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          m
        )}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bodyObj)
        }
      );
      const payload = await resp.json().catch(() => ({}));
      return { ok: resp.ok, status: resp.status, payload };
    };

    const first = await sendReq(primary);
    if (first.ok) {
      return { data: first.payload, usedModel: primary };
    }

    const errMsg = first.payload?.error?.message || `HTTP ${first.status}`;
    const suggestedMatch = errMsg.match(/use\s+models\/([a-zA-Z0-9._-]+)/i);
    let fallback = suggestedMatch ? suggestedMatch[1] : null;
    if (!fallback && /no longer available|not found|deprecated|not supported/i.test(errMsg)) {
      if (primary !== DEFAULT_GEMINI_MODEL) fallback = DEFAULT_GEMINI_MODEL;
    }

    if (fallback && fallback !== primary) {
      const second = await sendReq(fallback);
      if (second.ok) {
        state.settings.model = fallback;
        saveState();
        ensureModelOption(fallback, `${fallback}（自動切換可用模型）`);
        return { data: second.payload, usedModel: fallback };
      }
    }

    throw new Error(errMsg);
  }

  // ==================== VIEW 5: 微差實驗室 & AI 造卡工廠 ====================
  function matchOfflineWordsInText(rawText) {
    const tokens = String(rawText || "")
      .toLowerCase()
      .match(/[a-z]{3,}/g);
    if (!tokens || !tokens.length) return [];
    const tokenSet = new Set(tokens);

    return getAllCards().filter((c) => {
      const w = c.word.toLowerCase().trim();
      if (tokenSet.has(w)) return true;
      // Basic stem inflection checks (-s, -es, -ed, -d, -ing, -y -> -ies/-ied)
      const variants = [
        `${w}s`,
        `${w}es`,
        `${w}d`,
        `${w}ed`,
        `${w}ing`,
        w.endsWith("e") ? `${w.slice(0, -1)}ing` : "",
        w.endsWith("y") ? `${w.slice(0, -1)}ies` : "",
        w.endsWith("y") ? `${w.slice(0, -1)}ied` : ""
      ].filter(Boolean);
      return variants.some((v) => tokenSet.has(v));
    });
  }

  function normalizeDualAiCard(item, idx) {
    if (!item || !item.word) return null;
    const validScenes = new Set(["negotiation", "email", "crisis", "finance", "travel", "project"]);
    const validPols = new Set(["positive", "caution", "tactful", "dynamic"]);
    const validLevels = new Set(["600", "750", "860"]);
    const lv = String(item.level || "750").replace(/\D/g, "");
    const cleanWord = String(item.word).trim();

    return {
      id: `v_ai_${Date.now()}_${idx}_${Math.floor(Math.random() * 1000)}`,
      isCustom: true,
      word: cleanWord,
      phonetic: String(item.phonetic || ""),
      pos: String(item.pos || "v. / n."),
      zhDef: String(item.zhDef || item.coreFeel || "多益核心詞彙"),
      level: validLevels.has(lv) ? lv : "750",
      family: String(item.family || cleanWord),
      synonyms: String(item.synonyms || item.nuance?.rival || ""),
      scene: validScenes.has(item.scene) ? item.scene : "email",
      polarity: validPols.has(item.polarity) ? item.polarity : "dynamic",
      formality: clamp(item.formality ?? 74, 5, 95),
      firmness: clamp(item.firmness ?? 54, 5, 95),
      coreFeel: String(item.coreFeel || item.zhDef || "核心職場語感"),
      mentalImage: String(item.mentalImage || item.coreFeel || ""),
      hotspots: Array.isArray(item.hotspots) ? item.hotspots.slice(0, 3) : ["商務實戰"],
      scenario: {
        contextTag: item.scenario?.contextTag || "職場實戰",
        sentence: item.scenario?.sentence || cleanWord,
        highlight: item.scenario?.highlight || cleanWord,
        translation: item.scenario?.translation || "",
        vibeQuestion: item.scenario?.vibeQuestion || "讀完這句話，當下的真實處境與訊息是什麼？",
        vibeOptions:
          Array.isArray(item.scenario?.vibeOptions) && item.scenario.vibeOptions.length >= 2
            ? item.scenario.vibeOptions.slice(0, 4)
            : ["正面推進合作與權益", "嚴詞拒絕要求", "單純系統故障通知", "取消原先所有計畫"],
        vibeAnswer: Number(item.scenario?.vibeAnswer || 0),
        vibeWhy: item.scenario?.vibeWhy || ""
      },
      chunks:
        Array.isArray(item.chunks) && item.chunks.length
          ? item.chunks.slice(0, 3)
          : [{ en: cleanWord, zh: String(item.zhDef || item.coreFeel || "") }],
      chunkQuiz:
        item.chunkQuiz && Array.isArray(item.chunkQuiz.options)
          ? {
              sentenceWithBlank: item.chunkQuiz.sentenceWithBlank || `Let's ________ right away.`,
              options: item.chunkQuiz.options.slice(0, 4),
              answer: Number(item.chunkQuiz.answer || 0),
              note: item.chunkQuiz.note || ""
            }
          : null,
      nuance: {
        rival: item.nuance?.rival || "近似字",
        diff: item.nuance?.diff || ""
      }
    };
  }

  function renderCoachView() {
    document.querySelectorAll("[data-coach-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-coach-tab") === ui.coachTab);
    });

    const mount = document.getElementById("coach-stage-mount");
    if (!mount) return;

    const hasKey = Boolean(getApiKey());

    if (ui.coachTab === "expand") {
      const all = getAllCards();
      const builtInCount = (window.VIBE_CARDS || []).length;
      const customCount = state.customCards.length;

      const recentPackHtml =
        ui.lastExpandedPack && ui.lastExpandedPack.length
          ? `
            <div class="paper-card" style="margin-top: 18px;">
              <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 14px;">
                <h3 style="font-size: 1.05rem; font-weight: 800; margin: 0;">
                  🎉 剛擴充進字庫的 ${ui.lastExpandedPack.length} 張雙模新單字：
                </h3>
                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                  <button type="button" class="secondary-btn" id="btn-study-pack-fc">
                    🗂️ 去「經典字卡」刷這批新字
                  </button>
                  <button type="button" class="primary-btn" data-jump-vibe="${esc(ui.lastExpandedPack[0].id)}">
                    ⚡ 去「情境盲測」考這批新字
                  </button>
                </div>
              </div>
              <div class="deck-grid">
                ${ui.lastExpandedPack
                  .map(
                    (c) => `
                    <button type="button" class="deck-card" data-open-word-modal="${esc(c.id)}">
                      <div class="deck-card-top">
                        <span class="deck-word">${esc(c.word)}</span>
                        <span class="fc-pos-pill">${esc(c.pos || "")}</span>
                      </div>
                      <div style="font-weight: 700; font-size: 0.88rem;">${esc(c.zhDef || "")}</div>
                      <div class="deck-feel">⚡ ${esc(c.coreFeel)}</div>
                    </button>`
                  )
                  .join("")}
              </div>
            </div>
          `
          : "";

      mount.innerHTML = `
        <div class="paper-card">
          <div style="display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 8px; margin-bottom: 10px;">
            <h2 style="font-size: 1.22rem; font-weight: 800; margin: 0;">
              🚀 AI 無限自動擴充多益新單字包
            </h2>
            <span style="font-size: 0.8rem; font-weight: 700; color: var(--brand-ink);">
              目前總字庫：${all.length} 字（內建 ${builtInCount} + 已擴充 ${customCount}）
            </span>
          </div>

          <p style="font-size: 0.9rem; color: var(--ink-secondary); margin: 0 0 18px 0;">
            不用自己想單字！選好你想衝刺的多益分數級距與情境，AI 會<strong>自動比對並避開你字庫裡已有的 ${all.length} 個單字</strong>，一次幫你補進 <strong>5 張全新雙模單字卡</strong>（同時包含「傳統詞性、標準中譯、詞性家族、同義換字」與「老外腦中畫面、2D 座標、順口語塊」），永久存入本機！
          </p>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin-bottom: 16px;">
            <div class="form-field" style="margin-bottom: 0;">
              <label class="form-label" for="select-expand-level">目標多益分數級距</label>
              <select id="select-expand-level" class="text-input">
                <option value="auto">🎯 智慧適性推薦（優先補強弱點與高頻核心）</option>
                <option value="600">🟢 600+ 基礎核心必背字</option>
                <option value="750">🔵 750+ 商務實戰主力字</option>
                <option value="860">🟡 860+ 金色證書高分殺手字</option>
              </select>
            </div>

            <div class="form-field" style="margin-bottom: 0;">
              <label class="form-label" for="select-expand-scene">指定職場與生活情境</label>
              <select id="select-expand-scene" class="text-input">
                <option value="all">全部六大情境均衡出字</option>
                ${(window.VIBE_SCENES || [])
                  .map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`)
                  .join("")}
              </select>
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
            <button type="button" class="primary-btn" id="btn-ai-expand-pack">
              🚀 一鍵自動擴充 +5 張全新多益單字
            </button>
            <span style="font-size: 0.8rem; color: var(--ink-muted);">
              ${hasKey ? "🟢 已連結個人 Gemini API Key，可無限免費擴充" : "⚪ 點擊後貼上免費 Gemini API Key 即可無限擴充字庫"}
            </span>
          </div>

          <div id="expand-pack-status" style="font-size: 0.85rem; color: var(--ink-secondary); margin-top: 12px;"></div>
        </div>

        ${recentPackHtml}
      `;
    } else if (ui.coachTab === "nuance") {
      const allBattles = [...state.customNuances, ...(window.NUANCE_PRESETS || [])];
      mount.innerHTML = `
        <div class="paper-card" style="margin-bottom: 20px;">
          <div style="display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 8px; margin-bottom: 8px;">
            <h2 style="font-size: 1.15rem; font-weight: 800; margin: 0;">AI 任意易混淆字「微差對決」生成器</h2>
            <span style="font-size: 0.78rem; color: var(--ink-muted);">
              ${hasKey ? "🟢 已連結 Gemini 金鑰" : "⚪ 未填金鑰亦可免費暢讀下方 6 組經典對決"}
            </span>
          </div>
          <p style="font-size: 0.86rem; color: var(--ink-secondary); margin: 0 0 14px 0;">
            輸入兩個常讓你猶豫的英文單字（例如 <code>ensure</code> vs <code>assure</code>、<code>client</code> vs <code>customer</code>），不用死板文法術語，直接用「腦中畫面＋講錯會鬧什麼笑話」幫你秒分清楚！
          </p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <input type="text" id="input-nuance-a" class="text-input" style="flex: 1; min-width: 130px;" placeholder="單字 A（例：ensure）" />
            <input type="text" id="input-nuance-b" class="text-input" style="flex: 1; min-width: 130px;" placeholder="單字 B（例：assure）" />
            <button type="button" class="primary-btn" id="btn-generate-nuance">
              ✨ 生成微差對決
            </button>
          </div>
          <div id="nuance-gen-status" style="font-size: 0.83rem; color: var(--ink-secondary); margin-top: 8px;"></div>
        </div>

        <div style="display: grid; gap: 16px;">
          ${allBattles
            .map(
              (b) => `
              <article class="paper-card">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px;">
                  <span class="tone-badge tone-tactful">${esc(b.pair)}</span>
                  ${b.isCustom ? `<span class="scene-tag">✨ AI 自建對決</span>` : `<span class="scene-tag">多益必考微差</span>`}
                </div>
                <h3 style="font-size: 1.16rem; font-weight: 800; margin: 4px 0 6px 0;">${esc(b.title)}</h3>
                <p style="font-size: 0.9rem; color: var(--ink-secondary); margin: 0;">${esc(b.summary)}</p>

                <div class="nuance-vs-grid">
                  <div class="nuance-fighter">
                    <h4 class="fighter-word">
                      <span>${esc(b.left.word)}</span>
                      <button type="button" class="speak-btn" style="padding: 4px 10px; font-size: 0.76rem;" data-speak-text="${esc(b.left.rightSay)}">🔊 聽例句</button>
                    </h4>
                    <p style="font-size: 0.88rem; margin: 0;">${esc(b.left.image)}</p>
                    <div class="fighter-say">${esc(b.left.rightSay)}</div>
                    <p class="fighter-joke">💡 ${esc(b.left.wrongJoke)}</p>
                  </div>

                  <div class="nuance-fighter">
                    <h4 class="fighter-word">
                      <span>${esc(b.right.word)}</span>
                      <button type="button" class="speak-btn" style="padding: 4px 10px; font-size: 0.76rem;" data-speak-text="${esc(b.right.rightSay)}">🔊 聽例句</button>
                    </h4>
                    <p style="font-size: 0.88rem; margin: 0;">${esc(b.right.image)}</p>
                    <div class="fighter-say">${esc(b.right.rightSay)}</div>
                    <p class="fighter-joke">💡 ${esc(b.right.wrongJoke)}</p>
                  </div>
                </div>

                <div class="core-feel-banner" style="margin-bottom: 0;">
                  ⚡ 一秒直覺口訣：${esc(b.quickRule)}
                </div>
              </article>
            `
            )
            .join("")}
        </div>
      `;
    } else {
      // Builder tab: Article scanner + AI Vibe Card factory + Offline manual creator
      const matchesHtml =
        ui.offlineMatches === null
          ? ""
          : ui.offlineMatches.length === 0
          ? `<p style="font-size: 0.86rem; color: var(--ink-secondary); margin-top: 12px;">這段文字中未偵測到目前字庫中的單字。你可以直接點「✨ AI 生成全新雙模單字卡」把這段裡的新單字做成專屬卡片！</p>`
          : `
            <div style="margin-top: 16px;">
              <p class="section-micro-title">文中抓出 ${ui.offlineMatches.length} 個核心單字（點擊即開完整字卡）：</p>
              <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                ${ui.offlineMatches
                  .map(
                    (c) => `
                    <button type="button" class="speak-btn" data-open-word-modal="${esc(c.id)}">
                      ${esc(c.word)} (${esc(c.pos || "")}) — ${esc(c.zhDef || c.coreFeel)}
                    </button>`
                  )
                  .join("")}
              </div>
            </div>
          `;

      mount.innerHTML = `
        <div class="paper-card" style="margin-bottom: 20px;">
          <h2 style="font-size: 1.15rem; font-weight: 800; margin: 0 0 8px 0;">
            指定單字／貼上文章抓字 ＆ AI 雙模造卡工廠
          </h2>
          <p style="font-size: 0.88rem; color: var(--ink-secondary); margin: 0 0 14px 0;">
            輸入<strong>任何你想背的特定單字／片語</strong>（如 <code>touch base</code>、<code>turnover</code>），或直接貼上<strong>整封英文 Email／多益閱讀短文</strong>。生成的卡片同時支援「經典翻面字卡」與「情境盲測／2D 座標／SRS」！
          </p>

          <div class="form-field">
            <textarea
              id="textarea-builder-input"
              class="text-area"
              placeholder="輸入想學的英文單字／片語，或貼上一整段英文信件、新聞、多益題目..."
            ></textarea>
          </div>

          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <button type="button" class="primary-btn" id="btn-ai-build-cards">
              ✨ AI 生成雙模單字卡
            </button>
            <button type="button" class="secondary-btn" id="btn-offline-scan-text">
              🔍 離線掃描文中已有核心字（免金鑰・掃描 ${getAllCards().length} 字庫）
            </button>
          </div>

          <div id="builder-status-msg" style="font-size: 0.84rem; color: var(--ink-secondary); margin-top: 10px;"></div>
          ${matchesHtml}
        </div>

        <details class="paper-card">
          <summary style="font-weight: 800; cursor: pointer; font-size: 1rem;">
            ✍️ 免金鑰手動自建一張單字卡（選用）
          </summary>
          <div style="margin-top: 16px;">
            <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 10px;">
              <div class="form-field">
                <label class="form-label" for="manual-word">英文單字或片語</label>
                <input type="text" id="manual-word" class="text-input" placeholder="例如：ballpark figure" />
              </div>
              <div class="form-field">
                <label class="form-label" for="manual-pos">詞性（傳統字卡用）</label>
                <input type="text" id="manual-pos" class="text-input" placeholder="例如：n. / v." />
              </div>
            </div>
            <div class="form-field">
              <label class="form-label" for="manual-feel">中文解釋 ／ 一句話核心氣場</label>
              <input type="text" id="manual-feel" class="text-input" placeholder="例如：概略估計數字；心裡先抓個大概的範圍" />
            </div>
            <div class="form-field">
              <label class="form-label" for="manual-image">腦中畫面或詞性家族補充</label>
              <textarea id="manual-image" class="text-area" style="min-height: 70px;" placeholder="例如：球賽現場一眼望去猜有幾萬人——開會還沒細算成本前，先給老闆一個八九不離十的大概範圍。"></textarea>
            </div>
            <div class="form-field">
              <label class="form-label" for="manual-sentence">真實例句</label>
              <input type="text" id="manual-sentence" class="text-input" placeholder="例如：Can you give me a ballpark figure for the booth design?" />
            </div>
            <button type="button" class="primary-btn" id="btn-save-manual-card">儲存自建單字卡</button>
          </div>
        </details>
      `;
    }
  }

  async function handleAiAutoExpandPack() {
    const key = getApiKey();
    if (!key) {
      openSettingsModal();
      showToast("請先在設定貼上免費 Gemini API Key 即可無限擴充字庫！");
      return;
    }

    const levelChoice = document.getElementById("select-expand-level")?.value || "auto";
    const sceneChoice = document.getElementById("select-expand-scene")?.value || "all";
    const statusEl = document.getElementById("expand-pack-status");
    const btn = document.getElementById("btn-ai-expand-pack");

    const allCards = getAllCards();
    const existingSet = new Set(allCards.map((c) => c.word.toLowerCase().trim()));
    const existingListStr = allCards.map((c) => c.word).join(", ");

    // Determine target level & weak scene hint if auto
    let levelDesc = "多益 700–900 分高頻核心商務與職場實戰單字";
    if (levelChoice === "600") levelDesc = "多益 550–650 分最基礎必背的高頻實用核心單字（level 請填 \"600\"）";
    else if (levelChoice === "750") levelDesc = "多益 700–820 分商務信件、會議與差旅主力單字（level 請填 \"750\"）";
    else if (levelChoice === "860") levelDesc = "多益 860–990 分金色證書必考進階關鍵單字與高分同義換字（level 請填 \"860\"）";

    let sceneDesc = "請平均分布在 negotiation, email, crisis, finance, travel, project 六大情境";
    if (sceneChoice !== "all") {
      const sm = getSceneMeta(sceneChoice);
      sceneDesc = `請全部聚焦於「${sm.name}（scene 填 "${sceneChoice}"）」相關的多益高頻字`;
    }

    if (btn) btn.disabled = true;
    if (statusEl) {
      statusEl.textContent = `⏳ AI 正在避開你現有的 ${allCards.length} 個單字，精選 5 個全新多益核心字並生成雙模字卡...`;
    }

    const prompt = `你是一位頂尖台灣多益詞彙與語感教練。請為學習者精選 **5 個全新的多益高頻核心英文單字**（製作「傳統字典字卡 + 母語語感全息卡」雙模合一資料）。
目標難度：${levelDesc}
目標情境：${sceneDesc}

【絕對禁止重複清單】：以下單字已經在學習者的字庫裡了，請**絕對不要**再出這清單裡的任何字：
${existingListStr}

全部中文請用自然道地的台灣繁體中文。請嚴格只輸出 JSON 陣列（共 5 個物件），每個物件欄位如下：
[
  {
    "word": "英文單字原形",
    "phonetic": "/IPA音標/",
    "pos": "傳統字卡詞性（如 v. / n. / adj. / adv.）",
    "zhDef": "傳統字卡精準中文解釋（可含1-2個常見多益字義）",
    "level": "600 或 750 或 860",
    "family": "詞性變化家族（例如：applicant (n.) 應徵者；application (n.) 申請書）",
    "synonyms": "2至3個多益閱讀常考英文同義換字",
    "scene": "negotiation, email, crisis, finance, travel, project 六選一",
    "polarity": "positive, caution, tactful, dynamic 四選一",
    "formality": 0到100整數,
    "firmness": 0到100整數,
    "coreFeel": "14字內不用文法術語的一句話核心畫面氣場",
    "mentalImage": "45到80字生動描繪老外講這字時腦中的真實畫面與多益考點提醒",
    "hotspots": ["常出沒場合1", "場合2", "場合3"],
    "scenario": {
      "contextTag": "例如：人資公告 / 採購信件",
      "sentence": "包含該字的自然多益職場英文例句",
      "highlight": "句子裡該字或片語的精確片段",
      "translation": "自然台灣中文整句翻譯",
      "vibeQuestion": "讀完這句話，當下的真實處境與訊息是什麼？",
      "vibeOptions": ["正確情境理解", "誘答情境1", "誘答情境2", "誘答情境3"],
      "vibeAnswer": 0,
      "vibeWhy": "一句話點破句中線索"
    },
    "chunks": [
      { "en": "最順口英文搭配語塊1", "zh": "中文意思" },
      { "en": "順口語塊2", "zh": "中文意思" },
      { "en": "順口語塊3", "zh": "中文意思" }
    ],
    "chunkQuiz": {
      "sentenceWithBlank": "一句留有 ________ 空格的英文句子",
      "options": ["道地母語搭檔(正解)", "中式直譯或易混淆陷阱1", "陷阱2", "陷阱3"],
      "answer": 0,
      "note": "一句話說明為什麼這樣搭最道地"
    },
    "nuance": {
      "rival": "最常搞混的近似字",
      "diff": "兩句話講清楚微差"
    }
  }
]`;

    try {
      const res = await callGeminiWithFallback(key, state.settings.model, {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.65 }
      });
      const rawText = res.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const parsed = extractJsonBlock(rawText);
      const list = Array.isArray(parsed) ? parsed : [parsed];

      const added = [];
      list.forEach((item, idx) => {
        const card = normalizeDualAiCard(item, idx);
        if (!card) return;
        const keyLower = card.word.toLowerCase();
        if (existingSet.has(keyLower)) return;
        existingSet.add(keyLower);
        state.customCards.unshift(card);
        added.push(card);
      });

      if (!added.length) {
        throw new Error("本次生成的單字剛好與現有字庫重疊，請再點一次擴充！");
      }

      ui.lastExpandedPack = added;
      saveState();
      updateGlobalStats();
      renderCoachView();
      showToast(`🎉 成功擴充 ${added.length} 張全新多益單字！總字庫達 ${getAllCards().length} 字`);
    } catch (err) {
      if (statusEl) statusEl.textContent = `❌ 擴充失敗：${err.message}`;
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function handleGenerateNuance() {
    const wordA = (document.getElementById("input-nuance-a")?.value || "").trim();
    const wordB = (document.getElementById("input-nuance-b")?.value || "").trim();
    const statusEl = document.getElementById("nuance-gen-status");
    if (!wordA || !wordB) {
      showToast("請輸入兩個想比較的英文單字或片語");
      return;
    }
    const key = getApiKey();
    if (!key) {
      openSettingsModal();
      showToast("請先在設定貼上免費 Gemini API Key 即可無限生成");
      return;
    }

    const btn = document.getElementById("btn-generate-nuance");
    if (btn) btn.disabled = true;
    if (statusEl) statusEl.textContent = `⏳ AI 語感教練正在拆解 ${wordA} 與 ${wordB} 的母語腦中畫面...`;

    const prompt = `你是一位母語級多益與職場英語「語感直覺教練」。請比較「${wordA}」與「${wordB}」，絕對不要使用死板文法術語（禁止寫及物動詞、不及物動詞、名詞、形容詞等標籤），全部用台灣繁體中文慣用語、生動畫面感與講錯會鬧什麼笑話來說明。
請嚴格只輸出一個 JSON 物件，欄位如下：
{
  "pair": "${wordA} vs. ${wordB}",
  "title": "一句超吸睛的微差標題",
  "summary": "一句話講完核心差異",
  "left": {
    "word": "${wordA}",
    "image": "老外講這個字時腦中的真實畫面",
    "rightSay": "一句道地英文職場例句",
    "wrongJoke": "如果用錯場合會讓老外誤會成什麼好笑畫面"
  },
  "right": {
    "word": "${wordB}",
    "image": "老外講這個字時腦中的真實畫面",
    "rightSay": "一句道地英文職場例句",
    "wrongJoke": "如果用錯場合會讓老外誤會成什麼好笑畫面"
  },
  "quickRule": "20字內一秒分辨的直覺口訣"
}`;

    try {
      const res = await callGeminiWithFallback(key, state.settings.model, {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.55 }
      });
      const rawText = res.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const obj = extractJsonBlock(rawText);
      if (!obj || !obj.left || !obj.right) throw new Error("回傳欄位不完整");

      const battle = {
        id: `nb_ai_${Date.now()}`,
        isCustom: true,
        pair: obj.pair || `${wordA} vs. ${wordB}`,
        title: obj.title || `${wordA} 與 ${wordB} 的真實氣場差異`,
        summary: obj.summary || "",
        left: {
          word: obj.left.word || wordA,
          image: obj.left.image || "",
          rightSay: obj.left.rightSay || wordA,
          wrongJoke: obj.left.wrongJoke || ""
        },
        right: {
          word: obj.right.word || wordB,
          image: obj.right.image || "",
          rightSay: obj.right.rightSay || wordB,
          wrongJoke: obj.right.wrongJoke || ""
        },
        quickRule: obj.quickRule || ""
      };

      state.customNuances.unshift(battle);
      saveState();
      renderCoachView();
      showToast(`已生成「${battle.pair}」微差對決卡！`);
    } catch (err) {
      if (statusEl) statusEl.textContent = `❌ 生成失敗：${err.message}`;
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function handleAiBuildCards() {
    const rawInput = (document.getElementById("textarea-builder-input")?.value || "").trim();
    const statusEl = document.getElementById("builder-status-msg");
    if (!rawInput) {
      showToast("請先輸入單字或貼上一段英文");
      return;
    }
    const key = getApiKey();
    if (!key) {
      openSettingsModal();
      showToast("貼上免費 Gemini API Key 即可一鍵生成全新雙模單字卡");
      return;
    }

    const btn = document.getElementById("btn-ai-build-cards");
    if (btn) btn.disabled = true;
    const isLongParagraph = rawInput.split(/\s+/).length > 8;
    if (statusEl) {
      statusEl.textContent = isLongParagraph
        ? "⏳ 正在從文章中挑選最高價值的多益核心字並打造雙模單字卡..."
        : `⏳ 正在為「${rawInput}」打造雙模單字卡（含傳統詞性家族＋語感畫面座標）...`;
    }

    const prompt = `你是一位頂尖台灣多益英語教練。
使用者輸入內容：
"""
${rawInput.slice(0, 2200)}
"""
${
  isLongParagraph
    ? "請從上方英文內容中挑選出 2 到 3 個最值得學的多益商務／生活高價值單字或核心片語，做成雙模單字卡陣列。"
    : "請針對使用者輸入的單字或片語，製作 1 張完整的雙模單字卡（放入陣列中）。"
}
全部中文請使用台灣繁體中文自然口吻。請嚴格只回傳 JSON 陣列（Array of Objects），每個物件格式如下：
[
  {
    "word": "英文單字原形或核心片語",
    "phonetic": "/IPA音標/",
    "pos": "詞性（如 v. / n. / adj. / phr.）",
    "zhDef": "傳統字卡標準中文解釋",
    "level": "600 或 750 或 860",
    "family": "詞性變化家族",
    "synonyms": "2-3個英文同義字",
    "scene": "請從 negotiation, email, crisis, finance, travel, project 六選一",
    "polarity": "請從 positive, caution, tactful, dynamic 四選一",
    "formality": 0到100整數,
    "firmness": 0到100整數,
    "coreFeel": "12字內不用文法術語的一句話核心氣場",
    "mentalImage": "40到80字生動描繪老外講這字時腦中的真實畫面",
    "hotspots": ["常出現場合1", "場合2", "場合3"],
    "scenario": {
      "contextTag": "例如：客服回信 / 專案會議",
      "sentence": "包含該字的自然職場英文句子",
      "highlight": "句子裡該字或語塊的精確片段",
      "translation": "自然台灣中文整句翻譯",
      "vibeQuestion": "讀完這句話，當下的真實處境或氣場是什麼？",
      "vibeOptions": ["正確情境感受", "錯誤情境誘答1", "錯誤情境誘答2", "錯誤情境誘答3"],
      "vibeAnswer": 0,
      "vibeWhy": "一句話點破句中哪個線索帶出這個語感"
    },
    "chunks": [
      { "en": "最順口三到四字英文語塊1", "zh": "中文意思" },
      { "en": "順口語塊2", "zh": "中文意思" },
      { "en": "順口語塊3", "zh": "中文意思" }
    ],
    "chunkQuiz": {
      "sentenceWithBlank": "一句留有 ________ 空格的英文句子",
      "options": ["道地母語語塊(正解)", "中式直譯陷阱1", "中式直譯陷阱2", "不自然陷阱3"],
      "answer": 0,
      "note": "一句話說明為什麼老外這樣搭最順口"
    },
    "nuance": {
      "rival": "最容易搞混的近似字",
      "diff": "兩句話講清楚跟近似字在氣場與場合上的微差"
    }
  }
]`;

    try {
      const res = await callGeminiWithFallback(key, state.settings.model, {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.5 }
      });
      const rawText = res.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const parsed = extractJsonBlock(rawText);
      const list = Array.isArray(parsed) ? parsed : [parsed];

      const added = [];
      list.forEach((item, idx) => {
        const card = normalizeDualAiCard(item, idx);
        if (!card) return;
        state.customCards.unshift(card);
        added.push(card);
      });

      if (!added.length) throw new Error("未能生成有效的單字卡內容");
      saveState();
      updateGlobalStats();
      if (statusEl) {
        statusEl.innerHTML = `✅ 成功打造 <strong>${added.map((c) => esc(c.word)).join("、")}</strong> 並永久存入字庫！`;
      }
      openWordModal(added[0].id);
      showToast(`已新增 ${added.length} 張雙模單字卡！`);
    } catch (err) {
      if (statusEl) statusEl.textContent = `❌ 生成失敗：${err.message}`;
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function handleSaveManualCard() {
    const word = (document.getElementById("manual-word")?.value || "").trim();
    const pos = (document.getElementById("manual-pos")?.value || "核心詞").trim();
    const feel = (document.getElementById("manual-feel")?.value || "").trim();
    const image = (document.getElementById("manual-image")?.value || "").trim();
    const sentence = (document.getElementById("manual-sentence")?.value || "").trim();

    if (!word || !feel) {
      showToast("請至少填寫「英文單字」與「中文解釋／核心氣場」");
      return;
    }

    const newCard = {
      id: `v_manual_${Date.now()}`,
      isCustom: true,
      word,
      phonetic: "",
      pos: pos || "核心詞",
      zhDef: feel,
      level: "750",
      family: word,
      synonyms: "",
      scene: "email",
      polarity: "dynamic",
      formality: 65,
      firmness: 50,
      coreFeel: feel,
      mentalImage: image || feel,
      hotspots: ["自建重點單字"],
      scenario: {
        contextTag: "自建語境",
        sentence: sentence || `Let's use ${word} naturally in our next conversation.`,
        highlight: word,
        translation: "",
        vibeQuestion: `在這句話裡，「${word}」帶出的核心意思是什麼？`,
        vibeOptions: [
          feel,
          "完全相反的強硬拒絕通知",
          "要求立刻取消所有既有行程",
          "與主題無關的例行報帳錯誤"
        ],
        vibeAnswer: 0,
        vibeWhy: `記住核心意思：${feel}`
      },
      chunks: [{ en: word, zh: feel }],
      chunkQuiz: null,
      nuance: { rival: "", diff: "" }
    };

    state.customCards.unshift(newCard);
    saveState();
    updateGlobalStats();
    renderCoachView();
    openWordModal(newCard.id);
    showToast(`已儲存自建單字卡「${word}」！`);
  }

  // ==================== Modals: Word Detail & Settings ====================
  function openWordModal(cardId) {
    const card = getCardById(cardId);
    const modal = document.getElementById("modal-word-detail");
    const content = document.getElementById("modal-word-content");
    if (!card || !modal || !content) return;

    const srs = state.srs[card.id];
    const srsBadge = srs
      ? `記憶進度：${srs.level === "mastered" ? "已內化" : "養成中"}（下次：${formatRelativeDue(
          srs.dueAt
        )}）`
      : "尚未排程";

    const dictStrip =
      card.pos || card.zhDef
        ? `
        <div class="fc-meta-grid" style="margin-bottom: 14px;">
          <div class="fc-meta-box">
            <div class="fc-meta-label">傳統詞性與解釋 · TOEIC ${esc(card.level || "750")}+</div>
            <div class="fc-meta-val"><span class="fc-pos-pill" style="margin-right: 6px;">${esc(card.pos || "")}</span>${esc(card.zhDef || card.coreFeel)}</div>
          </div>
          <div class="fc-meta-box">
            <div class="fc-meta-label">詞性家族 &amp; 同義換字</div>
            <div class="fc-meta-val" style="font-size: 0.82rem;">${esc(card.family || "—")}${card.synonyms ? ` ｜ 同義：${esc(card.synonyms)}` : ""}</div>
          </div>
        </div>
      `
        : "";

    content.innerHTML = `
      <div class="modal-header">
        <span class="scene-tag">${esc(getSceneMeta(card.scene).name)} · ${esc(srsBadge)}</span>
        <button type="button" class="icon-btn" id="btn-close-word-modal">關閉</button>
      </div>
      ${dictStrip}
      ${
        card.scenario?.sentence
          ? `
          <div class="scenario-stage" style="margin-bottom: 16px; padding: 14px 16px;">
            <p class="scenario-sentence" style="font-size: 1.05rem; margin-bottom: 10px;">
              ${renderHighlightedSentence(card.scenario.sentence, card.scenario.highlight)}
            </p>
            <button type="button" class="speak-btn" data-speak-text="${esc(card.scenario.sentence)}">
              🔊 聽情境原句
            </button>
          </div>
        `
          : ""
      }
      ${renderHologramSection(card, { noTopBorder: true, isModal: true, showSrsButtons: false })}
      <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; flex-wrap: wrap;">
        <button type="button" class="secondary-btn" data-jump-flashcard="${esc(card.id)}">
          🗂️ 在經典字卡打開
        </button>
        <button type="button" class="primary-btn" data-jump-vibe="${esc(card.id)}">
          ⚡ 直接去盲測這張 →
        </button>
      </div>
    `;
    modal.classList.add("open");
  }

  function closeWordModal() {
    document.getElementById("modal-word-detail")?.classList.remove("open");
  }

  function openSettingsModal() {
    const modal = document.getElementById("modal-settings");
    if (!modal) return;
    const keyInput = document.getElementById("input-gemini-key");
    if (keyInput) keyInput.value = getApiKey();
    ensureModelOption(state.settings.model);
    const sel = document.getElementById("select-gemini-model");
    if (sel) sel.value = state.settings.model;
    modal.classList.add("open");
  }

  function closeSettingsModal() {
    document.getElementById("modal-settings")?.classList.remove("open");
  }

  async function detectGeminiModels() {
    const key = (document.getElementById("input-gemini-key")?.value || getApiKey()).trim();
    const fb = document.getElementById("api-settings-feedback");
    if (!key) {
      if (fb) fb.textContent = "⚠️ 請先在上方貼上 Gemini API Key 再偵測模型。";
      return;
    }
    if (fb) fb.textContent = "⏳ 正在向 Google 查詢此金鑰支援的模型...";
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`
      );
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(data?.error?.message || `HTTP ${resp.status}`);

      const exclude = /(-tts|-image|-live|-transcribe|embedding|aqa|imagen|veo|banana|genie|robotics|audio)/i;
      const models = (data.models || [])
        .filter((m) => {
          const shortId = String(m.name || "").replace(/^models\//, "");
          return (
            shortId.startsWith("gemini-") &&
            (m.supportedGenerationMethods || []).includes("generateContent") &&
            !RETIRED_MODELS.has(shortId) &&
            !exclude.test(shortId)
          );
        })
        .map((m) => m.name.replace(/^models\//, ""));

      if (!models.length) throw new Error("未找到可用文字生成模型");
      models.sort((a, b) =>
        a === DEFAULT_GEMINI_MODEL ? -1 : b === DEFAULT_GEMINI_MODEL ? 1 : b.localeCompare(a)
      );

      const sel = document.getElementById("select-gemini-model");
      if (sel) {
        sel.innerHTML = models
          .map((id) => `<option value="${esc(id)}">${esc(id)}</option>`)
          .join("");
        sel.value = models[0];
        state.settings.model = models[0];
      }
      localStorage.setItem(API_KEY_STORAGE, key);
      saveState();
      if (fb) fb.textContent = `✅ 金鑰驗證成功！共載入 ${models.length} 個可用模型。`;
    } catch (err) {
      if (fb) fb.textContent = `❌ 偵測失敗：${err.message}`;
    }
  }

  // ==================== JSON Backup Export & Import ====================
  function exportBackupJson() {
    const payload = {
      app: "toeic-vibe",
      exportedAt: new Date().toISOString(),
      state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `toeic-vibe-backup-${todayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("已匯出完整語感學習備份檔！");
  }

  function importBackupJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        const incoming = parsed.state || parsed;
        if (!incoming || typeof incoming !== "object") throw new Error("格式不符");
        if (Array.isArray(incoming.customCards)) state.customCards = incoming.customCards;
        if (Array.isArray(incoming.customNuances)) state.customNuances = incoming.customNuances;
        if (incoming.srs && typeof incoming.srs === "object") state.srs = incoming.srs;
        if (incoming.starred && typeof incoming.starred === "object") state.starred = incoming.starred;
        if (incoming.dailyLog && typeof incoming.dailyLog === "object") state.dailyLog = incoming.dailyLog;
        saveState();
        updateGlobalStats();
        renderActiveView();
        closeSettingsModal();
        showToast("已成功還原學習紀錄與自建語感卡！");
      } catch (err) {
        showToast(`匯入失敗：${err.message}`);
      }
    };
    reader.readAsText(file);
  }

  // ==================== Navigation & View Router ====================
  function switchView(viewName) {
    const valid = ["vibe", "chunks", "flashcards", "atlas", "srs", "coach"];
    const nextView = valid.includes(viewName) ? viewName : "vibe";
    if (ui.view === "flashcards" && nextView !== "flashcards") {
      ui.fc.autoplay = false;
      stopFlashcardAutoplay();
    }
    ui.view = nextView;

    document.querySelectorAll(".view-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `view-${ui.view}`);
    });
    document.querySelectorAll("[data-view]").forEach((tab) => {
      tab.classList.toggle("active", tab.getAttribute("data-view") === ui.view);
    });

    renderActiveView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderActiveView() {
    updateGlobalStats();
    if (ui.view === "vibe") renderVibeView();
    else if (ui.view === "chunks") renderChunksView();
    else if (ui.view === "flashcards") renderFlashcardsView();
    else if (ui.view === "atlas") renderAtlasView();
    else if (ui.view === "srs") renderSrsView();
    else if (ui.view === "coach") renderCoachView();
  }

  function checkFlashcardSpelling() {
    const card = getCurrentFlashcard();
    if (!card) return;
    const typed = (document.getElementById("input-fc-spell")?.value || ui.fc.spellInput || "")
      .trim()
      .toLowerCase();
    ui.fc.spellInput = typed;
    if (!typed) {
      showToast("先輸入你想到的英文拼字");
      return;
    }
    ui.fc.spellResult = typed === String(card.word).trim().toLowerCase() ? "ok" : "miss";
    renderFlashcardsView();
    if (ui.fc.spellResult === "ok") speakText(card.word);
  }

  function rateCurrentFlashcard(familiar) {
    const card = getCurrentFlashcard();
    if (!card) return;
    recordSrsRating(card.id, familiar ? "good" : "again", familiar);
    showToast(familiar ? "👍 標記熟悉，排到後面複習" : "🔁 標記不熟，會更快再出現");
    stepFlashcard(1);
    updateGlobalStats();
  }

  // ==================== Event Delegation ====================
  function bindEvents() {
    // Primary click delegation
    document.addEventListener("click", (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      // Navigation tabs
      const navBtn = target.closest("[data-view]");
      if (navBtn) {
        e.preventDefault();
        switchView(navBtn.getAttribute("data-view"));
        return;
      }

      const homeLink = target.closest("#brand-home-link");
      if (homeLink) {
        e.preventDefault();
        switchView("vibe");
        return;
      }

      // ---------- Classic Flashcards ----------
      const fcLevelBtn = target.closest("[data-fc-level]");
      if (fcLevelBtn) {
        ui.fc.level = fcLevelBtn.getAttribute("data-fc-level");
        rebuildFlashcardDeck(false);
        renderFlashcardsView();
        return;
      }
      if (target.closest("#btn-fc-reset-filters")) {
        ui.fc.level = "all";
        ui.fc.scene = "all";
        rebuildFlashcardDeck(false);
        renderFlashcardsView();
        return;
      }
      if (target.closest("#btn-fc-shuffle")) {
        rebuildFlashcardDeck(true);
        renderFlashcardsView();
        showToast("🔀 已洗牌");
        return;
      }
      if (target.closest("#btn-fc-autoplay")) {
        if (ui.fc.autoplay) {
          stopFlashcardAutoplay();
          renderFlashcardsView();
          showToast("已停止通勤連播");
        } else {
          ui.fc.autoplay = true;
          ui.fc.flipped = false;
          renderFlashcardsView();
          showToast("🎧 通勤連播開始：唸單字 → 翻面唸例句 → 下一張");
          runAutoplayCycle();
        }
        return;
      }
      if (target.closest("#btn-fc-hint")) {
        ui.fc.showHint = !ui.fc.showHint;
        renderFlashcardsView();
        return;
      }
      if (target.closest("#btn-fc-check-spell")) {
        checkFlashcardSpelling();
        return;
      }
      if (target.closest("#btn-fc-prev")) {
        stepFlashcard(-1);
        return;
      }
      if (target.closest("#btn-fc-next")) {
        stepFlashcard(1);
        return;
      }
      if (target.closest("#btn-fc-unfamiliar")) {
        rateCurrentFlashcard(false);
        return;
      }
      if (target.closest("#btn-fc-familiar")) {
        rateCurrentFlashcard(true);
        return;
      }
      const fcCardEl = target.closest("#fc-interactive-card");
      if (
        fcCardEl &&
        !target.closest("button, input, select, textarea, a, [data-no-flip]")
      ) {
        ui.fc.flipped = !ui.fc.flipped;
        renderFlashcardsView();
        if (ui.fc.flipped) {
          const card = getCurrentFlashcard();
          if (card && ui.fc.frontMode !== "en-zh") speakText(card.word);
        }
        return;
      }
      if (target.closest("[data-jump-ai-expand]")) {
        closeWordModal();
        ui.coachTab = "expand";
        switchView("coach");
        return;
      }
      if (target.closest("#btn-ai-expand-pack")) {
        handleAiAutoExpandPack();
        return;
      }
      if (target.closest("#btn-study-pack-fc")) {
        ui.fc.level = "custom";
        ui.fc.scene = "all";
        rebuildFlashcardDeck(false);
        switchView("flashcards");
        return;
      }
      const jumpFcBtn = target.closest("[data-jump-flashcard]");
      if (jumpFcBtn) {
        const cid = jumpFcBtn.getAttribute("data-jump-flashcard");
        closeWordModal();
        ui.fc.level = "all";
        ui.fc.scene = "all";
        rebuildFlashcardDeck(false);
        const idx = ui.fc.deckIds.indexOf(cid);
        ui.fc.index = idx >= 0 ? idx : 0;
        switchView("flashcards");
        return;
      }

      // Speak trigger
      const speakBtn = target.closest("[data-speak-text]");
      if (speakBtn) {
        speakText(speakBtn.getAttribute("data-speak-text"), null, speakBtn);
        return;
      }

      const slowBtn = target.closest("[data-speak-slow]");
      if (slowBtn) {
        speakText(slowBtn.getAttribute("data-speak-slow"), 0.78, slowBtn);
        return;
      }

      // Toggle star
      const starBtn = target.closest("[data-toggle-star]");
      if (starBtn) {
        const id = starBtn.getAttribute("data-toggle-star");
        toggleStar(id);
        renderActiveView();
        if (document.getElementById("modal-word-detail")?.classList.contains("open")) {
          openWordModal(id);
        }
        return;
      }

      // Open word detail modal
      const modalTrigger = target.closest("[data-open-word-modal]");
      if (modalTrigger) {
        openWordModal(modalTrigger.getAttribute("data-open-word-modal"));
        return;
      }

      // Jump to Vibe Check for specific card
      const jumpBtn = target.closest("[data-jump-vibe]");
      if (jumpBtn) {
        const cid = jumpBtn.getAttribute("data-jump-vibe");
        closeWordModal();
        ui.vibeScene = "all";
        loadVibeCard(cid);
        switchView("vibe");
        return;
      }

      // Vibe Scene filter
      const sceneChip = target.closest("[data-vibe-scene]");
      if (sceneChip) {
        ui.vibeScene = sceneChip.getAttribute("data-vibe-scene");
        ui.vibeCurrentId = null;
        renderVibeView();
        return;
      }

      if (target.closest("#btn-reset-vibe-scene")) {
        ui.vibeScene = "all";
        ui.vibeCurrentId = null;
        renderVibeView();
        return;
      }

      // Blind audio toggle
      if (target.closest("#btn-toggle-blind-audio")) {
        state.settings.blindAudio = !state.settings.blindAudio;
        ui.vibePeeked = false;
        saveState();
        renderVibeView();
        if (state.settings.blindAudio) {
          const card = getCardById(ui.vibeCurrentId);
          if (card) speakText(card.scenario?.sentence);
        }
        return;
      }

      if (target.closest("#btn-peek-sentence")) {
        ui.vibePeeked = true;
        renderVibeView();
        return;
      }

      if (target.closest("#btn-skip-vibe-card")) {
        pickNextVibeCard(ui.vibeCurrentId);
        renderVibeView();
        return;
      }

      // Vibe option selection
      const vibeOpt = target.closest("[data-vibe-pick]");
      if (vibeOpt && ui.vibeChosenOrigIdx === null) {
        ui.vibeChosenOrigIdx = Number(vibeOpt.getAttribute("data-vibe-pick"));
        renderVibeView();
        const card = getCardById(ui.vibeCurrentId);
        if (card) speakText(card.word);
        return;
      }

      // SRS rating buttons (works in both Vibe Check and SRS Session)
      const srsRateBtn = target.closest("[data-srs-rate]");
      if (srsRateBtn) {
        const grade = srsRateBtn.getAttribute("data-srs-rate");
        if (ui.view === "srs" && ui.srsSession.active) {
          const step = ui.srsSession.queue[ui.srsSession.index];
          const wasCorrect = Boolean(ui.srsSession.optionsShuffled[ui.srsSession.chosenIdx]?.isCorrect);
          recordSrsRating(step.cardId, grade, wasCorrect);
          ui.srsSession.index += 1;
          prepareCurrentSrsStep();
          renderSrsView();
        } else if (ui.vibeCurrentId) {
          const card = getCardById(ui.vibeCurrentId);
          const wasCorrect = ui.vibeChosenOrigIdx === Number(card?.scenario?.vibeAnswer || 0);
          recordSrsRating(ui.vibeCurrentId, grade, wasCorrect);
          pickNextVibeCard(ui.vibeCurrentId);
          renderVibeView();
        }
        return;
      }

      // Chunk Flow sub-mode switch
      const chunkModeBtn = target.closest("[data-chunk-mode]");
      if (chunkModeBtn) {
        ui.chunkMode = chunkModeBtn.getAttribute("data-chunk-mode");
        pickNextChunkCard(null);
        renderChunksView();
        return;
      }

      if (target.closest("#btn-next-chunk") || target.closest("#btn-next-chunk-after")) {
        pickNextChunkCard(ui.chunkCurrentId);
        renderChunksView();
        return;
      }

      // Chunk option pick
      const chunkPick = target.closest("[data-chunk-pick]");
      if (chunkPick && ui.chunkChosenIdx === null) {
        const idx = Number(chunkPick.getAttribute("data-chunk-pick"));
        ui.chunkChosenIdx = idx;
        const picked = ui.chunkOptionsShuffled[idx];
        const card = getCardById(ui.chunkCurrentId);
        if (card) {
          bumpAttemptActivity(card.id, Boolean(picked?.isCorrect));
          if (ui.chunkMode === "collocation") {
            const rightChunk = card.chunkQuiz.options[Number(card.chunkQuiz.answer || 0)] || card.word;
            const fullSentence = String(card.chunkQuiz.sentenceWithBlank || "").replace(
              /_{3,}/,
              rightChunk
            );
            speakText(fullSentence);
          } else {
            speakText(ui.earAudioText);
          }
        }
        renderChunksView();
        return;
      }

      // Atlas scene & 2D dot click
      const atlasSceneBtn = target.closest("[data-atlas-scene]");
      if (atlasSceneBtn) {
        ui.atlasScene = atlasSceneBtn.getAttribute("data-atlas-scene");
        renderAtlasView();
        return;
      }

      const mapDot = target.closest("[data-map-select]");
      if (mapDot) {
        const cid = mapDot.getAttribute("data-map-select");
        ui.atlasSelectedId = cid;
        renderAtlasView();
        const card = getCardById(cid);
        if (card) speakText(card.word);
        return;
      }

      // SRS Session controls
      if (target.closest("#btn-start-due-srs")) {
        startSrsSession("due");
        return;
      }
      if (target.closest("#btn-start-boost-srs")) {
        startSrsSession("boost");
        return;
      }
      if (target.closest("#btn-exit-srs-session") || target.closest("#btn-finish-srs-session")) {
        ui.srsSession.active = false;
        renderSrsView();
        return;
      }

      const srsStepPick = target.closest("[data-srs-step-pick]");
      if (srsStepPick && ui.srsSession.chosenIdx === null) {
        ui.srsSession.chosenIdx = Number(srsStepPick.getAttribute("data-srs-step-pick"));
        renderSrsView();
        const step = ui.srsSession.queue[ui.srsSession.index];
        const card = getCardById(step?.cardId);
        if (card) speakText(card.word);
        return;
      }

      // Coach tabs & actions
      const coachTabBtn = target.closest("[data-coach-tab]");
      if (coachTabBtn) {
        ui.coachTab = coachTabBtn.getAttribute("data-coach-tab");
        renderCoachView();
        return;
      }

      if (target.closest("#btn-generate-nuance")) {
        handleGenerateNuance();
        return;
      }

      if (target.closest("#btn-ai-build-cards")) {
        handleAiBuildCards();
        return;
      }

      if (target.closest("#btn-offline-scan-text")) {
        const text = document.getElementById("textarea-builder-input")?.value || "";
        if (!text.trim()) {
          showToast("請先貼上一段英文信件或文章");
          return;
        }
        ui.offlineMatches = matchOfflineWordsInText(text);
        renderCoachView();
        const ta = document.getElementById("textarea-builder-input");
        if (ta) ta.value = text;
        showToast(`離線掃描完成：找到 ${ui.offlineMatches.length} 個核心語感字`);
        return;
      }

      if (target.closest("#btn-save-manual-card")) {
        handleSaveManualCard();
        return;
      }

      // Theme & Modals
      if (target.closest("#btn-theme-toggle")) {
        applyTheme(state.settings.theme === "dark" ? "light" : "dark");
        saveState();
        return;
      }

      if (target.closest("#btn-open-settings")) {
        openSettingsModal();
        return;
      }

      if (target.closest("#btn-close-settings") || target.id === "modal-settings") {
        closeSettingsModal();
        return;
      }

      if (target.closest("#btn-close-word-modal") || target.id === "modal-word-detail") {
        closeWordModal();
        return;
      }

      if (target.closest("#btn-detect-models")) {
        detectGeminiModels();
        return;
      }

      if (target.closest("#btn-save-api-settings")) {
        const key = (document.getElementById("input-gemini-key")?.value || "").trim();
        const model = document.getElementById("select-gemini-model")?.value || DEFAULT_GEMINI_MODEL;
        if (key) {
          localStorage.setItem(API_KEY_STORAGE, key);
        }
        state.settings.model = normalizeModelId(model);
        saveState();
        const fb = document.getElementById("api-settings-feedback");
        if (fb) fb.textContent = "✅ 設定已儲存在本機瀏覽器！";
        showToast("已儲存 AI 語感教練設定");
        if (ui.view === "coach") renderCoachView();
        return;
      }

      if (target.closest("#btn-clear-api-key")) {
        localStorage.removeItem(API_KEY_STORAGE);
        const inp = document.getElementById("input-gemini-key");
        if (inp) inp.value = "";
        const fb = document.getElementById("api-settings-feedback");
        if (fb) fb.textContent = "已清除本機儲存的 Gemini API Key。";
        showToast("已清除金鑰");
        if (ui.view === "coach") renderCoachView();
        return;
      }

      if (target.closest("#btn-export-backup")) {
        exportBackupJson();
        return;
      }

      if (target.closest("#btn-force-update-pwa")) {
        showToast("正在清除快取並更新到最新版...");
        const clearTasks = [];
        if ("serviceWorker" in navigator) {
          clearTasks.push(
            navigator.serviceWorker
              .getRegistrations()
              .then((regs) => Promise.all(regs.map((r) => r.unregister())))
          );
        }
        if ("caches" in window) {
          clearTasks.push(
            caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
          );
        }
        Promise.allSettled(clearTasks).finally(() => {
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.set("v", String(Date.now()));
          window.location.replace(cleanUrl.toString());
        });
        return;
      }

      // PWA install button
      if (target.closest("#btn-install-pwa") && ui.deferredInstallPrompt) {
        ui.deferredInstallPrompt.prompt();
        ui.deferredInstallPrompt.userChoice.finally(() => {
          ui.deferredInstallPrompt = null;
          const btn = document.getElementById("btn-install-pwa");
          if (btn) btn.style.display = "none";
        });
      }
    });

    // Inputs & Selects
    document.getElementById("select-voice-accent")?.addEventListener("change", (e) => {
      state.settings.accent = e.target.value;
      saveState();
      showToast(`已切換為 ${e.target.options[e.target.selectedIndex].text}`);
    });

    document.getElementById("select-voice-rate")?.addEventListener("change", (e) => {
      state.settings.rate = Number(e.target.value) || 1;
      saveState();
    });

    document.addEventListener("input", (e) => {
      if (e.target && e.target.id === "input-atlas-search") {
        ui.atlasSearch = e.target.value;
        renderAtlasView();
      }
      if (e.target && e.target.id === "input-fc-spell") {
        ui.fc.spellInput = e.target.value;
      }
    });

    document.addEventListener("change", (e) => {
      if (e.target && e.target.id === "select-atlas-filter") {
        ui.atlasStatusFilter = e.target.value;
        renderAtlasView();
      }
      if (e.target && e.target.id === "select-atlas-level") {
        ui.atlasLevelFilter = e.target.value;
        renderAtlasView();
      }
      if (e.target && e.target.id === "select-fc-scene") {
        ui.fc.scene = e.target.value;
        rebuildFlashcardDeck(false);
        renderFlashcardsView();
      }
      if (e.target && e.target.id === "select-fc-front-mode") {
        ui.fc.frontMode = e.target.value;
        ui.fc.flipped = false;
        ui.fc.spellInput = "";
        ui.fc.spellResult = null;
        renderFlashcardsView();
        if (ui.fc.frontMode === "audio") {
          const card = getCurrentFlashcard();
          if (card) speakText(card.word);
        }
      }
      if (e.target && e.target.id === "input-import-backup") {
        const file = e.target.files?.[0];
        if (file) importBackupJson(file);
        e.target.value = "";
      }
    });

    // Keyboard shortcuts for rapid desktop study
    document.addEventListener("keydown", (e) => {
      if (e.target && e.target.id === "input-fc-spell" && e.key === "Enter") {
        e.preventDefault();
        checkFlashcardSpelling();
        return;
      }
      const tag = (e.target?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.key === "Escape") {
        closeWordModal();
        closeSettingsModal();
        return;
      }
      if (ui.view === "flashcards") {
        if (document.querySelector(".modal-backdrop.open")) return;
        if (e.code === "Space") {
          e.preventDefault();
          ui.fc.flipped = !ui.fc.flipped;
          renderFlashcardsView();
        } else if (e.key === "ArrowLeft") {
          stepFlashcard(-1);
        } else if (e.key === "ArrowRight") {
          stepFlashcard(1);
        } else if (e.key === "1") {
          rateCurrentFlashcard(false);
        } else if (e.key === "2") {
          rateCurrentFlashcard(true);
        }
        return;
      }
      if (ui.view === "vibe") {
        if (["1", "2", "3", "4"].includes(e.key) && ui.vibeChosenOrigIdx === null) {
          const idx = Number(e.key) - 1;
          const opt = ui.vibeOptionsShuffled[idx];
          if (opt) {
            ui.vibeChosenOrigIdx = opt.origIdx;
            renderVibeView();
            const card = getCardById(ui.vibeCurrentId);
            if (card) speakText(card.word);
          }
        } else if (e.code === "Space") {
          e.preventDefault();
          const card = getCardById(ui.vibeCurrentId);
          if (card) speakText(card.scenario?.sentence);
        }
      }
    });

    // Mobile swipe for flashcards
    let fcTouchX = null;
    let fcTouchY = null;
    document.addEventListener(
      "touchstart",
      (e) => {
        if (ui.view !== "flashcards" || !e.target.closest?.("#fc-stage-mount")) return;
        fcTouchX = e.touches[0].clientX;
        fcTouchY = e.touches[0].clientY;
      },
      { passive: true }
    );
    document.addEventListener(
      "touchend",
      (e) => {
        if (fcTouchX === null) return;
        const dx = e.changedTouches[0].clientX - fcTouchX;
        const dy = e.changedTouches[0].clientY - fcTouchY;
        fcTouchX = null;
        fcTouchY = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          stepFlashcard(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );

    // PWA Install Prompt
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      ui.deferredInstallPrompt = e;
      const btn = document.getElementById("btn-install-pwa");
      if (btn) btn.style.display = "inline-flex";
    });
  }

  const APP_BUILD = "20261216v3";

  // ==================== Initialize App ====================
  function init() {
    applyTheme(state.settings.theme);
    const accentSel = document.getElementById("select-voice-accent");
    if (accentSel) accentSel.value = state.settings.accent || "en-US";
    const rateSel = document.getElementById("select-voice-rate");
    if (rateSel) rateSel.value = String(state.settings.rate || 1);

    bindEvents();
    pickNextVibeCard(null);
    renderActiveView();

    if ("serviceWorker" in navigator) {
      let reloadingForSw = false;
      navigator.serviceWorker.addEventListener("message", (e) => {
        if (
          !reloadingForSw &&
          e.data?.type === "TOEIC_VIBE_SW_READY" &&
          e.data.build &&
          e.data.build !== APP_BUILD
        ) {
          reloadingForSw = true;
          window.location.reload();
        }
      });

      const registerSw = () => {
        navigator.serviceWorker
          .register("./sw.js", { updateViaCache: "none" })
          .then((reg) => reg.update().catch(() => {}))
          .catch((err) => {
            console.warn("Service Worker registration skipped:", err);
          });
      };

      if (document.readyState === "complete") {
        registerSw();
      } else {
        window.addEventListener("load", registerSw);
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
