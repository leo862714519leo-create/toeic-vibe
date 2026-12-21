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
      packProgress: {},
      lastPackId: null,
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
        packProgress:
          parsed.packProgress && typeof parsed.packProgress === "object" ? parsed.packProgress : {},
        lastPackId: typeof parsed.lastPackId === "string" ? parsed.lastPackId : null,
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
    view: "packs",
    vibeScene: "all",
    vibePackId: "all",
    vibeCurrentId: null,
    vibeOptionsShuffled: [], // [{ text, origIdx }]
    vibeChosenOrigIdx: null,
    vibePeeked: false,
    vibeShowLifesaver: false,
    vibeStartedAt: 0,
    vibeUsedHint: false,
    vibeAutoSrs: null,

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
      packId: "all",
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

    packs: {
      stageFilter: "all",
      activePackId: null,
      step: "list", // 'list' | 'cards' | 'quiz'
      maskZh: false,
      revealedIds: {},
      listWalkActive: false,
      listWalkTimer: null,
      listWalkIdx: -1,
      quiz: {
        mode: "basic", // 'basic' | 'vibe'
        packId: null,
        questions: [],
        index: 0,
        chosenIdx: null,
        showHint: false,
        correctCount: 0,
        wrongIds: [],
        finished: false
      }
    },

    srsSession: {
      active: false,
      queue: [], // [{ cardId, format: 'basic' | 'vibe' | 'chunk' }]
      index: 0,
      optionsShuffled: [],
      chosenIdx: null,
      startedAt: 0,
      showHint: false,
      usedHint: false,
      autoSrs: null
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

  function autoGradeAndRecordSrs(cardId, attempt) {
    const wasCorrect = Boolean(attempt && attempt.wasCorrect);
    const usedHint = Boolean(attempt && attempt.usedHint);
    const elapsedMs = Math.max(0, Number(attempt && attempt.elapsedMs) || 0);
    const prev = getCardSrs(cardId);
    const intervals = previewNextIntervals(cardId);

    let grade = "good";
    let label = "穩定答對";
    let nextLabel = intervals.good;
    let reason = `系統已依答對表現自動排入 ${intervals.good}後複習`;

    if (!wasCorrect) {
      grade = "again";
      label = "答錯需加強";
      nextLabel = intervals.again;
      reason = "不用自己選難度，系統已自動排入 1 分鐘後優先幫你重練";
    } else if (usedHint) {
      grade = "hard";
      label = "有看線索答對";
      nextLabel = intervals.hard;
      reason = "剛才有參考線索，系統自動排在 12 小時後再幫你確認一次";
    } else if (elapsedMs > 22000 && elapsedMs < 180000) {
      grade = "hard";
      label = "回想較久答對";
      nextLabel = intervals.hard;
      reason = "思考時間稍長，系統自動排在 12 小時後溫習鞏固";
    } else if (elapsedMs > 0 && elapsedMs <= 6000 && ((prev?.reps || 0) >= 1 || elapsedMs <= 4200)) {
      grade = "easy";
      label = "直覺秒答命中";
      nextLabel = intervals.easy;
      reason = `反應很快，系統自動拉長到 ${intervals.easy}後再喚醒`;
    }

    recordSrsRating(cardId, grade, wasCorrect);

    return {
      cardId,
      grade,
      wasCorrect,
      label,
      nextLabel,
      reason,
      guessedOverride: false
    };
  }

  function renderAutoSrsBanner(autoInfo, cfg) {
    if (!autoInfo) return "";
    const c = cfg || {};
    const ok = autoInfo.wasCorrect && !autoInfo.guessedOverride;
    const pillStyle = ok
      ? "background: var(--brand-soft); color: var(--brand-ink);"
      : "background: var(--terracotta-soft); color: var(--terracotta);";

    return `
      <div style="padding: 13px 16px; border-radius: var(--radius-md); margin-bottom: 16px; background: ${
        ok ? "var(--success-soft)" : "var(--danger-soft)"
      }; color: var(--ink-primary);">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <strong style="font-size: 0.96rem;">
              ${
                autoInfo.guessedOverride
                  ? "🎲 已幫你改列為「猜對重練」"
                  : autoInfo.wasCorrect
                  ? "🎯 答對了！"
                  : "💡 這題差一點點！"
              }
            </strong>
            <span class="fc-pos-pill" style="font-family: var(--font-sans); font-size: 0.78rem; ${pillStyle}">
              🤖 系統自動排程：${esc(autoInfo.label)}（${esc(autoInfo.nextLabel)}後複習）
            </span>
          </div>

          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            ${
              ok && c.guessContext
                ? `<button
                    type="button"
                    class="icon-btn"
                    style="height: 34px; font-size: 0.78rem;"
                    data-mark-guessed="${esc(c.guessContext)}"
                    title="如果是矇對的，點一下讓系統改排 1 分鐘後再考一次"
                  >
                    🎲 其實是猜對的
                  </button>`
                : ""
            }
            ${
              c.nextBtnId
                ? `<button type="button" class="primary-btn" id="${esc(c.nextBtnId)}" style="height: 36px; padding: 0 16px;">
                    ${esc(c.nextBtnLabel || "下一題 →")}
                  </button>`
                : ""
            }
          </div>
        </div>
        ${
          c.extraNote
            ? `<p style="margin: 8px 0 0 0; font-size: 0.87rem; color: var(--ink-primary); line-height: 1.5;">
                ${esc(c.extraNote)}
              </p>`
            : ""
        }
      </div>
    `;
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

  // ==================== Guided Packs Engine (10-Word Bite-Sized Units) ====================
  function isCardKnown(cardId) {
    const s = state.srs[cardId];
    return Boolean(s && (s.level === "mastered" || (s.reps || 0) >= 1));
  }

  function shortZhGloss(zhDef) {
    const raw = String(zhDef || "")
      .replace(/\[[^\]]*\]/g, "")
      .replace(/（[^）]*）/g, "")
      .replace(/\([^)]*\)/g, "")
      .trim();
    const first = raw.split(/[；;、，,／/]/)[0].trim();
    return (first || raw).slice(0, 7);
  }

  function getAllPacks() {
    const cardMap = new Map(getAllCards().map((c) => [c.id, c]));
    const builtIn = (window.VIBE_PACKS || []).map((p) => {
      const cards = (p.cardIds || []).map((id) => cardMap.get(id)).filter(Boolean);
      return Object.assign({}, p, {
        labelNum: String(p.num).padStart(2, "0"),
        cards,
        isCustomPack: false
      });
    });

    // Automatically group any user/AI custom cards into 10-word expansion packs (Pack 19+)
    const customPacks = [];
    if (state.customCards.length > 0) {
      const orderedCustom = state.customCards.slice().reverse();
      for (let i = 0; i < orderedCustom.length; i += 10) {
        const chunk = orderedCustom.slice(i, i + 10);
        const packIdx = Math.floor(i / 10) + 1;
        const num = builtIn.length + packIdx;
        customPacks.push({
          id: `pack-custom-${packIdx}`,
          num,
          labelNum: String(num).padStart(2, "0"),
          stageId: "stage-custom",
          level: chunk[0]?.level || "750",
          title: `我的 AI 擴充字包 #${packIdx}`,
          desc: "由你透過 AI 擴充或自建加入的專屬單字包，一樣滿 10 字自動成一組。",
          cardIds: chunk.map((c) => c.id),
          cards: chunk,
          isCustomPack: true
        });
      }
    }

    return [...builtIn, ...customPacks];
  }

  function getPackById(packId) {
    if (!packId || packId === "all") return null;
    return getAllPacks().find((p) => p.id === packId) || null;
  }

  function getPackStats(pack) {
    const total = pack.cards.length;
    const knownCount = pack.cards.filter((c) => isCardKnown(c.id)).length;
    const seenCount = pack.cards.filter((c) => Boolean(state.srs[c.id])).length;
    const masteredCount = pack.cards.filter((c) => state.srs[c.id]?.level === "mastered").length;
    const rec = state.packProgress[pack.id] || null;
    const passTarget = Math.max(1, Math.ceil(total * 0.8));
    const quizPassed = Boolean(rec && rec.total > 0 && rec.bestScore >= Math.ceil(rec.total * 0.8));
    const completed = total > 0 && (quizPassed || knownCount >= total);
    return {
      total,
      knownCount,
      seenCount,
      masteredCount,
      bestScore: rec ? rec.bestScore : null,
      quizTotal: rec ? rec.total : total,
      passTarget,
      quizPassed,
      completed
    };
  }

  function getRecommendedPack(packsList) {
    const packs = packsList || getAllPacks();
    if (!packs.length) return null;
    if (state.lastPackId) {
      const last = packs.find((p) => p.id === state.lastPackId);
      if (last && !getPackStats(last).completed) return last;
    }
    return packs.find((p) => !getPackStats(p).completed) || packs[0];
  }

  function updateGlobalStats() {
    const all = getAllCards();
    const mastered = all.filter((c) => state.srs[c.id]?.level === "mastered").length;
    const due = getDueCards().length;
    const todayCount = state.dailyLog[todayKey()] || 0;
    const packs = getAllPacks();
    const completedPacks = packs.filter((p) => getPackStats(p).completed).length;

    const elPacks = document.getElementById("stat-packs-count");
    const elMastered = document.getElementById("stat-mastered-count");
    const elDue = document.getElementById("stat-due-count");
    const elToday = document.getElementById("stat-today-count");
    const dBadge = document.getElementById("desktop-due-badge");
    const mBadge = document.getElementById("mobile-due-badge");

    if (elPacks) elPacks.textContent = `${completedPacks} / ${packs.length} 包`;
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
    const srsFooter = options.bottomNextBtnId
      ? `
        <div style="margin-top: 18px; padding-top: 14px; border-top: 1px dashed var(--border-hairline); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
          <span style="font-size: 0.8rem; color: var(--ink-muted);">
            🤖 記憶曲線已由系統自動分級排程（支援快捷鍵：空白鍵／Enter 下一題）
          </span>
          <button type="button" class="primary-btn" id="${esc(options.bottomNextBtnId)}">
            ${esc(options.bottomNextBtnLabel || "下一題 →")}
          </button>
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

  // ==================== VIEW 0: 循序漸進闖關單字包 (Guided Packs Roadmap & 3-Step Room) ====================
  function stopPackListWalkthrough() {
    if (ui.packs.listWalkTimer) {
      clearTimeout(ui.packs.listWalkTimer);
      ui.packs.listWalkTimer = null;
    }
    ui.packs.listWalkActive = false;
    ui.packs.listWalkIdx = -1;
  }

  function openPackRoom(packId, initialStep) {
    const pack = getPackById(packId);
    if (!pack) return;
    stopPackListWalkthrough();
    stopFlashcardAutoplay();
    ui.packs.activePackId = pack.id;
    ui.packs.step = initialStep || "list";
    ui.packs.revealedIds = {};
    state.lastPackId = pack.id;
    if (!state.packProgress[pack.id]) {
      state.packProgress[pack.id] = {
        bestScore: null,
        total: pack.cards.length,
        passedAt: null,
        lastOpenedAt: Date.now()
      };
    } else {
      state.packProgress[pack.id].lastOpenedAt = Date.now();
    }
    saveState();

    if (ui.packs.step === "cards") {
      syncFlashcardsToPack(pack.id);
    } else if (ui.packs.step === "quiz") {
      startPackQuiz(pack, ui.packs.quiz.mode);
    }

    if (ui.view !== "packs") {
      switchView("packs");
    } else {
      renderPacksView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function syncFlashcardsToPack(packId) {
    stopFlashcardAutoplay();
    ui.fc.packId = packId;
    ui.fc.level = "all";
    ui.fc.scene = "all";
    rebuildFlashcardDeck(false);
  }

  function runPackListWalkthrough() {
    const pack = getPackById(ui.packs.activePackId);
    if (
      !ui.packs.listWalkActive ||
      ui.view !== "packs" ||
      !pack ||
      ui.packs.step !== "list" ||
      !pack.cards.length
    ) {
      stopPackListWalkthrough();
      if (ui.view === "packs") renderPacksView();
      return;
    }

    ui.packs.listWalkIdx += 1;
    if (ui.packs.listWalkIdx >= pack.cards.length) {
      stopPackListWalkthrough();
      renderPacksView();
      showToast("👏 本包 10 個單字發音已聽完一輪！可以去步驟 ② 翻字卡囉");
      return;
    }

    const card = pack.cards[ui.packs.listWalkIdx];
    renderPacksView();
    speakText(card.word);

    ui.packs.listWalkTimer = setTimeout(() => {
      if (!ui.packs.listWalkActive) return;
      runPackListWalkthrough();
    }, 2400);
  }

  function startPackQuiz(pack, mode, retryOnlyIds) {
    if (!pack || !pack.cards.length) return;
    const quizMode = mode === "vibe" ? "vibe" : "basic";
    const targetCards =
      Array.isArray(retryOnlyIds) && retryOnlyIds.length
        ? pack.cards.filter((c) => retryOnlyIds.includes(c.id))
        : pack.cards.slice();

    const allCards = getAllCards();
    const sameLevelPool = allCards.filter((c) => String(c.level) === String(pack.level));

    const questions = shuffleArray(targetCards).map((card, idx) => {
      if (quizMode === "vibe" && card.scenario?.vibeOptions?.length) {
        const ansIdx = Number(card.scenario.vibeAnswer || 0);
        const opts = shuffleArray(
          card.scenario.vibeOptions.map((txt, oIdx) => ({
            text: txt,
            sub: "",
            isCorrect: oIdx === ansIdx
          }))
        );
        return {
          cardId: card.id,
          kind: "vibe",
          options: opts
        };
      }

      // Beginner-friendly recognition mode: 70% EN -> ZH, 30% ZH -> EN
      const useZhToEn = targetCards.length >= 4 && idx >= Math.ceil(targetCards.length * 0.7);
      const distractorPool = [
        ...pack.cards.filter((c) => c.id !== card.id),
        ...sameLevelPool.filter((c) => c.id !== card.id && !pack.cardIds.includes(c.id))
      ];
      const distractors = shuffleArray(distractorPool).slice(0, 3);

      if (useZhToEn) {
        const opts = shuffleArray([
          {
            text: card.word,
            sub: `${card.pos || ""} ${card.phonetic || ""}`.trim(),
            isCorrect: true
          },
          ...distractors.map((d) => ({
            text: d.word,
            sub: `${d.pos || ""} ${d.phonetic || ""}`.trim(),
            isCorrect: false
          }))
        ]);
        return {
          cardId: card.id,
          kind: "zh-to-en",
          options: opts
        };
      }

      const opts = shuffleArray([
        {
          text: card.zhDef || card.coreFeel,
          sub: card.pos || "",
          isCorrect: true
        },
        ...distractors.map((d) => ({
          text: d.zhDef || d.coreFeel,
          sub: d.pos || "",
          isCorrect: false
        }))
      ]);
      return {
        cardId: card.id,
        kind: "en-to-zh",
        options: opts
      };
    });

    ui.packs.quiz = {
      mode: quizMode,
      packId: pack.id,
      questions,
      index: 0,
      chosenIdx: null,
      showHint: false,
      correctCount: 0,
      wrongIds: [],
      finished: false,
      isRetrySubset: Boolean(retryOnlyIds && retryOnlyIds.length)
    };

    const firstQ = questions[0];
    if (firstQ && firstQ.kind === "en-to-zh") {
      const firstCard = getCardById(firstQ.cardId);
      if (firstCard) setTimeout(() => speakText(firstCard.word), 100);
    }
  }

  function answerPackQuizOption(optIdx) {
    const qState = ui.packs.quiz;
    if (qState.finished || qState.chosenIdx !== null) return;
    const curQ = qState.questions[qState.index];
    if (!curQ) return;
    const picked = curQ.options[optIdx];
    if (!picked) return;

    qState.chosenIdx = optIdx;
    const isCorrect = Boolean(picked.isCorrect);
    if (isCorrect) {
      qState.correctCount += 1;
    } else if (!qState.wrongIds.includes(curQ.cardId)) {
      qState.wrongIds.push(curQ.cardId);
    }

    recordSrsRating(curQ.cardId, isCorrect ? "good" : "again", isCorrect);
    const card = getCardById(curQ.cardId);
    if (card) speakText(card.word);
    renderPacksView();
  }

  function nextPackQuizQuestion() {
    const qState = ui.packs.quiz;
    const pack = getPackById(ui.packs.activePackId);
    if (!pack || qState.finished) return;

    if (qState.index + 1 < qState.questions.length) {
      qState.index += 1;
      qState.chosenIdx = null;
      qState.showHint = false;
      renderPacksView();
      const nextQ = qState.questions[qState.index];
      if (nextQ && nextQ.kind === "en-to-zh") {
        const nextCard = getCardById(nextQ.cardId);
        if (nextCard) setTimeout(() => speakText(nextCard.word), 90);
      }
      return;
    }

    // Finished quiz! Record score if full pack quiz (or if retry cleared everything)
    qState.finished = true;
    const prev = state.packProgress[pack.id] || {
      bestScore: null,
      total: pack.cards.length,
      passedAt: null
    };
    if (!qState.isRetrySubset) {
      const best = prev.bestScore === null ? qState.correctCount : Math.max(prev.bestScore, qState.correctCount);
      const passed = best >= Math.ceil(pack.cards.length * 0.8);
      state.packProgress[pack.id] = {
        bestScore: best,
        total: pack.cards.length,
        passedAt: passed ? prev.passedAt || Date.now() : prev.passedAt,
        lastOpenedAt: Date.now()
      };
      saveState();
      updateGlobalStats();
    }
    renderPacksView();
  }

  function renderPacksRoadmap() {
    const packs = getAllPacks();
    const completedCount = packs.filter((p) => getPackStats(p).completed).length;
    const totalKnownWords = getAllCards().filter((c) => isCardKnown(c.id)).length;
    const recPack = getRecommendedPack(packs);
    const recStats = recPack ? getPackStats(recPack) : null;
    const hasStartedAny = totalKnownWords > 0 || Boolean(state.lastPackId);

    const heroHtml = recPack
      ? `
        <div class="packs-hero-card">
          <div class="packs-hero-top">
            <div>
              <div class="packs-hero-eyebrow">
                ${hasStartedAny ? "🧭 繼續你的專屬進度（完全不用自己想今天背什麼）" : "🌱 零基礎破冰導航・不知從何下手就點這裡"}
              </div>
              <h2 class="packs-hero-title">
                ${hasStartedAny ? "下一關挑戰" : "推薦第一站"}：第 ${esc(recPack.labelNum)} 包｜${esc(recPack.title)}
              </h2>
              <p class="packs-hero-sub">
                ${esc(recPack.desc)}（本包只有 <strong>${recStats.total} 個單字</strong>，目前已認識 <strong>${recStats.knownCount} / ${recStats.total}</strong> 字，已通關 <strong>${completedCount} / ${packs.length}</strong> 包）
              </p>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px; align-items: flex-start; flex-shrink: 0;">
              <button
                type="button"
                class="primary-btn"
                style="padding: 0 20px; height: 44px; font-size: 0.94rem;"
                data-open-pack="${esc(recPack.id)}"
              >
                ▶ ${recStats.seenCount > 0 ? `繼續第 ${esc(recPack.labelNum)} 包` : `從第 ${esc(recPack.labelNum)} 包開始（10 字）`}
              </button>
            </div>
          </div>

          <div class="packs-how-strip">
            <span>💡 每包只要 3 分鐘、照著 3 步走就不迷路：</span>
            <span>① 👀 先看中文清單＋聽發音</span>
            <span>➔</span>
            <span>② 🃏 翻這 10 張字卡記印象</span>
            <span>➔</span>
            <span>③ 🎯 10 題入門認字小測驗拿 ✅ 通關</span>
          </div>
        </div>
      `
      : "";

    const baseStages = window.VIBE_PACK_STAGES || [];
    const stages = state.customCards.length
      ? [
          ...baseStages,
          {
            id: "stage-custom",
            badge: "✨ 第四階段・我的專屬擴充",
            title: "AI 擴充與自建單字包",
            subtitle: "你額外擴充的新單字也會自動每 10 字打包成一關，隨時複習驗收。",
            levelTag: "專屬字包"
          }
        ]
      : baseStages;

    const filterChipsHtml = `
      <div class="filter-scroll" role="tablist" aria-label="闖關階段篩選">
        <button
          type="button"
          class="filter-chip ${ui.packs.stageFilter === "all" ? "active" : ""}"
          data-pack-stage-filter="all"
        >
          全部關卡 (${packs.length} 包)
        </button>
        <button
          type="button"
          class="filter-chip ${ui.packs.stageFilter === "stage-1" ? "active" : ""}"
          data-pack-stage-filter="stage-1"
        >
          🌱 第一階段：零基礎破冰 (5 包)
        </button>
        <button
          type="button"
          class="filter-chip ${ui.packs.stageFilter === "stage-2" ? "active" : ""}"
          data-pack-stage-filter="stage-2"
        >
          🌿 第二階段：職場實戰核心 (8 包)
        </button>
        <button
          type="button"
          class="filter-chip ${ui.packs.stageFilter === "stage-3" ? "active" : ""}"
          data-pack-stage-filter="stage-3"
        >
          🌳 第三階段：高分進階挑戰 (5 包)
        </button>
        ${
          state.customCards.length
            ? `<button
                type="button"
                class="filter-chip ${ui.packs.stageFilter === "stage-custom" ? "active" : ""}"
                data-pack-stage-filter="stage-custom"
              >
                ✨ 我的 AI 擴充包
              </button>`
            : ""
        }
      </div>
    `;

    const stagesHtml = stages
      .filter((st) => ui.packs.stageFilter === "all" || ui.packs.stageFilter === st.id)
      .map((st, sIdx) => {
        const stagePacks = packs.filter((p) => p.stageId === st.id);
        if (!stagePacks.length) return "";
        const stageDone = stagePacks.filter((p) => getPackStats(p).completed).length;
        const badgeCls =
          st.id === "stage-1" ? "st-1" : st.id === "stage-2" ? "st-2" : st.id === "stage-3" ? "st-3" : "";

        const cardsHtml = stagePacks
          .map((pack) => {
            const ps = getPackStats(pack);
            const isRec = recPack && recPack.id === pack.id && !ps.completed;
            const pct = ps.total > 0 ? Math.round((ps.knownCount / ps.total) * 100) : 0;

            let statusHtml = `<span class="pack-status-pill">待挑戰 · ${ps.total} 字</span>`;
            if (ps.completed) {
              statusHtml = `<span class="pack-status-pill done">✅ 已通關${
                ps.bestScore !== null ? ` (${ps.bestScore}/${ps.quizTotal})` : ""
              }</span>`;
            } else if (isRec) {
              statusHtml = `<span class="pack-status-pill next">⭐ 推薦現在學</span>`;
            } else if (ps.seenCount > 0 || ps.bestScore !== null) {
              statusHtml = `<span class="pack-status-pill active">🔥 進行中 (${ps.knownCount}/${ps.total})</span>`;
            }

            const previewChips = pack.cards
              .slice(0, 4)
              .map((c) => {
                const known = isCardKnown(c.id);
                return `<span class="pack-word-chip ${known ? "known" : ""}">${esc(c.word)} ${esc(
                  shortZhGloss(c.zhDef)
                )}</span>`;
              })
              .join("");
            const moreCount = Math.max(0, pack.cards.length - 4);

            return `
              <button
                type="button"
                class="pack-card ${ps.completed ? "completed" : ""} ${isRec ? "recommended" : ""}"
                data-open-pack="${esc(pack.id)}"
              >
                <div style="width: 100%;">
                  <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px;">
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <span class="pack-num-pill">第 ${esc(pack.labelNum)} 包</span>
                      <span class="fc-level-pill ${
                        pack.level === "600" ? "lv-600" : pack.level === "860" ? "lv-860" : "lv-750"
                      }">TOEIC ${esc(pack.level)}+</span>
                    </div>
                    ${statusHtml}
                  </div>
                  <h3 class="pack-card-title">${esc(pack.title)}</h3>
                  <p class="pack-card-desc">${esc(pack.desc)}</p>
                </div>

                <div style="width: 100%; display: flex; flex-direction: column; gap: 9px;">
                  <div class="pack-preview-chips">
                    ${previewChips}
                    ${moreCount > 0 ? `<span class="pack-word-chip">+${moreCount} 字</span>` : ""}
                  </div>
                  <div class="pack-prog-row">
                    <span>已認識 ${ps.knownCount} / ${ps.total} 字</span>
                    <div class="pack-mini-bar">
                      <div class="pack-mini-fill" style="width: ${ps.completed ? 100 : pct}%;"></div>
                    </div>
                    <span style="color: var(--brand-ink);">進入 →</span>
                  </div>
                </div>
              </button>
            `;
          })
          .join("");

        return `
          <div class="packs-stage-block">
            <div class="packs-stage-header">
              <div>
                <span class="packs-stage-badge ${badgeCls}">${esc(st.badge)}</span>
                <strong style="font-size: 1.04rem;">${esc(st.title)}</strong>
              </div>
              <span style="font-size: 0.8rem; font-weight: 700; color: var(--ink-muted);">
                本階段進度：${stageDone} / ${stagePacks.length} 包已通關
              </span>
            </div>
            <p style="font-size: 0.84rem; color: var(--ink-secondary); margin: -4px 0 12px 2px;">
              ${esc(st.subtitle)}
            </p>
            <div class="packs-grid">${cardsHtml}</div>
          </div>
        `;
      })
      .join("");

    return `${heroHtml}${filterChipsHtml}${stagesHtml}`;
  }

  function renderPackStudyRoom(pack) {
    const packs = getAllPacks();
    const curPackIdx = packs.findIndex((p) => p.id === pack.id);
    const prevPack = curPackIdx > 0 ? packs[curPackIdx - 1] : null;
    const nextPack = curPackIdx >= 0 && curPackIdx + 1 < packs.length ? packs[curPackIdx + 1] : null;
    const ps = getPackStats(pack);

    const headerHtml = `
      <div class="pack-room-header">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 10px;">
          <button type="button" class="icon-btn" id="btn-pack-back-map">
            ← 返回全部單字包地圖
          </button>
          <div style="display: flex; gap: 6px; align-items: center;">
            ${
              prevPack
                ? `<button type="button" class="icon-btn" data-open-pack="${esc(prevPack.id)}" title="${esc(
                    prevPack.title
                  )}">← 第 ${esc(prevPack.labelNum)} 包</button>`
                : ""
            }
            ${
              nextPack
                ? `<button type="button" class="icon-btn" data-open-pack="${esc(nextPack.id)}" title="${esc(
                    nextPack.title
                  )}">第 ${esc(nextPack.labelNum)} 包 →</button>`
                : ""
            }
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span class="pack-num-pill">第 ${esc(pack.labelNum)} 包</span>
            <span class="fc-level-pill ${
              pack.level === "600" ? "lv-600" : pack.level === "860" ? "lv-860" : "lv-750"
            }">TOEIC ${esc(pack.level)}+</span>
            <h2 style="font-size: clamp(1.12rem, 2.5vw, 1.35rem); font-weight: 800; margin: 0;">
              ${esc(pack.title)}
            </h2>
          </div>
          <span style="font-size: 0.82rem; font-weight: 700; color: ${
            ps.completed ? "var(--success)" : "var(--brand-ink)"
          };">
            ${ps.completed ? "✅ 本包已通關" : `目前已認識 ${ps.knownCount} / ${ps.total} 字`}
            ${ps.bestScore !== null ? ` · 測驗最高 ${ps.bestScore}/${ps.quizTotal}` : ""}
          </span>
        </div>
        <p style="font-size: 0.84rem; color: var(--ink-secondary); margin: 6px 0 0 0;">
          ${esc(pack.desc)}
        </p>
      </div>

      <div class="pack-stepper" role="tablist" aria-label="單字包三步驟學習流程">
        <button
          type="button"
          class="pack-step-btn ${ui.packs.step === "list" ? "active" : ""}"
          data-pack-step="list"
        >
          <span class="pack-step-num">1</span>
          <span>👀 先看清單認字（${pack.cards.length} 字）</span>
        </button>
        <button
          type="button"
          class="pack-step-btn ${ui.packs.step === "cards" ? "active" : ""}"
          data-pack-step="cards"
        >
          <span class="pack-step-num">2</span>
          <span>🃏 翻字卡記印象</span>
        </button>
        <button
          type="button"
          class="pack-step-btn ${ui.packs.step === "quiz" ? "active" : ""}"
          data-pack-step="quiz"
        >
          <span class="pack-step-num">3</span>
          <span>🎯 10 題輕鬆驗收過關</span>
        </button>
      </div>
    `;

    let stepBodyHtml = "";

    if (ui.packs.step === "list") {
      const rowsHtml = pack.cards
        .map((c, idx) => {
          const known = isCardKnown(c.id);
          const isWalking = ui.packs.listWalkActive && ui.packs.listWalkIdx === idx;
          const isMasked = ui.packs.maskZh && !ui.packs.revealedIds[c.id];
          const sampleChunk = c.chunks?.[0];
          return `
            <div class="pack-word-row ${known ? "known-row" : ""} ${isWalking ? "speaking-row" : ""}">
              <span class="pack-row-idx">${String(idx + 1).padStart(2, "0")}</span>

              <div style="min-width: 0;">
                <div style="display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; margin-bottom: 4px;">
                  <strong style="font-size: 1.15rem; font-weight: 800; letter-spacing: -0.01em;">
                    ${esc(c.word)}
                  </strong>
                  ${c.phonetic ? `<span class="word-phonetic" style="font-size: 0.84rem;">${esc(c.phonetic)}</span>` : ""}
                  <span class="fc-pos-pill" style="font-size: 0.74rem; padding: 1px 8px;">${esc(c.pos || "核心詞")}</span>
                </div>

                ${
                  isMasked
                    ? `<button type="button" class="pack-zh-mask" data-pack-peek-zh="${esc(c.id)}">
                        🙈 點一下偷看中文意思
                      </button>`
                    : `
                      <div style="font-size: 0.93rem; font-weight: 700; color: var(--ink-primary); margin-bottom: 3px;">
                        ${esc(c.zhDef || c.coreFeel)}
                      </div>
                      <div style="font-size: 0.8rem; color: var(--ink-secondary);">
                        ${
                          sampleChunk
                            ? `🗣️ 常這樣搭：<strong>${esc(sampleChunk.en)}</strong>（${esc(sampleChunk.zh)}）`
                            : `💡 畫面：${esc(c.coreFeel)}`
                        }
                      </div>
                    `
                }
              </div>

              <div class="pack-row-actions">
                <button
                  type="button"
                  class="speak-btn"
                  style="padding: 5px 11px; font-size: 0.8rem;"
                  data-speak-text="${esc(c.word)}"
                >
                  🔊 發音
                </button>
                <button
                  type="button"
                  class="icon-btn"
                  style="height: 32px; font-size: 0.78rem; ${
                    known ? "background: var(--brand-soft); color: var(--brand-ink); border-color: transparent;" : ""
                  }"
                  data-pack-toggle-know="${esc(c.id)}"
                  title="標記這個字是否已經認識"
                >
                  ${known ? "⭕ 已熟" : "標記熟"}
                </button>
                <button
                  type="button"
                  class="icon-btn"
                  style="height: 32px; font-size: 0.78rem;"
                  data-open-word-modal="${esc(c.id)}"
                >
                  詳解
                </button>
              </div>
            </div>
          `;
        })
        .join("");

      stepBodyHtml = `
        <div class="flashcard-toolbar" style="margin-bottom: 12px;">
          <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
            <button
              type="button"
              class="icon-btn ${ui.packs.listWalkActive ? "autoplay-active" : ""}"
              id="btn-pack-walkthrough"
            >
              ${ui.packs.listWalkActive ? "⏸ 停止連聽" : `🎧 整包 ${pack.cards.length} 字自動唸一輪`}
            </button>
            <button
              type="button"
              class="toggle-pill ${ui.packs.maskZh ? "on" : ""}"
              id="btn-pack-toggle-mask"
            >
              🙈 遮住中文自測 ${ui.packs.maskZh ? "ON" : "OFF"}
            </button>
          </div>
          <button type="button" class="primary-btn" style="height: 36px;" data-pack-step="cards">
            下一步：🃏 翻這 ${pack.cards.length} 張字卡 →
          </button>
        </div>

        <div class="pack-word-list">${rowsHtml}</div>

        <div class="paper-card" style="margin-top: 16px; padding: 18px 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
          <div>
            <strong style="font-size: 0.96rem;">👀 第一步只要先看過、聽過聲音就好！</strong>
            <p style="font-size: 0.83rem; color: var(--ink-secondary); margin: 3px 0 0 0;">
              不用在這裡死背到一百分，接著用「翻字卡」跟「10 題認字小測驗」刷兩輪自然就記起來了。
            </p>
          </div>
          <button type="button" class="primary-btn" data-pack-step="cards">
            🃏 進入步驟 ②：翻字卡背這 ${pack.cards.length} 字 →
          </button>
        </div>
      `;
    } else if (ui.packs.step === "cards") {
      if (ui.fc.packId !== pack.id) {
        syncFlashcardsToPack(pack.id);
      }
      stepBodyHtml = `
        ${buildFlashcardStageHtml({ inPackRoom: true, pack })}
        <div class="paper-card" style="margin-top: 16px; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
          <div>
            <strong style="font-size: 0.95rem;">🎯 字卡翻完一輪了嗎？來拿本包「✅ 已通關」勾勾！</strong>
            <p style="font-size: 0.82rem; color: var(--ink-secondary); margin: 2px 0 0 0;">
              預設是「🌱 入門認字測驗」（直接考單字意思，不用怕看不懂長句子），答對 8 成即通關！
            </p>
          </div>
          <button type="button" class="primary-btn" data-pack-step="quiz">
            🎯 進入步驟 ③：${pack.cards.length} 題輕鬆驗收 →
          </button>
        </div>
      `;
    } else {
      // Step 3: Pack Quiz
      if (ui.packs.quiz.packId !== pack.id || !ui.packs.quiz.questions.length) {
        startPackQuiz(pack, ui.packs.quiz.mode);
      }
      stepBodyHtml = renderPackQuizStage(pack, nextPack);
    }

    return `${headerHtml}${stepBodyHtml}`;
  }

  function renderPackQuizStage(pack, nextPack) {
    const qState = ui.packs.quiz;
    const modeBarHtml = `
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 12px;">
        <div class="segmented-bar" style="margin-bottom: 0;">
          <button
            type="button"
            class="seg-btn ${qState.mode === "basic" ? "active" : ""}"
            data-pack-quiz-mode="basic"
          >
            🌱 入門認字測驗（考單字意思・推薦初學）
          </button>
          <button
            type="button"
            class="seg-btn ${qState.mode === "vibe" ? "active" : ""}"
            data-pack-quiz-mode="vibe"
          >
            ⚡ 進階句子氣場（考整句多益語境）
          </button>
        </div>
        <button type="button" class="icon-btn" id="btn-pack-quiz-restart">
          🔄 重新出題
        </button>
      </div>
    `;

    if (qState.finished) {
      const totalQ = qState.questions.length;
      const pct = totalQ > 0 ? Math.round((qState.correctCount / totalQ) * 100) : 0;
      const passed = pct >= 80;
      const wrongCards = qState.wrongIds.map((id) => getCardById(id)).filter(Boolean);

      const wrongListHtml = wrongCards.length
        ? `
          <div style="text-align: left; margin: 18px 0; padding: 14px 16px; border-radius: var(--radius-md); background: var(--bg-subtle); border: 1px solid var(--border-hairline);">
            <div style="font-size: 0.84rem; font-weight: 800; margin-bottom: 10px; color: var(--terracotta);">
              💡 剛才差一點點的 ${wrongCards.length} 個字（點一下聽發音馬上補起來）：
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${wrongCards
                .map(
                  (wc) => `
                  <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; padding-bottom: 6px; border-bottom: 1px dashed var(--border-hairline);">
                    <div>
                      <strong>${esc(wc.word)}</strong>
                      <span class="fc-pos-pill" style="font-size: 0.72rem; padding: 1px 7px; margin: 0 6px;">${esc(
                        wc.pos || ""
                      )}</span>
                      <span style="font-size: 0.88rem; color: var(--ink-secondary);">${esc(
                        wc.zhDef || wc.coreFeel
                      )}</span>
                    </div>
                    <button type="button" class="speak-btn" style="padding: 4px 10px; font-size: 0.76rem;" data-speak-text="${esc(
                      wc.word
                    )}">🔊 聽發音</button>
                  </div>`
                )
                .join("")}
            </div>
          </div>
        `
        : "";

      return `
        ${modeBarHtml}
        <article class="paper-card" style="text-align: center; padding: 28px 22px;">
          <div style="display: inline-block; padding: 4px 14px; border-radius: var(--radius-pill); font-weight: 800; font-size: 0.82rem; margin-bottom: 10px; background: ${
            passed ? "var(--success-soft)" : "var(--ochre-soft)"
          }; color: ${passed ? "var(--success)" : "var(--ochre)"};">
            ${passed ? "✅ 恭喜達成 80% 通關門檻！" : "💪 已經抓到不少字囉！再補一下錯題就通關"}
          </div>
          <h3 style="font-size: clamp(1.4rem, 3vw, 1.8rem); font-weight: 800; margin: 0 0 6px 0;">
            第 ${esc(pack.labelNum)} 包驗收成績：${qState.correctCount} / ${totalQ} 題正確（${pct}%）
          </h3>
          <p style="font-size: 0.88rem; color: var(--ink-secondary); margin: 0 auto 14px; max-width: 520px;">
            答對的單字已自動幫你排入 SRS 記憶曲線；答錯的單字也會優先在「記憶喚醒」提醒你複習。
          </p>

          ${wrongListHtml}

          <div style="display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; margin-top: 16px;">
            ${
              wrongCards.length
                ? `<button type="button" class="secondary-btn" id="btn-pack-quiz-retry-wrong">
                    🔁 只重考剛才答錯的 ${wrongCards.length} 題
                  </button>`
                : ""
            }
            <button type="button" class="secondary-btn" id="btn-pack-quiz-restart-bottom">
              🔄 整包 ${pack.cards.length} 字再測一次
            </button>
            ${
              nextPack
                ? `<button type="button" class="primary-btn" data-open-pack="${esc(nextPack.id)}">
                    🚀 前往下一包：第 ${esc(nextPack.labelNum)} 包（${esc(nextPack.title)}）→
                  </button>`
                : `<button type="button" class="primary-btn" id="btn-pack-back-map-finish">
                    🗺️ 返回全部單字包地圖
                  </button>`
            }
          </div>
        </article>
      `;
    }

    const curQ = qState.questions[qState.index];
    const card = curQ ? getCardById(curQ.cardId) : null;
    if (!curQ || !card) return modeBarHtml;

    const totalQ = qState.questions.length;
    const progressPct = Math.round(((qState.index + 1) / totalQ) * 100);
    const answered = qState.chosenIdx !== null;
    const keys = ["A", "B", "C", "D"];

    let promptHtml = "";
    if (curQ.kind === "en-to-zh") {
      promptHtml = `
        <div style="text-align: center; padding: 18px 10px 14px;">
          <span class="fc-pos-pill">${esc(card.pos || "核心詞")}</span>
          <h3 style="font-size: clamp(1.9rem, 4.8vw, 2.6rem); font-weight: 800; margin: 8px 0 4px; letter-spacing: -0.02em;">
            ${esc(card.word)}
          </h3>
          ${card.phonetic ? `<div class="word-phonetic" style="margin-bottom: 10px;">${esc(card.phonetic)}</div>` : ""}
          <div style="display: flex; justify-content: center; gap: 8px; flex-wrap: wrap;">
            <button type="button" class="speak-btn" data-speak-text="${esc(card.word)}">🔊 聽單字發音</button>
            ${
              !answered
                ? `<button type="button" class="icon-btn" id="btn-pack-quiz-hint">
                    ${qState.showHint ? "🙈 收起提示" : "💡 看搭配詞提示"}
                  </button>`
                : ""
            }
          </div>
          ${
            qState.showHint && !answered
              ? `<div class="lifesaver-box" style="text-align: left; margin-top: 12px;">
                  🗣️ 常見搭配：<strong>${esc(card.chunks?.[0]?.en || card.scenario?.highlight || card.word)}</strong>
                  ${card.scenario?.contextTag ? `（常出現在：${esc(card.scenario.contextTag)}）` : ""}
                </div>`
              : ""
          }
        </div>
        <p class="vibe-question-label"><span>請選出「${esc(card.word)}」最準確的中文意思：</span></p>
      `;
    } else if (curQ.kind === "zh-to-en") {
      promptHtml = `
        <div style="text-align: center; padding: 18px 10px 14px;">
          <span class="fc-pos-pill">${esc(card.pos || "核心詞")}</span>
          <h3 style="font-size: clamp(1.25rem, 3vw, 1.65rem); font-weight: 800; margin: 10px auto 6px; max-width: 560px;">
            ${esc(card.zhDef || card.coreFeel)}
          </h3>
          <p style="font-size: 0.85rem; color: var(--ink-secondary); margin: 0;">
            💡 語感畫面：${esc(card.coreFeel)}
          </p>
        </div>
        <p class="vibe-question-label"><span>這個意思對應本包哪一個英文單字？</span></p>
      `;
    } else {
      // Vibe sentence mode inside Pack Quiz
      promptHtml = `
        <div class="scenario-stage">
          <p class="scenario-sentence">
            ${renderHighlightedSentence(card.scenario?.sentence, card.scenario?.highlight)}
          </p>
          <div class="stage-controls">
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <button type="button" class="speak-btn" data-speak-text="${esc(card.scenario?.sentence || "")}">
                🔊 聽整句語氣
              </button>
              ${
                !answered
                  ? `<button type="button" class="icon-btn" id="btn-pack-quiz-hint">
                      ${qState.showHint ? "🙈 收起中文線索" : "🛟 看不懂整句？點我看中文線索"}
                    </button>`
                  : ""
              }
            </div>
          </div>
          ${
            qState.showHint && !answered
              ? `<div class="lifesaver-box">
                  🛟 <strong>底子救星線索：</strong>這句出自「${esc(card.scenario?.contextTag || "職場對話")}」，重點字
                  <strong>${esc(card.word)} (${esc(card.pos || "")})</strong> 的核心意思是「<strong>${esc(
                  card.zhDef || card.coreFeel
                )}</strong>」。用這個線索判斷下面的情境吧！
                </div>`
              : ""
          }
        </div>
        <p class="vibe-question-label">
          <span>直覺判斷：${esc(card.scenario?.vibeQuestion || "這句話的真實處境是什麼？")}</span>
        </p>
      `;
    }

    const optionsHtml = curQ.options
      .map((opt, idx) => {
        let cls = "option-btn";
        if (answered) {
          if (opt.isCorrect) cls += " correct";
          else if (idx === qState.chosenIdx) cls += " wrong";
          else cls += " dimmed";
        }
        return `
          <button
            type="button"
            class="${cls}"
            data-pack-quiz-pick="${idx}"
            ${answered ? "disabled" : ""}
          >
            <span class="option-key">${keys[idx] || idx + 1}</span>
            <span>
              <strong>${esc(opt.text)}</strong>
              ${opt.sub ? `<span style="margin-left: 8px; font-size: 0.8rem; color: var(--ink-muted);">${esc(opt.sub)}</span>` : ""}
            </span>
          </button>
        `;
      })
      .join("");

    let afterAnswerHtml = "";
    if (answered) {
      const hit = Boolean(curQ.options[qState.chosenIdx]?.isCorrect);
      const isLast = qState.index + 1 >= totalQ;
      afterAnswerHtml = `
        <div style="margin-top: 16px; padding: 14px 16px; border-radius: var(--radius-md); background: ${
          hit ? "var(--success-soft)" : "var(--danger-soft)"
        };">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 6px;">
            <strong style="font-size: 0.96rem;">
              ${hit ? "🎯 答對了！印象 +1" : `💡 沒關係，正解是：${esc(card.word)} — ${esc(card.zhDef || card.coreFeel)}`}
            </strong>
            <button type="button" class="primary-btn" id="btn-pack-quiz-next">
              ${isLast ? "🎉 看本包驗收成績 →" : "下一題 →"}
            </button>
          </div>
          <p style="margin: 0; font-size: 0.85rem; color: var(--ink-secondary);">
            <strong>⚡ 秒記畫面：</strong>${esc(card.mentalImage)}
          </p>
          ${
            card.scenario?.sentence
              ? `<p style="margin: 6px 0 0 0; font-size: 0.83rem; color: var(--ink-secondary);">
                  📖 例句：${esc(card.scenario.sentence)}（${esc(card.scenario.translation || "")}）
                </p>`
              : ""
          }
        </div>
      `;
    }

    return `
      ${modeBarHtml}
      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; color: var(--ink-secondary); margin-bottom: 6px;">
        <span>本包驗收進度：第 <strong style="font-family: var(--font-mono);">${qState.index + 1}</strong> / <strong style="font-family: var(--font-mono);">${totalQ}</strong> 題</span>
        <span>目前答對：<strong style="color: var(--brand-ink);">${qState.correctCount}</strong> 題</span>
      </div>
      <div class="flashcard-progress-track">
        <div class="flashcard-progress-fill" style="width: ${progressPct}%;"></div>
      </div>

      <article class="paper-card">
        ${promptHtml}
        <div class="options-stack">${optionsHtml}</div>
        ${afterAnswerHtml}
      </article>
    `;
  }

  function renderPacksView() {
    const mount = document.getElementById("packs-stage-mount");
    if (!mount) return;
    if (ui.packs.activePackId) {
      const pack = getPackById(ui.packs.activePackId);
      if (pack) {
        mount.innerHTML = renderPackStudyRoom(pack);
        return;
      }
      ui.packs.activePackId = null;
    }
    mount.innerHTML = renderPacksRoadmap();
  }

  // ==================== VIEW 1: 情境氣場盲測 (Vibe Check) ====================
  function getFilteredVibePool() {
    let pool = getAllCards();
    if (ui.vibePackId && ui.vibePackId !== "all") {
      const pack = getPackById(ui.vibePackId);
      if (pack) {
        const idSet = new Set(pack.cardIds);
        pool = pool.filter((c) => idSet.has(c.id));
      }
    }
    if (ui.vibeScene === "all") return pool;
    if (ui.vibeScene === "unmastered") {
      const unm = pool.filter((c) => state.srs[c.id]?.level !== "mastered");
      return unm.length ? unm : pool;
    }
    if (ui.vibeScene === "starred") {
      return pool.filter((c) => state.starred[c.id]);
    }
    return pool.filter((c) => c.scene === ui.vibeScene);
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
    ui.vibeShowLifesaver = false;
    ui.vibeStartedAt = Date.now();
    ui.vibeUsedHint = false;
    ui.vibeAutoSrs = null;
    const rawOpts = (card.scenario?.vibeOptions || []).map((text, origIdx) => ({
      text,
      origIdx
    }));
    ui.vibeOptionsShuffled = shuffleArray(rawOpts);

    if (state.settings.blindAudio && ui.view === "vibe") {
      setTimeout(() => speakText(card.scenario?.sentence), 120);
    }
  }

  function answerVibeOption(origIdx) {
    if (ui.vibeChosenOrigIdx !== null) return;
    const card = getCardById(ui.vibeCurrentId);
    if (!card) return;
    ui.vibeChosenOrigIdx = Number(origIdx);
    const correctOrigIdx = Number(card.scenario?.vibeAnswer || 0);
    const wasCorrect = ui.vibeChosenOrigIdx === correctOrigIdx;
    ui.vibeAutoSrs = autoGradeAndRecordSrs(card.id, {
      wasCorrect,
      elapsedMs: Date.now() - (ui.vibeStartedAt || Date.now()),
      usedHint: ui.vibeUsedHint
    });
    renderVibeView();
    speakText(card.word);
  }

  function renderVibeSceneFilters() {
    const mount = document.getElementById("vibe-scene-filters");
    if (!mount) return;
    const packs = getAllPacks();
    const packOptionsHtml = [
      `<option value="all" ${ui.vibePackId === "all" ? "selected" : ""}>📦 全部單字包 (${getAllCards().length} 字)</option>`,
      ...packs.map(
        (p) =>
          `<option value="${esc(p.id)}" ${ui.vibePackId === p.id ? "selected" : ""}>第 ${esc(
            p.labelNum
          )} 包｜${esc(p.title)} (${p.cards.length}字)</option>`
      )
    ].join("");

    const items = [
      { id: "all", label: "全部情境" },
      { id: "unmastered", label: "只練未熟" },
      ...(window.VIBE_SCENES || []).map((s) => ({ id: s.id, label: s.short })),
      { id: "starred", label: "★ 已收藏" }
    ];
    mount.innerHTML = `
      <select id="select-vibe-pack" class="mini-select" style="height: 34px; flex-shrink: 0;" aria-label="盲測單字包範圍">
        ${packOptionsHtml}
      </select>
      ${items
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
        .join("")}
    `;
  }

  function renderVibeView() {
    renderVibeSceneFilters();
    const mount = document.getElementById("vibe-card-mount");
    if (!mount) return;

    const pool = getFilteredVibePool();
    if (!pool.length) {
      mount.innerHTML = `
        <div class="paper-card" style="text-align: center; padding: 40px 20px;">
          <p style="font-weight: 700; margin: 0 0 8px 0;">此篩選範圍目前沒有符合的語感卡</p>
          <p style="font-size: 0.88rem; color: var(--ink-secondary); margin: 0 0 16px 0;">
            你可以切回「全部單字包／全部情境」，或先到「📦 闖關單字包」一包一包循序練習。
          </p>
          <button type="button" class="primary-btn" id="btn-reset-vibe-scene">重設篩選條件</button>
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
      const fb = renderAutoSrsBanner(ui.vibeAutoSrs, {
        nextBtnId: "btn-next-vibe-top",
        nextBtnLabel: "下一題 →",
        guessContext: "vibe",
        extraNote: card.scenario?.vibeWhy || ""
      });
      revealHtml = renderHologramSection(card, {
        feedbackHtml: fb,
        bottomNextBtnId: "btn-next-vibe-bottom",
        bottomNextBtnLabel: "下一題 →"
      });
    }

    mount.innerHTML = `
      <article class="paper-card">
        <div class="card-topbar">
          <div class="tag-group">
            ${card.packNum ? `<span class="pack-num-pill">第 ${String(card.packNum).padStart(2, "0")} 包</span>` : ""}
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
                !answered
                  ? `<button type="button" class="icon-btn" id="btn-vibe-lifesaver">
                      ${ui.vibeShowLifesaver ? "🙈 收起線索" : "🛟 看不懂句子？顯示中文線索"}
                    </button>`
                  : ""
              }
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
          ${
            ui.vibeShowLifesaver && !answered
              ? `<div class="lifesaver-box">
                  🛟 <strong>底子救星：</strong>重點單字 <strong>${esc(card.word)} (${esc(
                  card.pos || ""
                )})</strong> 的基本意思是「<strong>${esc(
                  card.zhDef || card.coreFeel
                )}</strong>」，搭配語塊 <strong>${esc(
                  card.chunks?.[0]?.en || card.word
                )}</strong>（${esc(card.chunks?.[0]?.zh || "")}）。試試看選出這整句話的處境！
                </div>`
              : ""
          }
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
  function isOnFlashcardSurface() {
    return (
      ui.view === "flashcards" ||
      (ui.view === "packs" && Boolean(ui.packs.activePackId) && ui.packs.step === "cards")
    );
  }

  function rerenderFlashcardSurface() {
    if (ui.view === "packs" && ui.packs.activePackId && ui.packs.step === "cards") {
      renderPacksView();
    } else {
      renderFlashcardsView();
    }
  }

  function stopFlashcardAutoplay() {
    if (ui.fc.autoplayTimer) {
      clearTimeout(ui.fc.autoplayTimer);
      ui.fc.autoplayTimer = null;
    }
    ui.fc.autoplay = false;
  }

  function getFilteredFlashcardPool() {
    const activePackId =
      ui.view === "packs" && ui.packs.activePackId && ui.packs.step === "cards"
        ? ui.packs.activePackId
        : ui.fc.packId;

    if (activePackId && activePackId !== "all") {
      const pack = getPackById(activePackId);
      if (pack) {
        return pack.cards.filter((c) => {
          const lv = ui.fc.level;
          if (lv === "unmastered") return state.srs[c.id]?.level !== "mastered";
          if (lv === "starred") return Boolean(state.starred[c.id]);
          return true;
        });
      }
    }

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
    rerenderFlashcardSurface();
    const card = getCurrentFlashcard();
    if (card && ui.fc.frontMode === "audio") {
      setTimeout(() => speakText(card.word), 80);
    }
  }

  function runAutoplayCycle() {
    if (!ui.fc.autoplay || !isOnFlashcardSurface()) {
      stopFlashcardAutoplay();
      return;
    }
    const card = getCurrentFlashcard();
    if (!card) {
      stopFlashcardAutoplay();
      rerenderFlashcardSurface();
      return;
    }

    if (!ui.fc.flipped) {
      speakText(card.word);
      ui.fc.autoplayTimer = setTimeout(() => {
        if (!ui.fc.autoplay || !isOnFlashcardSurface()) return;
        ui.fc.flipped = true;
        rerenderFlashcardSurface();
        if (card.scenario?.sentence) {
          speakText(card.scenario.sentence);
        }
        const waitMs = Math.min(5500, Math.max(2800, (card.scenario?.sentence?.length || 40) * 58));
        ui.fc.autoplayTimer = setTimeout(() => {
          if (!ui.fc.autoplay || !isOnFlashcardSurface()) return;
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
          class="filter-chip ${ui.fc.level === t.id && ui.fc.packId === "all" ? "active" : ""}"
          data-fc-level="${esc(t.id)}"
        >
          ${esc(t.label)}
        </button>`
      )
      .join("");
  }

  function buildFlashcardStageHtml(opts) {
    const inPackRoom = Boolean(opts && opts.inPackRoom);
    const card = getCurrentFlashcard();
    const total = ui.fc.deckIds.length;
    const packs = getAllPacks();

    const packSelectHtml = !inPackRoom
      ? `
        <select id="select-fc-pack" class="mini-select" style="height: 34px;" aria-label="選擇單字包">
          <option value="all" ${ui.fc.packId === "all" ? "selected" : ""}>📦 全部單字包（自由篩選）</option>
          ${packs
            .map(
              (p) =>
                `<option value="${esc(p.id)}" ${ui.fc.packId === p.id ? "selected" : ""}>第 ${esc(
                  p.labelNum
                )} 包｜${esc(p.title)} (${p.cards.length}字)</option>`
            )
            .join("")}
        </select>
      `
      : "";

    const sceneSelectHtml =
      !inPackRoom && ui.fc.packId === "all"
        ? `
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
        `
        : "";

    const toolbarHtml = `
      <div class="flashcard-toolbar">
        <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
          ${packSelectHtml}
          ${sceneSelectHtml}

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
          ${
            inPackRoom
              ? `<button type="button" class="icon-btn" data-pack-step="quiz" style="color: var(--brand-ink); border-color: var(--brand);">
                  🎯 去測驗驗收 →
                </button>`
              : `<button
                  type="button"
                  class="icon-btn"
                  data-jump-ai-expand="1"
                  title="用 AI 自動擴充更多不重複新單字"
                >
                  🚀 擴充新字
                </button>`
          }
        </div>
      </div>
    `;

    if (!card) {
      return `
        ${toolbarHtml}
        <div class="paper-card" style="text-align: center; padding: 40px 20px;">
          <p style="font-weight: 800; font-size: 1.05rem; margin: 0 0 8px 0;">此篩選分類目前沒有字卡</p>
          <p style="font-size: 0.88rem; color: var(--ink-secondary); margin: 0 0 18px 0;">
            ${
              ui.fc.level === "custom"
                ? "你還沒有生成過 AI 擴充單字包，點擊下方按鈕就能一鍵自動補進全新多益單字！"
                : "可以切換回「全部字卡」，或到「📦 闖關單字包」按包循序練習。"
            }
          </p>
          <div style="display: flex; justify-content: center; gap: 10px; flex-wrap: wrap;">
            <button type="button" class="secondary-btn" id="btn-fc-reset-filters">顯示全部 ${getAllCards().length} 張字卡</button>
            <button type="button" class="primary-btn" data-jump-ai-expand="1">🚀 去一鍵擴充新單字包</button>
          </div>
        </div>
      `;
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
          點擊卡片任意處（或按空白鍵）翻看中文意思、詞性家族、同義字與雙語例句 ↻
        </div>
      `;
    } else {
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

    return `
      ${toolbarHtml}

      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.8rem; color: var(--ink-secondary); margin-bottom: 6px;">
        <span>第 <strong style="font-family: var(--font-mono);">${ui.fc.index + 1}</strong> / <strong style="font-family: var(--font-mono);">${total}</strong> 張字卡</span>
        <span>${
          !srs
            ? "狀態：尚未標記"
            : isCardKnown(card.id)
            ? "狀態：⭕ 已認識（排入複習曲線）"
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
              ${card.packNum ? `<span class="pack-num-pill">第 ${String(card.packNum).padStart(2, "0")} 包</span>` : ""}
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

  function renderFlashcardsView() {
    renderFlashcardLevelFilters();
    const mount = document.getElementById("fc-stage-mount");
    if (!mount) return;
    mount.innerHTML = buildFlashcardStageHtml({ inPackRoom: false });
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
      // Prioritize words from packs already started, then learning, then foundation Stage 1 unseen
      const learning = all.filter((c) => state.srs[c.id] && state.srs[c.id].level !== "mastered");
      const stage1Unseen = all.filter((c) => !state.srs[c.id] && Number(c.packNum || 99) <= 5);
      const otherUnseen = all.filter((c) => !state.srs[c.id] && Number(c.packNum || 99) > 5);
      targets = [
        ...shuffleArray(learning),
        ...shuffleArray(stage1Unseen),
        ...shuffleArray(otherUnseen)
      ].slice(0, 10);
      if (!targets.length) targets = shuffleArray(all).slice(0, 10);
    }
    if (!targets.length) return;

    ui.srsSession = {
      active: true,
      queue: targets.map((c, idx) => {
        const reps = state.srs[c.id]?.reps || 0;
        // Weak or brand-new words start with direct recognition; familiar words test context/chunks
        let format = "vibe";
        if (reps === 0) {
          format = "basic";
        } else if (idx % 2 === 1 && c.chunkQuiz) {
          format = "chunk";
        }
        return { cardId: c.id, format };
      }),
      index: 0,
      optionsShuffled: [],
      chosenIdx: null,
      startedAt: Date.now(),
      showHint: false,
      usedHint: false,
      autoSrs: null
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
    sess.startedAt = Date.now();
    sess.showHint = false;
    sess.usedHint = false;
    sess.autoSrs = null;

    if (item.format === "basic") {
      const all = getAllCards();
      const sameLv = all.filter(
        (c) => c.id !== card.id && String(c.level) === String(card.level)
      );
      const pool = sameLv.length >= 3 ? sameLv : all.filter((c) => c.id !== card.id);
      const distractors = shuffleArray(pool).slice(0, 3);
      sess.optionsShuffled = shuffleArray([
        { text: card.zhDef || card.coreFeel, sub: card.pos || "", isCorrect: true },
        ...distractors.map((d) => ({
          text: d.zhDef || d.coreFeel,
          sub: d.pos || "",
          isCorrect: false
        }))
      ]);
      setTimeout(() => speakText(card.word), 100);
    } else if (item.format === "chunk" && card.chunkQuiz) {
      const ans = Number(card.chunkQuiz.answer || 0);
      sess.optionsShuffled = shuffleArray(
        card.chunkQuiz.options.map((t, idx) => ({ text: t, sub: "", isCorrect: idx === ans }))
      );
    } else {
      const ans = Number(card.scenario?.vibeAnswer || 0);
      sess.optionsShuffled = shuffleArray(
        (card.scenario?.vibeOptions || []).map((t, idx) => ({
          text: t,
          sub: "",
          isCorrect: idx === ans
        }))
      );
    }
  }

  function answerSrsStepOption(idx) {
    const sess = ui.srsSession;
    if (!sess.active || sess.chosenIdx !== null) return;
    const step = sess.queue[sess.index];
    const card = getCardById(step?.cardId);
    if (!step || !card) return;
    sess.chosenIdx = Number(idx);
    const wasCorrect = Boolean(sess.optionsShuffled[sess.chosenIdx]?.isCorrect);
    sess.autoSrs = autoGradeAndRecordSrs(card.id, {
      wasCorrect,
      elapsedMs: Date.now() - (sess.startedAt || Date.now()),
      usedHint: sess.usedHint
    });
    renderSrsView();
    speakText(card.word);
  }

  function advanceSrsStep() {
    const sess = ui.srsSession;
    if (!sess.active) return;
    sess.index += 1;
    if (sess.index < sess.queue.length) {
      prepareCurrentSrsStep();
    }
    renderSrsView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderSrsView() {
    const mount = document.getElementById("srs-view-mount");
    if (!mount) return;

    if (ui.srsSession.active) {
      const sess = ui.srsSession;
      if (sess.index >= sess.queue.length) {
        mount.innerHTML = `
          <div class="paper-card" style="text-align: center; padding: 38px 24px;">
            <h2 style="font-size: 1.5rem; font-weight: 800; margin: 0 0 10px 0;">🎉 今日記憶喚醒完成！</h2>
            <p style="color: var(--ink-secondary); margin: 0 0 22px 0;">
              你剛完成了 ${sess.queue.length} 張複習，系統已根據每題的對錯與答題速度自動排好下次最佳複習時間！
            </p>
            <button type="button" class="primary-btn" id="btn-finish-srs-session">返回記憶曲線總覽</button>
          </div>
        `;
        return;
      }

      const step = sess.queue[sess.index];
      const card = getCardById(step.cardId);
      const answered = sess.chosenIdx !== null;
      const isLast = sess.index + 1 >= sess.queue.length;
      const keys = ["A", "B", "C", "D"];

      let promptBox = "";
      if (step.format === "basic") {
        promptBox = `
          <div style="text-align: center; padding: 18px 10px 14px;">
            <span class="fc-pos-pill">${esc(card.pos || "核心詞")}</span>
            <h3 style="font-size: clamp(1.9rem, 4.8vw, 2.6rem); font-weight: 800; margin: 8px 0 4px; letter-spacing: -0.02em;">
              ${esc(card.word)}
            </h3>
            ${card.phonetic ? `<div class="word-phonetic" style="margin-bottom: 10px;">${esc(card.phonetic)}</div>` : ""}
            <div style="display: flex; justify-content: center; gap: 8px; flex-wrap: wrap;">
              <button type="button" class="speak-btn" data-speak-text="${esc(card.word)}">🔊 聽單字發音</button>
              ${
                !answered
                  ? `<button type="button" class="icon-btn" id="btn-srs-lifesaver">
                      ${sess.showHint ? "🙈 收起提示" : "💡 看搭配詞提示"}
                    </button>`
                  : ""
              }
            </div>
            ${
              sess.showHint && !answered
                ? `<div class="lifesaver-box" style="text-align: left; margin-top: 12px;">
                    🗣️ 常見搭配：<strong>${esc(card.chunks?.[0]?.en || card.word)}</strong>
                    ${card.scenario?.contextTag ? `（場合：${esc(card.scenario.contextTag)}）` : ""}
                  </div>`
                : ""
            }
          </div>
          <p class="vibe-question-label"><span>記憶喚醒（基礎認字）：請選出「${esc(card.word)}」的意思</span></p>
        `;
      } else if (step.format === "chunk" && card.chunkQuiz) {
        const rightText =
          card.chunkQuiz.options[Number(card.chunkQuiz.answer || 0)] || card.word;
        const blankDisplay = answered
          ? `<span class="vibe-highlight">${esc(rightText)}</span>`
          : `<span style="display:inline-block; min-width: 110px; border-bottom: 2px solid var(--brand); text-align:center; color:var(--brand-ink); font-family:var(--font-mono);">________</span>`;
        const formattedBlank = esc(card.chunkQuiz.sentenceWithBlank || "").replace(
          /_{3,}/,
          blankDisplay
        );
        promptBox = `
          <div class="scenario-stage">
            <p class="scenario-sentence">${formattedBlank}</p>
            ${
              !answered
                ? `<div style="margin-top: 8px;">
                    <button type="button" class="icon-btn" id="btn-srs-lifesaver">
                      ${sess.showHint ? "🙈 收起線索" : "🛟 看不懂句子？顯示中文線索"}
                    </button>
                  </div>`
                : ""
            }
            ${
              sess.showHint && !answered
                ? `<div class="lifesaver-box">
                    🛟 <strong>中文線索：</strong>這句想表達「<strong>${esc(
                      card.chunks?.[0]?.zh || card.zhDef || card.coreFeel
                    )}</strong>」（核心單字意思：${esc(card.zhDef || card.coreFeel)}）
                  </div>`
                : ""
            }
          </div>
          <p class="vibe-question-label"><span>記憶喚醒（順口語塊）：選出最道地順口的英文搭檔</span></p>
        `;
      } else {
        promptBox = `
          <div class="scenario-stage">
            <p class="scenario-sentence">${renderHighlightedSentence(
              card.scenario?.sentence,
              card.scenario?.highlight
            )}</p>
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <button type="button" class="speak-btn" data-speak-text="${esc(card.scenario?.sentence || "")}">
                🔊 聽整句語氣
              </button>
              ${
                !answered
                  ? `<button type="button" class="icon-btn" id="btn-srs-lifesaver">
                      ${sess.showHint ? "🙈 收起線索" : "🛟 看不懂句子？顯示中文線索"}
                    </button>`
                  : ""
              }
            </div>
            ${
              sess.showHint && !answered
                ? `<div class="lifesaver-box">
                    🛟 <strong>中文線索：</strong>重點字 <strong>${esc(card.word)} (${esc(
                    card.pos || ""
                  )})</strong> 的意思是「<strong>${esc(card.zhDef || card.coreFeel)}</strong>」
                  </div>`
                : ""
            }
          </div>
          <p class="vibe-question-label"><span>記憶喚醒（情境氣場）：${esc(card.scenario?.vibeQuestion || "")}</span></p>
        `;
      }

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
              <span>
                <strong>${esc(opt.text)}</strong>
                ${opt.sub ? `<span style="margin-left: 8px; font-size: 0.8rem; color: var(--ink-muted);">${esc(opt.sub)}</span>` : ""}
              </span>
            </button>
          `;
        })
        .join("");

      const nextLabel = isLast ? "完成本次複習 🎉" : "下一題 →";
      const extraNote =
        step.format === "chunk"
          ? card.chunkQuiz?.note || ""
          : step.format === "vibe"
          ? card.scenario?.vibeWhy || ""
          : `${card.word} (${card.pos || ""})：${card.zhDef || card.coreFeel}`;

      mount.innerHTML = `
        <article class="paper-card">
          <div class="card-topbar">
            <div class="tag-group">
              <span class="scene-tag">SRS 記憶喚醒 ${sess.index + 1} / ${sess.queue.length}</span>
              ${card.packNum ? `<span class="pack-num-pill">第 ${String(card.packNum).padStart(2, "0")} 包</span>` : ""}
            </div>
            <button type="button" class="icon-btn" id="btn-exit-srs-session">結束本次複習</button>
          </div>
          ${promptBox}
          <div class="options-stack">${optsHtml}</div>
          ${
            answered
              ? renderHologramSection(card, {
                  feedbackHtml: renderAutoSrsBanner(sess.autoSrs, {
                    nextBtnId: "btn-next-srs-top",
                    nextBtnLabel: nextLabel,
                    guessContext: "srs",
                    extraNote
                  }),
                  bottomNextBtnId: "btn-next-srs-bottom",
                  bottomNextBtnLabel: nextLabel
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
          🤖 全自動 SM-2 智慧記憶排程（不用自己猜熟不熟）
        </h2>
        <p style="font-size: 0.9rem; color: var(--ink-secondary); margin: 0 0 18px 0;">
          你只要專心選答案就好！系統會根據你的<strong>答題對錯、反應速度與是否點開中文提示</strong>，自動幫單字分類排程（答錯 1 分鐘後重練 → 看提示／想較久 12 小時後確認 → 穩定答對 3 天後 → 直覺秒答 7 天以上）。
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
            ${dueCards.length > 0 ? "額外抽 10 張強化微弱／基礎新字" : "目前無到期卡・從基礎包抽 10 張熱身 →"}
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
        if (incoming.packProgress && typeof incoming.packProgress === "object") {
          state.packProgress = incoming.packProgress;
        }
        if (typeof incoming.lastPackId === "string") state.lastPackId = incoming.lastPackId;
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
    const valid = ["packs", "vibe", "chunks", "flashcards", "atlas", "srs", "coach"];
    const nextView = valid.includes(viewName) ? viewName : "packs";

    stopFlashcardAutoplay();
    stopPackListWalkthrough();

    if (ui.view === "packs" && nextView === "packs") {
      ui.packs.activePackId = null;
    }
    ui.view = nextView;

    document.querySelectorAll(".view-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `view-${ui.view}`);
    });
    const navKey = ui.view === "chunks" ? "vibe" : ui.view;
    document.querySelectorAll("[data-view]").forEach((tab) => {
      tab.classList.toggle("active", tab.getAttribute("data-view") === navKey);
    });

    renderActiveView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderActiveView() {
    updateGlobalStats();
    if (ui.view === "packs") renderPacksView();
    else if (ui.view === "vibe") renderVibeView();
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
    rerenderFlashcardSurface();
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
        ui.packs.activePackId = null;
        switchView("packs");
        return;
      }

      // Unified Drill Switcher (Vibe Check <-> Chunk Flow)
      const drillBtn = target.closest("[data-drill-switch]");
      if (drillBtn) {
        const mode = drillBtn.getAttribute("data-drill-switch");
        if (mode === "vibe") {
          switchView("vibe");
        } else if (mode === "chunks-collocation") {
          ui.chunkMode = "collocation";
          pickNextChunkCard(null);
          switchView("chunks");
        } else if (mode === "chunks-ear") {
          ui.chunkMode = "ear";
          pickNextChunkCard(null);
          switchView("chunks");
        }
        return;
      }

      // ---------- Guided Packs Roadmap & 3-Step Study Room ----------
      const stageFilterBtn = target.closest("[data-pack-stage-filter]");
      if (stageFilterBtn) {
        ui.packs.stageFilter = stageFilterBtn.getAttribute("data-pack-stage-filter");
        renderPacksView();
        return;
      }

      const openPackBtn = target.closest("[data-open-pack]");
      if (openPackBtn) {
        openPackRoom(openPackBtn.getAttribute("data-open-pack"), "list");
        return;
      }

      if (target.closest("#btn-pack-back-map") || target.closest("#btn-pack-back-map-finish")) {
        stopPackListWalkthrough();
        stopFlashcardAutoplay();
        ui.packs.activePackId = null;
        renderPacksView();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const packStepBtn = target.closest("[data-pack-step]");
      if (packStepBtn && ui.packs.activePackId) {
        const nextStep = packStepBtn.getAttribute("data-pack-step");
        stopPackListWalkthrough();
        stopFlashcardAutoplay();
        ui.packs.step = nextStep;
        if (nextStep === "cards") {
          syncFlashcardsToPack(ui.packs.activePackId);
        } else if (nextStep === "quiz") {
          const p = getPackById(ui.packs.activePackId);
          if (p) startPackQuiz(p, ui.packs.quiz.mode);
        }
        renderPacksView();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (target.closest("#btn-pack-walkthrough")) {
        if (ui.packs.listWalkActive) {
          stopPackListWalkthrough();
          renderPacksView();
          showToast("已停止整包連聽");
        } else {
          ui.packs.listWalkActive = true;
          ui.packs.listWalkIdx = -1;
          showToast("🎧 開始依序朗讀本包單字...");
          runPackListWalkthrough();
        }
        return;
      }

      if (target.closest("#btn-pack-toggle-mask")) {
        ui.packs.maskZh = !ui.packs.maskZh;
        ui.packs.revealedIds = {};
        renderPacksView();
        return;
      }

      const peekZhBtn = target.closest("[data-pack-peek-zh]");
      if (peekZhBtn) {
        const cid = peekZhBtn.getAttribute("data-pack-peek-zh");
        ui.packs.revealedIds[cid] = true;
        renderPacksView();
        return;
      }

      const toggleKnowBtn = target.closest("[data-pack-toggle-know]");
      if (toggleKnowBtn) {
        const cid = toggleKnowBtn.getAttribute("data-pack-toggle-know");
        const known = isCardKnown(cid);
        recordSrsRating(cid, known ? "again" : "good", !known);
        renderPacksView();
        showToast(known ? "已改為待加強複習" : "⭕ 已標記認識！");
        return;
      }

      const packQuizModeBtn = target.closest("[data-pack-quiz-mode]");
      if (packQuizModeBtn) {
        const m = packQuizModeBtn.getAttribute("data-pack-quiz-mode");
        const p = getPackById(ui.packs.activePackId);
        if (p) {
          startPackQuiz(p, m);
          renderPacksView();
        }
        return;
      }

      if (target.closest("#btn-pack-quiz-restart") || target.closest("#btn-pack-quiz-restart-bottom")) {
        const p = getPackById(ui.packs.activePackId);
        if (p) {
          startPackQuiz(p, ui.packs.quiz.mode);
          renderPacksView();
        }
        return;
      }

      if (target.closest("#btn-pack-quiz-retry-wrong")) {
        const p = getPackById(ui.packs.activePackId);
        if (p && ui.packs.quiz.wrongIds.length) {
          startPackQuiz(p, ui.packs.quiz.mode, ui.packs.quiz.wrongIds.slice());
          renderPacksView();
        }
        return;
      }

      if (target.closest("#btn-pack-quiz-hint")) {
        ui.packs.quiz.showHint = !ui.packs.quiz.showHint;
        renderPacksView();
        return;
      }

      const packQuizPick = target.closest("[data-pack-quiz-pick]");
      if (packQuizPick) {
        answerPackQuizOption(Number(packQuizPick.getAttribute("data-pack-quiz-pick")));
        return;
      }

      if (target.closest("#btn-pack-quiz-next")) {
        nextPackQuizQuestion();
        return;
      }

      // ---------- Classic Flashcards (Standalone & Pack Step 2) ----------
      const fcLevelBtn = target.closest("[data-fc-level]");
      if (fcLevelBtn) {
        ui.fc.packId = "all";
        ui.fc.level = fcLevelBtn.getAttribute("data-fc-level");
        rebuildFlashcardDeck(false);
        renderFlashcardsView();
        return;
      }
      if (target.closest("#btn-fc-reset-filters")) {
        ui.fc.packId = "all";
        ui.fc.level = "all";
        ui.fc.scene = "all";
        rebuildFlashcardDeck(false);
        renderFlashcardsView();
        return;
      }
      if (target.closest("#btn-fc-shuffle")) {
        rebuildFlashcardDeck(true);
        rerenderFlashcardSurface();
        showToast("🔀 已洗牌");
        return;
      }
      if (target.closest("#btn-fc-autoplay")) {
        if (ui.fc.autoplay) {
          stopFlashcardAutoplay();
          rerenderFlashcardSurface();
          showToast("已停止通勤連播");
        } else {
          ui.fc.autoplay = true;
          ui.fc.flipped = false;
          rerenderFlashcardSurface();
          showToast("🎧 通勤連播開始：唸單字 → 翻面唸例句 → 下一張");
          runAutoplayCycle();
        }
        return;
      }
      if (target.closest("#btn-fc-hint")) {
        ui.fc.showHint = !ui.fc.showHint;
        rerenderFlashcardSurface();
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
        rerenderFlashcardSurface();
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
        ui.fc.packId = "all";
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
        ui.fc.packId = "all";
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
        ui.vibePackId = "all";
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
        ui.vibePackId = "all";
        ui.vibeScene = "all";
        ui.vibeCurrentId = null;
        renderVibeView();
        return;
      }

      if (target.closest("#btn-vibe-lifesaver")) {
        ui.vibeShowLifesaver = !ui.vibeShowLifesaver;
        if (ui.vibeShowLifesaver) ui.vibeUsedHint = true;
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
        ui.vibeUsedHint = true;
        renderVibeView();
        return;
      }

      if (
        target.closest("#btn-skip-vibe-card") ||
        target.closest("#btn-next-vibe-top") ||
        target.closest("#btn-next-vibe-bottom")
      ) {
        pickNextVibeCard(ui.vibeCurrentId);
        renderVibeView();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      // Vibe option selection (auto-schedules SRS immediately)
      const vibeOpt = target.closest("[data-vibe-pick]");
      if (vibeOpt && ui.vibeChosenOrigIdx === null) {
        answerVibeOption(Number(vibeOpt.getAttribute("data-vibe-pick")));
        return;
      }

      // Optional one-tap override when user guessed an answer right
      const guessedBtn = target.closest("[data-mark-guessed]");
      if (guessedBtn) {
        const ctx = guessedBtn.getAttribute("data-mark-guessed");
        if (ctx === "srs" && ui.srsSession.active && ui.srsSession.autoSrs) {
          recordSrsRating(ui.srsSession.autoSrs.cardId, "again", false);
          ui.srsSession.autoSrs.grade = "again";
          ui.srsSession.autoSrs.label = "猜對改列加強";
          ui.srsSession.autoSrs.nextLabel = "1 分鐘";
          ui.srsSession.autoSrs.guessedOverride = true;
          renderSrsView();
          showToast("🎲 已改排 1 分鐘後優先重考這字！");
        } else if (ctx === "vibe" && ui.vibeAutoSrs) {
          recordSrsRating(ui.vibeAutoSrs.cardId, "again", false);
          ui.vibeAutoSrs.grade = "again";
          ui.vibeAutoSrs.label = "猜對改列加強";
          ui.vibeAutoSrs.nextLabel = "1 分鐘";
          ui.vibeAutoSrs.guessedOverride = true;
          renderVibeView();
          showToast("🎲 已改排 1 分鐘後優先重考這字！");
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
      if (target.closest("#btn-srs-lifesaver")) {
        ui.srsSession.showHint = !ui.srsSession.showHint;
        if (ui.srsSession.showHint) ui.srsSession.usedHint = true;
        renderSrsView();
        return;
      }
      if (target.closest("#btn-next-srs-top") || target.closest("#btn-next-srs-bottom")) {
        advanceSrsStep();
        return;
      }

      const srsStepPick = target.closest("[data-srs-step-pick]");
      if (srsStepPick && ui.srsSession.chosenIdx === null) {
        answerSrsStepOption(Number(srsStepPick.getAttribute("data-srs-step-pick")));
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
      if (e.target && e.target.id === "select-vibe-pack") {
        ui.vibePackId = e.target.value;
        ui.vibeCurrentId = null;
        renderVibeView();
      }
      if (e.target && e.target.id === "select-fc-pack") {
        ui.fc.packId = e.target.value;
        ui.fc.level = "all";
        rebuildFlashcardDeck(false);
        renderFlashcardsView();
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
        rerenderFlashcardSurface();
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
      if (document.querySelector(".modal-backdrop.open")) return;

      if (isOnFlashcardSurface()) {
        if (e.code === "Space") {
          e.preventDefault();
          ui.fc.flipped = !ui.fc.flipped;
          rerenderFlashcardSurface();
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

      if (ui.view === "packs" && ui.packs.activePackId && ui.packs.step === "quiz") {
        const qState = ui.packs.quiz;
        if (!qState.finished) {
          if (["1", "2", "3", "4"].includes(e.key) && qState.chosenIdx === null) {
            answerPackQuizOption(Number(e.key) - 1);
          } else if ((e.key === "Enter" || e.code === "Space") && qState.chosenIdx !== null) {
            e.preventDefault();
            nextPackQuizQuestion();
          }
        }
        return;
      }

      if (ui.view === "srs" && ui.srsSession.active && ui.srsSession.index < ui.srsSession.queue.length) {
        if (["1", "2", "3", "4"].includes(e.key) && ui.srsSession.chosenIdx === null) {
          const idx = Number(e.key) - 1;
          if (ui.srsSession.optionsShuffled[idx]) {
            answerSrsStepOption(idx);
          }
        } else if ((e.key === "Enter" || e.code === "Space") && ui.srsSession.chosenIdx !== null) {
          e.preventDefault();
          advanceSrsStep();
        }
        return;
      }

      if (ui.view === "vibe") {
        if (["1", "2", "3", "4"].includes(e.key) && ui.vibeChosenOrigIdx === null) {
          const idx = Number(e.key) - 1;
          const opt = ui.vibeOptionsShuffled[idx];
          if (opt) {
            answerVibeOption(opt.origIdx);
          }
        } else if ((e.key === "Enter" || e.code === "Space") && ui.vibeChosenOrigIdx !== null) {
          e.preventDefault();
          pickNextVibeCard(ui.vibeCurrentId);
          renderVibeView();
        } else if (e.code === "Space") {
          e.preventDefault();
          const card = getCardById(ui.vibeCurrentId);
          if (card) speakText(card.scenario?.sentence);
        }
      }
    });

    // Mobile swipe for flashcards (Standalone & Pack Step 2)
    let fcTouchX = null;
    let fcTouchY = null;
    document.addEventListener(
      "touchstart",
      (e) => {
        if (!isOnFlashcardSurface() || !e.target.closest?.(".fc-stage-wrapper")) return;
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

  const APP_BUILD = "20261221v5";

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
