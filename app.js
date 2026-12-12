(() => {
  const config = window.PORTFOLIO_CONFIG;
  const sectionsData = config.sections;
  const count = sectionsData.length;

  const root = document.documentElement;
  const sectionEls = Array.from(document.querySelectorAll(".section"));
  const topNav = document.getElementById("top-nav");
  const sideRail = document.getElementById("side-rail");
  const counterCurrent = document.getElementById("counter-current");
  const crtScanlines = document.getElementById("crt-scanlines");

  // ==================== ЗАПОЛНЕНИЕ HERO («КТО Я») + 5 ВИДОВ РАСШИФРОВКИ НИКА ====================
  const p = config.profile;
  const heroNameEl = document.getElementById("hero-name");
  document.getElementById("hero-avatar").src = p.avatar;
  document.getElementById("hero-role").textContent = p.role;

  // Создаём DOM-узлы букв ОДИН раз, чтобы хромовый перелив никогда не сбрасывался
  heroNameEl.innerHTML = p.name
    .split("")
    .map((ch, i) => `<span class="h-char-wrap" style="--ci:${i}"><span class="h-char">${ch === " " ? "\u00A0" : ch}</span></span>`)
    .join("");
  const heroCharEls = Array.from(heroNameEl.querySelectorAll(".h-char"));

  const DECODE_MODES = [
    { chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*", order: "ltr" },       // 1. Классика слева направо
    { chars: "01", order: "rtl" },                                              // 2. Бинарная справа налево
    { chars: "アイウエオカキクケコサシスセソタチツテト01", order: "edges" },         // 3. Катакана от краёв к центру
    { chars: "0123456789ABCDEF", order: "center" },                             // 4. Hex от центра к краям
    { chars: "░▒▓█▀▄◈◇◆✦♰", order: "random" },                                 // 5. Тёмные блоки в случайном порядке
  ];

  let scrambleInterval = null;
  let lastDecodeMode = -1;

  function buildRevealOrder(len, modeOrder) {
    const indices = Array.from({ length: len }, (_, i) => i);
    if (modeOrder === "rtl") return indices.reverse();
    if (modeOrder === "edges") {
      const res = [];
      let l = 0;
      let r = len - 1;
      while (l <= r) {
        res.push(l++);
        if (l <= r) res.push(r--);
      }
      return res;
    }
    if (modeOrder === "center") {
      const mid = (len - 1) / 2;
      return indices.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid));
    }
    if (modeOrder === "random") {
      for (let i = len - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      return indices;
    }
    return indices; // ltr
  }

  function runDecodeEffect(forcedModeIdx = null) {
    const finalText = p.name;
    const len = finalText.length;

    let modeIdx = forcedModeIdx;
    if (modeIdx === null) {
      do {
        modeIdx = Math.floor(Math.random() * DECODE_MODES.length);
      } while (modeIdx === lastDecodeMode);
    }
    lastDecodeMode = modeIdx;

    const mode = DECODE_MODES[modeIdx];
    const revealOrder = buildRevealOrder(len, mode.order);
    const rankOf = new Array(len);
    revealOrder.forEach((charIdx, stepPos) => {
      rankOf[charIdx] = stepPos;
    });

    let progress = 0;
    clearInterval(scrambleInterval);
    scrambleInterval = setInterval(() => {
      heroCharEls.forEach((span, idx) => {
        if (rankOf[idx] < progress) {
          span.textContent = finalText[idx];
        } else {
          span.textContent = mode.chars[Math.floor(Math.random() * mode.chars.length)];
        }
      });

      progress += 0.42;
      if (progress >= len) {
        clearInterval(scrambleInterval);
        heroCharEls.forEach((span, idx) => {
          span.textContent = finalText[idx];
        });
      }
    }, 30);
  }

  setTimeout(() => runDecodeEffect(0), 220);
  heroNameEl.addEventListener("pointerenter", () => {
    runDecodeEffect();
    playHoverSound();
  });

  const pillarsWrap = document.getElementById("hero-pillars");
  p.pillars.forEach((item) => {
    const card = document.createElement("div");
    card.className = "pillar-card";
    card.innerHTML = `<div class="pillar-title">${item.title}</div><div class="pillar-desc">${item.desc}</div>`;
    pillarsWrap.appendChild(card);
  });

  const statsWrap = document.getElementById("hero-stats");
  p.stats.forEach((s) => {
    const div = document.createElement("div");
    div.className = "stat-chip";
    div.innerHTML = `<span class="stat-val" id="${s.id}">${s.value}</span><span class="stat-lbl">${s.label}</span>`;
    statsWrap.appendChild(div);
  });

  // ==================== ЗАПОЛНЕНИЕ СЕКЦИЙ И НАВИГАЦИИ ====================
  const navPills = [];
  const railDots = [];

  sectionsData.forEach((data, idx) => {
    const el = sectionEls[idx];
    if (el && idx > 0) {
      el.querySelector('[data-field="badge"]').textContent = data.badge;
      el.querySelector('[data-field="title"]').textContent = data.title;
      el.querySelector('[data-field="subtitle"]').textContent = data.subtitle;
      el.querySelector('[data-field="description"]').textContent = data.description;

      const tagsWrap = el.querySelector('[data-field="tags"]');
      data.tags.forEach((t) => {
        const span = document.createElement("span");
        span.className = "tag";
        span.textContent = t;
        tagsWrap.appendChild(span);
      });

      const actionsWrap = el.querySelector('[data-field="actions"]');
      if (data.primaryBtn) {
        if (data.primaryBtn.comingSoon) {
          const badge = document.createElement("span");
          badge.className = "btn-coming-soon";
          badge.innerHTML = `<span class="soon-dot"></span><span>${data.primaryBtn.label}</span>`;
          actionsWrap.appendChild(badge);
        } else {
          const a = document.createElement("a");
          a.className = "btn-primary";
          a.href = data.primaryBtn.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.innerHTML = `<span>${data.primaryBtn.label}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 12h14M13 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>`;
          actionsWrap.appendChild(a);
        }
      }
      if (data.secondaryBtn) {
        const a = document.createElement("a");
        a.className = "btn-ghost";
        a.href = data.secondaryBtn.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = data.secondaryBtn.label;
        actionsWrap.appendChild(a);
      }
      if (data.tertiaryBtn) {
        const a = document.createElement("a");
        a.className = "btn-ghost";
        a.href = data.tertiaryBtn.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = data.tertiaryBtn.label;
        actionsWrap.appendChild(a);
      }
    }

    const pill = document.createElement("a");
    pill.href = `#${data.id}`;
    pill.className = "nav-pill";
    pill.textContent = data.navLabel;
    topNav.appendChild(pill);
    navPills.push(pill);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "rail-dot";
    dot.setAttribute("aria-label", data.navLabel);
    dot.addEventListener("click", () => {
      sectionEls[idx].scrollIntoView({ behavior: "smooth" });
    });
    sideRail.appendChild(dot);
    railDots.push(dot);
  });

  // 3D-наклон карточек
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateY(${(x * 8).toFixed(2)}deg) rotateX(${(-y * 8).toFixed(2)}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  });

  // ==================== ЖИВАЯ СТАТИСТИКА DISCORD (PUBLIC INVITE API) ====================
  async function loadDiscordLiveStats() {
    const code = config.discordInviteCode;
    if (!code) return;
    const pill = document.getElementById("dc-live-pill");
    try {
      const res = await fetch(
        `https://discord.com/api/v10/invites/${code}?with_counts=true&with_expiration=true`
      );
      if (!res.ok) throw new Error("Discord API error");
      const data = await res.json();

      if (typeof data.approximate_presence_count === "number") {
        document.getElementById("dc-online-count").textContent = data.approximate_presence_count;
      }
      if (typeof data.approximate_member_count === "number") {
        const members = data.approximate_member_count;
        document.getElementById("dc-member-count").textContent = members;
        const heroStat = document.getElementById("stat-dc");
        if (heroStat) heroStat.textContent = `${members}`;
      }
      if (data.guild && data.guild.name) {
        document.getElementById("dc-server-title").textContent = data.guild.name;
      }
      if (pill) pill.textContent = "● LIVE DISCORD";
    } catch {
      if (pill) pill.textContent = "DISCORD";
    }
  }
  loadDiscordLiveStats();

  // ==================== ПРОЦЕДУРНЫЙ ЗВУК (АВТОВКЛЮЧЕНИЕ + РАЗНЫЙ ЗВУК ПОД КАЖДЫЙ ПРОЕКТ) ====================
  let audioCtx = null;
  let soundEnabled = true;
  let ambientWanted = true; // Автоматом включён по умолчанию
  let ambientOn = false;
  let ambientNodes = null;
  let gameDroneNodes = null;
  let previewingGameAudio = false;

  const audioToggleBtn = document.getElementById("audio-toggle");
  const audioToggleLabel = document.getElementById("audio-toggle-label");

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  // Автозапуск звука при первом же взаимодействии (политика браузеров требует 1 жест пользователя)
  const autoStartAudio = () => {
    const ctx = ensureAudio();
    if (ctx && ambientWanted && !ambientOn) {
      startAmbient();
    }
    if (ctx && ctx.state === "running") {
      window.removeEventListener("pointerdown", autoStartAudio);
      window.removeEventListener("keydown", autoStartAudio);
      window.removeEventListener("wheel", autoStartAudio);
      window.removeEventListener("touchstart", autoStartAudio);
    }
  };
  window.addEventListener("pointerdown", autoStartAudio, { passive: true });
  window.addEventListener("keydown", autoStartAudio, { passive: true });
  window.addEventListener("wheel", autoStartAudio, { passive: true });
  window.addEventListener("touchstart", autoStartAudio, { passive: true });

  // Пробуем запустить сразу при загрузке (сработает, если браузер разрешает автозвук)
  setTimeout(() => {
    const ctx = ensureAudio();
    if (ctx && ctx.state === "running" && ambientWanted && !ambientOn) {
      startAmbient();
    }
  }, 150);

  // Лёгкий приятный тактильный звук при наведении на кнопки
  let lastHoverAt = 0;
  function playHoverSound() {
    if (!soundEnabled || !audioCtx || audioCtx.state !== "running") return;
    const nowMs = performance.now();
    if (nowMs - lastHoverAt < 45) return;
    lastHoverAt = nowMs;

    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(620 + Math.random() * 90, t);
    osc.frequency.exponentialRampToValueAtTime(920, t + 0.045);

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.032, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);

    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  function bindHoverSounds() {
    const selector =
      "a.btn-primary, a.btn-ghost, a.quick-card, a.nav-pill, a.tg-mini-icon, button.arcade-btn, button.rail-dot, button.audio-toggle";
    document.querySelectorAll(selector).forEach((el) => {
      el.addEventListener("pointerenter", playHoverSound);
    });

    // При наведении на карточку 100 Circles of Hell в Hero — мягко подмешиваем мрачный трек игры
    const quickGame = document.querySelector(".quick-game");
    if (quickGame) {
      quickGame.addEventListener("pointerenter", () => {
        previewingGameAudio = true;
        updateAmbientForSection();
      });
      quickGame.addEventListener("pointerleave", () => {
        previewingGameAudio = false;
        updateAmbientForSection();
      });
    }
  }
  bindHoverSounds();

  // Звуковое сопровождение: мрачный дрон ТОЛЬКО для 100 Circles of Hell (на остальных секциях — тишина + UI-звуки)
  let customAudioEl = null;

  // Тот самый мрачный гул/дрон специально для 100 Circles of Hell (старт строго с 0 громкости, без щелчка!)
  let lastScrollPos = 0;

  function ensureGameDrone(ctx) {
    if (gameDroneNodes) return gameDroneNodes;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0, ctx.currentTime);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(280, ctx.currentTime);
    filter.Q.setValueAtTime(1.3, ctx.currentTime);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(0.16, ctx.currentTime);
    lfoGain.gain.setValueAtTime(75, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const freqs = [73.42, 110.0, 155.56]; // Мрачный D-тритон
    const oscs = freqs.map((f, i) => {
      const o = ctx.createOscillator();
      o.type = i === 0 ? "sine" : "triangle";
      o.frequency.setValueAtTime(f, ctx.currentTime);
      o.detune.setValueAtTime((i - 1) * 7, ctx.currentTime);
      const og = ctx.createGain();
      og.gain.setValueAtTime(i === 0 ? 0.5 : 0.25, ctx.currentTime);
      o.connect(og);
      og.connect(filter);
      o.start();
      return o;
    });

    filter.connect(master);
    master.connect(ctx.destination);
    gameDroneNodes = { oscs, filter, master, lfo };
    return gameDroneNodes;
  }

  function startAmbient() {
    const ctx = ensureAudio();
    if (!ctx || ambientOn) return;

    if (config.musicUrl) {
      if (!customAudioEl) {
        customAudioEl = new Audio(config.musicUrl);
        customAudioEl.loop = true;
        customAudioEl.volume = 0.25;
      }
      customAudioEl.play().catch(() => {});
    } else {
      ensureGameDrone(ctx);
    }

    ambientOn = true;
    ambientWanted = true;
    updateGameAudioByScroll(lastScrollPos);
    audioToggleBtn.classList.add("is-on");
    audioToggleBtn.setAttribute("aria-pressed", "true");
    audioToggleLabel.textContent = "ЗВУК: ВКЛ";
  }

  function stopAmbient() {
    ambientWanted = false;

    if (customAudioEl) customAudioEl.pause();

    if (gameDroneNodes && audioCtx) {
      const { oscs, master, lfo } = gameDroneNodes;
      const t = audioCtx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(0, t, 0.12);
      setTimeout(() => {
        oscs.forEach((o) => { try { o.stop(); } catch {} });
        try { lfo.stop(); } catch {}
      }, 450);
      gameDroneNodes = null;
    }

    ambientOn = false;
    audioToggleBtn.classList.remove("is-on");
    audioToggleBtn.setAttribute("aria-pressed", "false");
    audioToggleLabel.textContent = "ЗВУК: ВЫКЛ";
  }

  // Плавное нарастание громкости по мере приближения к секции 100 Circles of Hell
  function updateGameAudioByScroll(pos) {
    lastScrollPos = pos;
    if (!ambientOn || !audioCtx || audioCtx.state !== "running" || !gameDroneNodes) return;

    const dist = Math.abs(pos - 1);
    const raw = clamp(1 - dist * 1.12, 0, 1);
    const smooth = raw * raw * (3 - 2 * raw); // плавная S-кривая
    const level = previewingGameAudio ? Math.max(smooth, 0.45) : smooth;
    const targetGain = level * 0.062;

    const t = audioCtx.currentTime;
    gameDroneNodes.master.gain.setTargetAtTime(targetGain, t, 0.14);
  }

  function updateAmbientForSection() {
    updateGameAudioByScroll(lastScrollPos);
  }

  audioToggleBtn.addEventListener("click", () => {
    if (ambientOn) {
      stopAmbient();
    } else {
      ambientWanted = true;
      startAmbient();
    }
  });

  // Реалистичный стук костей по деревянному столу (серия щелчков + перекат)
  function playDiceRollSound() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 7 коротких ударов костей с затуханием
    const hits = [0.0, 0.055, 0.11, 0.175, 0.25, 0.34, 0.44];
    hits.forEach((offset, idx) => {
      const t = now + offset;
      const gainVal = (0.28 - idx * 0.025) * (0.85 + Math.random() * 0.3);

      // Короткий шум удара (дерево/кость)
      const bufSize = Math.floor(ctx.sampleRate * 0.032);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.22));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(900 + Math.random() * 900, t);
      filter.Q.setValueAtTime(2.6, t);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(gainVal, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(t);

      // Резонансный деревянно-костяной «тук»
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420 + Math.random() * 340, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.04);

      const oGain = ctx.createGain();
      oGain.gain.setValueAtTime(gainVal * 0.75, t);
      oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.042);

      osc.connect(oGain);
      oGain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.045);
    });
  }

  // Щелчок латунного штифта по металлическому лезвию Лохотрона
  function playPegTickSound(intensity = 0.7) {
    if (!audioCtx || audioCtx.state !== "running") return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = "square";
    osc.frequency.setValueAtTime(680 + intensity * 260, t);
    osc.frequency.exponentialRampToValueAtTime(180, t + 0.025);

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.07 * intensity, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.028);

    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.03);
  }

  // ==================== НЕПРЕРЫВНЫЙ ПЛАВНЫЙ СКРОЛЛ И ПЕРЕЛИВАНИЕ ЦВЕТОВ (БЕЗ LAYOUT THRASHING) ====================
  const isMobile = window.matchMedia("(max-width: 960px), (pointer: coarse)").matches;
  let activeIndex = 0;
  let currentAccent = [...sectionsData[0].theme.accent];
  let lastScrollY = -9999;
  let cachedCenters = [];
  let lastAccentStr = "";
  let lastGlowStr = "";
  let lastBgStr = "";

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpRgb(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t)),
    ];
  }

  function cacheSectionCenters() {
    cachedCenters = sectionEls.map((el) => el.offsetTop + el.offsetHeight * 0.5);
  }

  function getContinuousScrollIndex(scrollY) {
    if (!cachedCenters.length) cacheSectionCenters();
    const viewCenter = scrollY + window.innerHeight * 0.5;

    if (viewCenter <= cachedCenters[0]) return 0;
    if (viewCenter >= cachedCenters[count - 1]) return count - 1;

    for (let i = 0; i < count - 1; i++) {
      if (viewCenter >= cachedCenters[i] && viewCenter <= cachedCenters[i + 1]) {
        const span = Math.max(1, cachedCenters[i + 1] - cachedCenters[i]);
        return i + (viewCenter - cachedCenters[i]) / span;
      }
    }
    return 0;
  }

  function updateThemeFromScroll(force = false) {
    const sy = window.scrollY;
    if (!force && sy === lastScrollY) return;

    const dy = lastScrollY === -9999 ? 0 : sy - lastScrollY;
    lastScrollY = sy;

    const pos = getContinuousScrollIndex(sy);
    const idxA = clamp(Math.floor(pos), 0, count - 1);
    const idxB = clamp(idxA + 1, 0, count - 1);
    const frac = clamp(pos - idxA, 0, 1);

    const tA = sectionsData[idxA].theme;
    const tB = sectionsData[idxB].theme;

    const accent = lerpRgb(tA.accent, tB.accent, frac);
    const glow = lerpRgb(tA.glow, tB.glow, frac);
    const bg = lerpRgb(tA.bg, tB.bg, frac);

    currentAccent = accent;
    const accentStr = accent.join(", ");
    const glowStr = glow.join(", ");
    const bgStr = bg.join(", ");

    if (accentStr !== lastAccentStr) {
      lastAccentStr = accentStr;
      root.style.setProperty("--accent-rgb", accentStr);
    }
    if (glowStr !== lastGlowStr) {
      lastGlowStr = glowStr;
      root.style.setProperty("--glow-rgb", glowStr);
    }
    if (bgStr !== lastBgStr) {
      lastBgStr = bgStr;
      root.style.setProperty("--bg-rgb", bgStr);
    }

    const gameDist = Math.abs(pos - 1);
    if (!isMobile) {
      const crtAlpha = clamp(1 - gameDist * 1.15, 0, 1) * 0.55;
      crtScanlines.style.opacity = crtAlpha.toFixed(3);
    }
    updateGameAudioByScroll(pos);

    const nearest = clamp(Math.round(pos), 0, count - 1);
    if (nearest !== activeIndex) {
      activeIndex = nearest;
      syncHUD(activeIndex);
    }

    if (gameDist < 0.85 && Math.abs(dy) > 0.5 && !wheelSpinning) {
      wheelAngle = (wheelAngle + dy * 0.0045) % (Math.PI * 2);
      checkPegKick(Math.abs(dy) * 0.08, false);
      wheelDirty = true;
    }
  }

  function syncHUD(idx) {
    counterCurrent.textContent = sectionsData[idx].index;
    navPills.forEach((pEl, i) => pEl.classList.toggle("is-active", i === idx));
    railDots.forEach((dEl, i) => dEl.classList.toggle("is-active", i === idx));
    updateAmbientForSection(idx);
  }

  // ==================== PS1 BAYER 4x4 DITHERING ====================
  const BAYER_4X4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5,
  ];

  function applyPS1Dither(ctx, w, h, colorLevels = 24, ditherStrength = 0.52) {
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const scale = (ditherStrength / colorLevels) * 255;

    for (let y = 0; y < h; y++) {
      const row = (y & 3) << 2;
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) << 2;
        if (d[i + 3] === 0) continue;
        const b = BAYER_4X4[row + (x & 3)] / 16 - 0.5;
        const offset = b * scale;

        for (let c = 0; c < 3; c++) {
          const v = clamp(d[i + c] + offset, 0, 255) / 255;
          d[i + c] = Math.round((Math.floor(v * colorLevels + 0.5) / colorLevels) * 255);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // ==================== PS1 ЛОХОТРОН ====================
  const wheelCanvas = document.getElementById("ps1-wheel-canvas");
  const wCtx = wheelCanvas.getContext("2d", { willReadFrequently: true });
  const wheelResultEl = document.getElementById("wheel-result");
  const spinBtn = document.getElementById("spin-wheel-btn");

  const SECTORS = [
    { label: "СЕЙВ", weight: 32, color: "#287042", text: "#f0e6cf" },
    { label: "ГЛАЗ", weight: 18, color: "#941e24", text: "#f0e6cf" },
    { label: "УХО", weight: 18, color: "#8f481a", text: "#f0e6cf" },
    { label: "РУКА", weight: 18, color: "#731720", text: "#f0e6cf" },
    { label: "СМЕРТЬ", weight: 14, color: "#141011", text: "#ff3b47" },
  ];
  const TOTAL_WEIGHT = SECTORS.reduce((s, x) => s + x.weight, 0);

  let wheelAngle = 0.35;
  let wheelVel = 0;
  let wheelSpinning = false;
  let wheelDirty = true;
  let pointerKick = 0;
  let lastPegIdx = -1;

  function triggerSpin() {
    ensureAudio();
    if (wheelSpinning) return;
    wheelSpinning = true;
    wheelDirty = true;
    wheelVel = 13.5 + Math.random() * 5.8;
    wheelResultEl.textContent = "КРУТИТСЯ...";
    wheelResultEl.style.color = "#e8b85a";
  }

  spinBtn.addEventListener("click", triggerSpin);
  wheelCanvas.addEventListener("click", triggerSpin);

  function checkPegKick(speedFactor, withSound) {
    const norm = ((wheelAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const pegIdx = Math.floor(norm / ((Math.PI * 2) / 16));
    if (pegIdx !== lastPegIdx) {
      lastPegIdx = pegIdx;
      const power = clamp(0.35 + speedFactor * 0.05, 0.25, 1);
      pointerKick = -0.52 * power;
      if (withSound) playPegTickSound(power);
    }
  }

  function getSectorAtPointer() {
    const local = ((-wheelAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    let acc = 0;
    for (let i = 0; i < SECTORS.length; i++) {
      const span = (SECTORS[i].weight / TOTAL_WEIGHT) * Math.PI * 2;
      if (local >= acc && local < acc + span) return SECTORS[i];
      acc += span;
    }
    return SECTORS[0];
  }

  function drawPS1Wheel(dt) {
    const pointerMoving = Math.abs(pointerKick) > 0.004;
    if (!wheelDirty && !wheelSpinning && !pointerMoving) return;

    if (pointerMoving) {
      pointerKick += (0 - pointerKick) * Math.min(1, dt * 18);
      if (Math.abs(pointerKick) <= 0.004) pointerKick = 0;
    }

    if (wheelSpinning) {
      wheelAngle = (wheelAngle + wheelVel * dt) % (Math.PI * 2);
      const friction = 2.75;
      wheelVel = Math.max(0, wheelVel - friction * dt * (0.44 + wheelVel * 0.085));
      checkPegKick(wheelVel, true);

      if (wheelVel <= 0.05) {
        wheelSpinning = false;
        const landed = getSectorAtPointer();
        wheelResultEl.textContent = landed.label === "СМЕРТЬ" ? "💀 СМЕРТЬ" : `ВЫПАЛО: ${landed.label}`;
        wheelResultEl.style.color = landed.label === "СЕЙВ" ? "#4ade80" : "#ff4450";
      }
    }

    wheelDirty = false;

    const W = wheelCanvas.width;
    const H = wheelCanvas.height;
    const cx = W / 2;
    const cy = H / 2 + 8;
    const R = 78;

    const bgGrad = wCtx.createRadialGradient(cx, cy - 38, 12, cx, cy, 125);
    bgGrad.addColorStop(0, "#2a1b16");
    bgGrad.addColorStop(0.55, "#120a09");
    bgGrad.addColorStop(1, "#070405");
    wCtx.fillStyle = bgGrad;
    wCtx.fillRect(0, 0, W, H);

    wCtx.fillStyle = "#26201d";
    wCtx.fillRect(cx - 11, cy, 22, H - cy);
    wCtx.fillStyle = "#181412";
    wCtx.fillRect(cx + 4, cy, 7, H - cy);

    wCtx.beginPath();
    wCtx.arc(cx, cy, R + 8, 0, Math.PI * 2);
    wCtx.fillStyle = "#241f1d";
    wCtx.fill();
    wCtx.lineWidth = 2;
    wCtx.strokeStyle = "#473c35";
    wCtx.stroke();

    wCtx.save();
    wCtx.translate(cx, cy);
    wCtx.rotate(wheelAngle);

    let startA = -Math.PI / 2;
    SECTORS.forEach((sec) => {
      const span = (sec.weight / TOTAL_WEIGHT) * Math.PI * 2;
      const endA = startA + span;

      wCtx.beginPath();
      wCtx.moveTo(0, 0);
      wCtx.arc(0, 0, R, startA, endA);
      wCtx.closePath();
      wCtx.fillStyle = sec.color;
      wCtx.fill();
      wCtx.lineWidth = 2;
      wCtx.strokeStyle = "#161110";
      wCtx.stroke();

      wCtx.save();
      wCtx.rotate(startA + span / 2);
      wCtx.textAlign = "right";
      wCtx.textBaseline = "middle";
      wCtx.fillStyle = sec.text;
      wCtx.font = 'bold 9px "JetBrains Mono", monospace';
      wCtx.fillText(sec.label, R - 13, 0);
      wCtx.restore();

      startA = endA;
    });

    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const px = Math.cos(a) * (R + 2);
      const py = Math.sin(a) * (R + 2);
      wCtx.beginPath();
      wCtx.arc(px, py, 2.7, 0, Math.PI * 2);
      wCtx.fillStyle = "#c29438";
      wCtx.fill();
      wCtx.strokeStyle = "#2b1c0c";
      wCtx.lineWidth = 1;
      wCtx.stroke();
    }

    wCtx.beginPath();
    wCtx.arc(0, 0, 15, 0, Math.PI * 2);
    wCtx.fillStyle = "#100d0d";
    wCtx.fill();
    wCtx.lineWidth = 2;
    wCtx.strokeStyle = "#4a3e36";
    wCtx.stroke();

    wCtx.beginPath();
    wCtx.arc(0, 0, 6.5, 0, Math.PI * 2);
    wCtx.fillStyle = "#d61f24";
    wCtx.fill();

    wCtx.restore();

    wCtx.fillStyle = "#26201d";
    wCtx.fillRect(cx - 10, cy - R - 20, 20, 14);
    wCtx.strokeStyle = "#4d4139";
    wCtx.strokeRect(cx - 10, cy - R - 20, 20, 14);

    wCtx.save();
    wCtx.translate(cx, cy - R - 12);
    wCtx.rotate(pointerKick);
    wCtx.beginPath();
    wCtx.moveTo(-6, 0);
    wCtx.lineTo(6, 0);
    wCtx.lineTo(0, 24);
    wCtx.closePath();
    wCtx.fillStyle = "#d61f24";
    wCtx.fill();
    wCtx.strokeStyle = "#f0d9a8";
    wCtx.lineWidth = 1;
    wCtx.stroke();
    wCtx.restore();

    applyPS1Dither(wCtx, W, H, 22, 0.55);
  }

  // ==================== PS1 КОСТИ СО ЗВУКОМ ====================
  const diceCanvas = document.getElementById("ps1-dice-canvas");
  const dCtx = diceCanvas.getContext("2d", { willReadFrequently: true });
  const rollDiceBtn = document.getElementById("roll-dice-btn");

  const DICE_STATE = [
    { style: "normal", value: 1, rot: -0.06, vel: 0 },
    { style: "cursed", value: 6, rot: 0.05, vel: 0 },
    { style: "joker", value: 5, rot: -0.04, vel: 0 },
  ];

  const PIP_MAP = {
    1: [[0.5, 0.5]],
    2: [[0.28, 0.28], [0.72, 0.72]],
    3: [[0.28, 0.28], [0.5, 0.5], [0.72, 0.72]],
    4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]],
    5: [[0.28, 0.28], [0.72, 0.28], [0.5, 0.5], [0.28, 0.72], [0.72, 0.72]],
    6: [[0.28, 0.24], [0.72, 0.24], [0.28, 0.5], [0.72, 0.5], [0.28, 0.76], [0.72, 0.76]],
  };

  let diceRollingTime = 0;
  let diceDirty = true;

  function rollDice() {
    playDiceRollSound();
    diceRollingTime = 0.55;
    diceDirty = true;
    DICE_STATE.forEach((die) => {
      die.vel = (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 8);
    });
  }

  rollDiceBtn.addEventListener("click", rollDice);
  diceCanvas.addEventListener("click", rollDice);

  function drawSingleDie(ctx, x, y, size, die) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(die.rot);

    const half = size / 2;
    let bg = "#e3d6bd";
    let rim = "#8f8069";
    let pip = die.value === 1 ? "#b81c21" : "#141418";

    if (die.style === "cursed") {
      bg = "#14080a";
      rim = "#e01f26";
      pip = "#ff4d3d";
    } else if (die.style === "joker") {
      bg = "#2e123d";
      rim = "#f5bd33";
      pip = "#ffdb4d";
    }

    ctx.fillStyle = "#080506";
    ctx.fillRect(-half + 3, -half + 4, size, size);

    ctx.fillStyle = rim;
    ctx.fillRect(-half, -half, size, size);
    ctx.fillStyle = bg;
    ctx.fillRect(-half + 3, -half + 3, size - 6, size - 6);

    if (die.style === "joker") {
      ctx.fillStyle = pip;
      ctx.font = 'bold 20px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("★", 0, 1);
    } else {
      const pips = PIP_MAP[die.value] || PIP_MAP[1];
      const pr = die.value === 1 ? 4.4 : 3.2;
      pips.forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(-half + px * size, -half + py * size, pr, 0, Math.PI * 2);
        ctx.fillStyle = pip;
        ctx.fill();
      });
    }

    ctx.restore();
  }

  function drawPS1Dice(dt) {
    if (!diceDirty && diceRollingTime <= 0) return;

    if (diceRollingTime > 0) {
      diceRollingTime = Math.max(0, diceRollingTime - dt);
      DICE_STATE.forEach((die) => {
        die.rot += die.vel * dt;
        if (Math.random() < 0.35) {
          die.value = 1 + Math.floor(Math.random() * 6);
        }
      });
      if (diceRollingTime === 0) {
        DICE_STATE.forEach((die) => {
          die.rot = (Math.random() - 0.5) * 0.16;
          die.value = 1 + Math.floor(Math.random() * 6);
        });
      }
    }
    diceDirty = false;

    const W = diceCanvas.width;
    const H = diceCanvas.height;
    dCtx.fillStyle = "#120c0b";
    dCtx.fillRect(0, 0, W, H);

    dCtx.strokeStyle = "#221816";
    dCtx.lineWidth = 1;
    dCtx.beginPath();
    dCtx.moveTo(0, H - 8);
    dCtx.lineTo(W, H - 8);
    dCtx.stroke();

    drawSingleDie(dCtx, W * 0.22, H * 0.5, 40, DICE_STATE[0]);
    drawSingleDie(dCtx, W * 0.5, H * 0.5, 42, DICE_STATE[1]);
    drawSingleDie(dCtx, W * 0.78, H * 0.5, 40, DICE_STATE[2]);

    applyPS1Dither(dCtx, W, H, 20, 0.5);
  }

  // ==================== АТМОСФЕРНЫЕ ЧАСТИЦЫ ====================
  const pCanvas = document.getElementById("particles-canvas");
  const pCtx = pCanvas.getContext("2d");
  let particles = [];

  function resizeParticles() {
    pCanvas.width = window.innerWidth;
    pCanvas.height = window.innerHeight;
  }

  function initParticles() {
    resizeParticles();
    const total = isMobile ? 16 : Math.min(44, Math.floor(window.innerWidth / 32));
    particles = Array.from({ length: total }, () => ({
      x: Math.random() * pCanvas.width,
      y: Math.random() * pCanvas.height,
      r: 1.2 + Math.random() * 2.0,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -0.25 - Math.random() * 0.65,
      alpha: 0.15 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  let frameCounter = 0;

  function drawParticles(time) {
    // На телефоне рисуем частицы в 30 FPS — вдвое меньше нагрузки при той же плавности
    if (isMobile && frameCounter % 2 !== 0) return;

    pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
    const mode = sectionsData[activeIndex].theme.particleMode;
    const [r, g, b] = currentAccent;
    const stepMul = isMobile ? 2 : 1;

    for (const pt of particles) {
      if (mode === "embers") {
        pt.y += pt.vy * 1.45 * stepMul;
        pt.x += Math.sin(time * 0.0016 + pt.phase) * 0.5 * stepMul;
      } else if (mode === "glass") {
        pt.y += pt.vy * 0.45 * stepMul;
        pt.x += Math.cos(time * 0.001 + pt.phase) * 0.35 * stepMul;
      } else if (mode === "pulse") {
        pt.y += pt.vy * 0.55 * stepMul;
        pt.x += Math.sin(time * 0.0014 + pt.phase) * 0.45 * stepMul;
      } else {
        pt.y += pt.vy * 0.6 * stepMul;
        pt.x += pt.vx * stepMul;
      }

      if (pt.y < -10) {
        pt.y = pCanvas.height + 10;
        pt.x = Math.random() * pCanvas.width;
      } else if (pt.y > pCanvas.height + 10) {
        pt.y = -10;
        pt.x = Math.random() * pCanvas.width;
      }
      if (pt.x < -10) pt.x = pCanvas.width + 10;
      if (pt.x > pCanvas.width + 10) pt.x = -10;

      const flicker = 0.65 + 0.35 * Math.sin(time * 0.003 + pt.phase);
      pCtx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(pt.alpha * flicker).toFixed(3)})`;
      if (isMobile) {
        const s = pt.r * 2;
        pCtx.fillRect(pt.x, pt.y, s, s);
      } else {
        pCtx.beginPath();
        pCtx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        pCtx.fill();
      }
    }
  }

  window.addEventListener("resize", () => {
    resizeParticles();
    cacheSectionCenters();
    updateThemeFromScroll(true);
  });

  // ==================== ГЛАВНЫЙ ЦИКЛ (60 FPS) ====================
  let lastTime = performance.now();

  function loop(now) {
    frameCounter++;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    updateThemeFromScroll(false);
    drawPS1Wheel(dt);
    drawPS1Dice(dt);
    drawParticles(now);

    requestAnimationFrame(loop);
  }

  initParticles();
  cacheSectionCenters();
  syncHUD(0);
  updateThemeFromScroll(true);
  requestAnimationFrame(loop);
})();
