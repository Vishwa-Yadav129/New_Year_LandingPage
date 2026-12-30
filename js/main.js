/* =========================================================
   HELLO 2027 — Main Interactive Controller
   Navy Edition: Hero Skyline · Strike of Midnight Clock ·
   Midnight in Ahmedabad · Sky Lanterns Preview · Resolutions ·
   Keepsake Card · Wish Jar · Final Wishes
   ========================================================= */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    resolutions: 'hello2027_resolutions_v2',
  };

  const DEFAULT_RESOLUTIONS = [
    { id: 'r1', text: 'Build & celebrate a creative project I am proud of', category: 'craft', done: true, starred: true },
    { id: 'r2', text: 'Read 12 inspiring books across design & life', category: 'growth', done: false, starred: true },
    { id: 'r3', text: 'Enjoy peaceful morning walks along the riverfront', category: 'health', done: false, starred: false },
    { id: 'r4', text: 'Create unforgettable memories with close friends', category: 'joy', done: false, starred: false },
  ];

  const TOASTS = [
    { quote: '“To code that compiles with a smile, lanterns that carry your brightest hopes, and a 2027 filled with warmth.”', author: '01 / 04  ·  A NEW BEGINNING' },
    { quote: '“May midnight in Ahmedabad light up your spirit with the courage to chase every dream that excites you.”', author: '02 / 04  ·  FOR THE DREAMERS' },
    { quote: '“Here is to golden mornings, calm minds, generous hearts, and friendships that glow brighter each season.”', author: '03 / 04  ·  WITH GRATITUDE' },
    { quote: '“Keep your wishes tucked safely in the jar — 2027 is ready to surprise you in the best ways.”', author: '04 / 04  ·  A NEW BEGINNING' },
  ];

  function loadJSON(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (_e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_e) {}
  }
  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  const toastStack = document.getElementById('toastStack');
  function showToast(msg, type) {
    if (!toastStack) return;
    const el = document.createElement('div');
    el.className = 'toast-msg' + (type === 'error' ? ' is-error' : '');
    el.textContent = msg;
    toastStack.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-show'));
    setTimeout(() => { el.classList.remove('is-show'); setTimeout(() => el.remove(), 350); }, 2900);
  }

  // Synthesized warm Web Audio chimes
  let soundOn = false;
  let audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }
  function playChime() {
    if (!soundOn) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = notes[Math.floor(Math.random() * notes.length)];
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.15);
  }

  function fireConfetti(originEl) {
    if (typeof window.confetti !== 'function') return;
    const colors = ['#FFF1CF', '#F2CA7D', '#FF9F68', '#C58BFF', '#7CE8FF'];
    if (originEl && typeof originEl.getBoundingClientRect === 'function') {
      const r = originEl.getBoundingClientRect();
      window.confetti({
        particleCount: 55,
        spread: 68,
        origin: {
          x: Math.min(0.92, Math.max(0.08, (r.left + r.width / 2) / window.innerWidth)),
          y: Math.min(0.9, Math.max(0.1, (r.top + r.height / 2) / window.innerHeight)),
        },
        colors,
      });
    } else {
      window.confetti({ particleCount: 80, angle: 62, spread: 72, origin: { x: 0.14, y: 0.7 }, colors });
      window.confetti({ particleCount: 80, angle: 118, spread: 72, origin: { x: 0.86, y: 0.7 }, colors });
    }
    playChime();
  }

  function initPreloader(done) {
    const pre = document.getElementById('preloader');
    const fill = document.getElementById('preloaderFill');
    if (!pre || !fill) { document.body.classList.remove('is-loading'); done(); return; }
    let p = 0;
    const t = setInterval(() => {
      p = Math.min(1, p + 0.1);
      fill.style.transform = `scaleX(${p})`;
      if (p >= 1) {
        clearInterval(t);
        setTimeout(() => { pre.classList.add('is-done'); document.body.classList.remove('is-loading'); done(); }, 180);
      }
    }, 50);
  }

  function runAnimations() {
    if (typeof window.gsap === 'undefined') return;
    const gsap = window.gsap;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('[data-hero-anim]', { y: 22, opacity: 0, duration: 0.85, stagger: 0.08, clearProps: 'transform,opacity' })
      .from('[data-hero-digit]', { yPercent: 108, opacity: 0, duration: 0.95, stagger: 0.07, clearProps: 'transform,opacity' }, '-=0.65')
      .fromTo('.year-digit-old', { yPercent: 0, opacity: 0.85 }, { yPercent: -108, opacity: 0, duration: 0.95 }, '-=0.78')
      .fromTo('[data-hero-digit-last]', { yPercent: 108, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.95 }, '<');

    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(window.ScrollTrigger);
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.78,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });
    }
  }

  function initNavigation() {
    const header = document.getElementById('siteHeader');
    const toggle = document.getElementById('menuToggle');
    const menu = document.getElementById('mobileMenu');
    const closeBtn = document.getElementById('mobileCloseBtn');
    const soundBtn = document.getElementById('soundToggle');

    window.addEventListener('scroll', () => header.classList.toggle('is-scrolled', window.scrollY > 28), { passive: true });
    header.classList.toggle('is-scrolled', window.scrollY > 28);

    const openMenu = () => { menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false'); document.body.classList.add('menu-open'); };
    const closeMenu = () => { menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); document.body.classList.remove('menu-open'); };

    toggle.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', closeMenu);
    document.querySelectorAll('[data-mobile-link]').forEach((l) => l.addEventListener('click', closeMenu));

    soundBtn.addEventListener('click', () => {
      soundOn = !soundOn;
      soundBtn.classList.toggle('is-on', soundOn);
      soundBtn.setAttribute('aria-pressed', String(soundOn));
      if (soundOn) { ensureAudio(); playChime(); showToast('Celebration chimes ON'); }
      else showToast('Chimes muted');
    });

    document.getElementById('headerCelebrateBtn').addEventListener('click', () => {
      fireConfetti();
      if (window._ahdFW) window._ahdFW.grandFinale();
      showToast('Happy New Year 2027! ✦');
    });
    document.getElementById('mobileCelebrateBtn').addEventListener('click', () => { closeMenu(); fireConfetti(); });
    document.getElementById('footerCelebrateBtn').addEventListener('click', () => { fireConfetti(); showToast('Cheers to 2027! ✦'); });
    document.getElementById('backToTopBtn').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.getElementById('footerResetDataBtn').addEventListener('click', () => {
      localStorage.clear();
      showToast('Saved data reset — reloading…');
      setTimeout(() => location.reload(), 550);
    });
  }

  function initCountdownAndClock(clockCtrl) {
    const target = new Date('2027-01-01T00:00:00').getTime();
    const start = new Date('2026-01-01T00:00:00').getTime();
    const cdD = document.getElementById('cdDays');
    const cdH = document.getElementById('cdHours');
    const cdM = document.getElementById('cdMinutes');
    const cdS = document.getElementById('cdSeconds');
    const heroClock = document.getElementById('heroClockLive');
    const footerClock = document.getElementById('footerLiveClock');
    const pctEl = document.getElementById('yearProgressPct');
    const fillEl = document.getElementById('yearProgressFill');
    const detailEl = document.getElementById('yearProgressDetail');
    const banner = document.getElementById('midnightBanner');
    const previewBtn = document.getElementById('previewMidnightBtn');
    const copyBtn = document.getElementById('copyCountdownBtn');

    let previewMode = false;

    function tickDigit(el, val) {
      const s = String(val).padStart(2, '0');
      if (el.textContent !== s) { el.textContent = s; el.classList.remove('is-tick'); void el.offsetWidth; el.classList.add('is-tick'); }
    }

    function update() {
      const nowD = new Date();
      const now = nowD.getTime();
      if (footerClock) footerClock.textContent = nowD.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      const diff = previewMode ? 0 : Math.max(0, target - now);
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);

      tickDigit(cdD, d); tickDigit(cdH, h); tickDigit(cdM, m); tickDigit(cdS, s);
      if (heroClock) heroClock.textContent = diff === 0 ? '✦ 12:00 · WELCOME 2027' : `${String(d).padStart(2, '0')}D : ${String(h).padStart(2, '0')}H : ${String(m).padStart(2, '0')}M : ${String(s).padStart(2, '0')}S`;

      const pct = previewMode ? 100 : Math.min(100, Math.max(0, ((now - start) / (target - start)) * 100));
      pctEl.textContent = pct.toFixed(2) + '%';
      fillEl.style.width = pct + '%';

      const isMidnight = diff === 0;
      banner.hidden = !isMidnight;
      if (clockCtrl) clockCtrl.setStrikeMode(isMidnight);
      detailEl.textContent = isMidnight
        ? 'Midnight has arrived — Happy New Year 2027!'
        : `${(diff / 3600000).toFixed(1)} hours until the clock strikes 2027.`;
    }

    previewBtn.addEventListener('click', () => {
      previewMode = !previewMode;
      previewBtn.textContent = previewMode ? 'Return to Live Clock' : 'Preview 12:00 Strike ✦';
      if (previewMode) {
        fireConfetti();
        if (window._heroFW) window._heroFW.grandFinale();
        if (window._ahdFW) window._ahdFW.grandFinale();
        showToast('12:00 New Year Strike activated ✦');
      }
      update();
    });

    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(`${cdD.textContent}d ${cdH.textContent}h ${cdM.textContent}m ${cdS.textContent}s until 2027! — Hello 2027`);
        showToast('Countdown copied!');
      } catch (_e) { showToast('Clipboard unavailable.', 'error'); }
    });

    update();
    setInterval(update, 1000);
  }

  function initFireworksAndLanterns() {
    if (typeof window.FireworksEngine === 'function') {
      const heroCanvas = document.getElementById('heroCanvas');
      if (heroCanvas) {
        window._heroFW = new window.FireworksEngine(heroCanvas, {
          mode: 'hero',
          palette: 'gold',
          autoShow: true,
          autoInterval: 2300,
          skyRatio: 0.72,
        });
      }
      document.getElementById('heroLaunchBtn').addEventListener('click', () => {
        if (window._heroFW) window._heroFW.grandFinale();
        fireConfetti();
        showToast('Sky filled with fireworks! ✦');
      });

      const ahdCanvas = document.getElementById('ahmedabadCanvas');
      if (ahdCanvas) {
        const burstEl = document.getElementById('fwBurstCount');
        const labelEl = document.getElementById('fwStyleLabel');
        const promptEl = document.getElementById('fireworksPrompt');
        const names = { festive: 'Festive', gold: 'Royal Gold', violet: 'Violet Spark', coral: 'Coral Rose', teal: 'River Teal' };
        let autoOn = true;

        const ahdFW = new window.FireworksEngine(ahdCanvas, {
          mode: 'ahmedabad',
          palette: 'festive',
          autoShow: true,
          autoInterval: 1750,
          skyRatio: 0.56,
          waterReflectionY: 0.57,
          onBurst: (c) => { if (burstEl) burstEl.textContent = String(c); },
          onSound: () => playChime(),
        });
        window._ahdFW = ahdFW;

        ahdCanvas.addEventListener('pointerdown', () => promptEl.classList.add('is-soft'));

        document.querySelectorAll('[data-fw-style]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const st = btn.getAttribute('data-fw-style');
            ahdFW.setStyle(st);
            document.querySelectorAll('[data-fw-style]').forEach((b) => b.classList.toggle('is-active', b === btn));
            labelEl.textContent = names[st] || st;
            ahdFW.launchRandom(st);
            promptEl.classList.add('is-soft');
          });
        });

        document.getElementById('fwLaunchBtn').addEventListener('click', () => { ahdFW.launchRandom(); promptEl.classList.add('is-soft'); });
        document.getElementById('fwFinaleBtn').addEventListener('click', () => { ahdFW.grandFinale(); fireConfetti(); promptEl.classList.add('is-soft'); showToast('Ahmedabad Grand Finale! ✦'); });
        document.getElementById('fwAutoBtn').addEventListener('click', (e) => {
          autoOn = !autoOn;
          ahdFW.setAutoShow(autoOn);
          e.currentTarget.textContent = `Auto: ${autoOn ? 'ON' : 'OFF'}`;
        });
        document.getElementById('fwClearBtn').addEventListener('click', () => ahdFW.clear());
      }
    }

    // Inline Interactive Sky Lanterns Section (inside landing page!)
    const lanternsCanvas = document.getElementById('inlineLanternsCanvas');
    if (lanternsCanvas && typeof window.SkyLanternsScene === 'function') {
      const counter = document.getElementById('inlineLanternCounter');
      const form = document.getElementById('customLanternForm');
      const input = document.getElementById('customLanternInput');

      const lScene = new window.SkyLanternsScene(lanternsCanvas, {
        initialCount: 20,
        ambientSpawn: true,
        onRelease: (n) => {
          if (counter) counter.textContent = `${n} RELEASED`;
        },
      });

      document.querySelectorAll('[data-wish-label]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const r = btn.getBoundingClientRect();
          const cRect = lanternsCanvas.getBoundingClientRect();
          lScene.release(btn.getAttribute('data-wish-label'), r.left - cRect.left + r.width / 2);
          playChime();
          showToast(`${btn.getAttribute('data-wish-label')} lantern released! 🏮`);
        });
      });

      lanternsCanvas.addEventListener('pointerdown', (e) => {
        const r = lanternsCanvas.getBoundingClientRect();
        const labels = ['Hope', 'Magic', '2027', 'Light', 'Dreams', 'Peace'];
        lScene.release(labels[Math.floor(Math.random() * labels.length)], e.clientX - r.left);
        playChime();
      });

      if (form && input) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const txt = input.value.trim() || 'Happy 2027';
          lScene.release(txt, lanternsCanvas.clientWidth / 2);
          playChime();
          input.value = '';
          showToast('Your wish lantern rose into the sky! 🏮');
        });
      }
    }
  }

  function initResolutions() {
    const form = document.getElementById('resForm');
    const input = document.getElementById('resInput');
    const cat = document.getElementById('resCategory');
    const listEl = document.getElementById('resList');
    const emptyEl = document.getElementById('resEmpty');
    const pctEl = document.getElementById('resPct');
    const ring = document.getElementById('resRingFill');
    const doneEl = document.getElementById('resDoneCount');
    const totalEl = document.getElementById('resTotalCount');
    const starEl = document.getElementById('resPriorityCount');
    const moodEl = document.getElementById('resMood');

    const CIRC = 2 * Math.PI * 76;
    let items = loadJSON(STORAGE_KEYS.resolutions, DEFAULT_RESOLUTIONS);
    let filter = 'all';

    function render() {
      const doneCount = items.filter((i) => i.done).length;
      const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;
      pctEl.textContent = pct + '%';
      ring.style.strokeDashoffset = String(CIRC * (1 - pct / 100));
      doneEl.textContent = String(doneCount);
      totalEl.textContent = String(items.length);
      starEl.textContent = String(items.filter((i) => i.starred).length);
      moodEl.textContent = pct === 100 ? 'All 2027 goals achieved — extraordinary!' : pct >= 50 ? 'Glowing momentum — keep shining!' : 'Every joyful year begins with one honest promise.';

      const shown = items.filter((i) => filter === 'all' ? true : filter === 'starred' ? i.starred : i.category === filter);
      emptyEl.hidden = shown.length > 0;
      const icons = { craft: '◆', growth: '✧', health: '♡', joy: '☀' };
      listEl.innerHTML = shown.map((i) => `
        <li class="res-item${i.done ? ' is-done' : ''}" data-id="${escapeHTML(i.id)}" data-cat="${escapeHTML(i.category)}">
          <button type="button" class="res-check" data-action="toggle" aria-label="Toggle goal">${i.done ? '✓' : ''}</button>
          <div class="res-content"><p class="res-text">${escapeHTML(i.text)}</p><span class="res-cat-pill">${icons[i.category] || '✦'} ${escapeHTML(i.category)}</span></div>
          <div class="res-actions">
            <button type="button" class="res-icon-action${i.starred ? ' is-starred' : ''}" data-action="star">${i.starred ? '★' : '☆'}</button>
            <button type="button" class="res-icon-action is-delete" data-action="delete">✕</button>
          </div>
        </li>`).join('');
      saveJSON(STORAGE_KEYS.resolutions, items);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const t = input.value.trim();
      if (!t) { showToast('Write a goal first.', 'error'); return; }
      items.unshift({ id: 'r_' + Date.now(), text: t, category: cat.value, done: false, starred: false });
      input.value = '';
      render();
      showToast('Added to your 2027 list ✦');
    });

    document.querySelectorAll('[data-preset]').forEach((chip) => {
      chip.addEventListener('click', () => {
        items.unshift({ id: 'r_' + Date.now() + Math.random(), text: chip.getAttribute('data-preset'), category: chip.getAttribute('data-preset-cat'), done: false, starred: false });
        render();
        showToast('Quick goal added!');
      });
    });

    document.querySelectorAll('[data-res-filter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        filter = tab.getAttribute('data-res-filter');
        document.querySelectorAll('[data-res-filter]').forEach((t) => t.classList.toggle('is-active', t === tab));
        render();
      });
    });

    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const id = btn.closest('.res-item').getAttribute('data-id');
      const item = items.find((x) => x.id === id);
      if (!item) return;
      const act = btn.getAttribute('data-action');
      if (act === 'toggle') { item.done = !item.done; if (item.done) { fireConfetti(btn); showToast('Milestone complete! ✦'); } }
      else if (act === 'star') item.starred = !item.starred;
      else if (act === 'delete') items = items.filter((x) => x.id !== id);
      render();
    });

    document.getElementById('clearDoneResBtn').addEventListener('click', () => { items = items.filter((i) => !i.done); render(); showToast('Cleared completed goals.'); });
    document.getElementById('exportResBtn').addEventListener('click', () => {
      const txt = items.map((i) => `[${i.done ? 'x' : ' '}] ${i.text} (${i.category})`).join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['HELLO 2027 RESOLUTIONS\n\n' + txt], { type: 'text/plain' }));
      a.download = 'hello-2027-resolutions.txt';
      a.click();
    });

    render();
  }

  function initWishesCarousel() {
    const q = document.getElementById('toastQuote');
    const a = document.getElementById('toastAuthor');
    const dotsWrap = document.getElementById('toastDots');
    if (!q || !a || !dotsWrap) return;
    let idx = 0;

    dotsWrap.innerHTML = TOASTS.map((_, i) => `<button type="button" class="toast-dot${i === 0 ? ' is-active' : ''}" data-dot="${i}" aria-label="Wish ${i + 1}"></button>`).join('');
    const dots = dotsWrap.querySelectorAll('.toast-dot');

    function show(n) {
      idx = (n + TOASTS.length) % TOASTS.length;
      q.textContent = TOASTS[idx].quote;
      a.textContent = TOASTS[idx].author;
      dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
    }

    document.getElementById('toastPrevBtn').addEventListener('click', () => show(idx - 1));
    document.getElementById('toastNextBtn').addEventListener('click', () => show(idx + 1));
    dots.forEach((d) => d.addEventListener('click', () => show(Number(d.getAttribute('data-dot')))));
    document.getElementById('finalToastBtn').addEventListener('click', () => { fireConfetti(); showToast('Happy New Year 2027! ✦'); });
    setInterval(() => { if (!document.hidden) show(idx + 1); }, 6500);
  }

  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    const clockCtrl = typeof window.initMidnightClock === 'function' ? window.initMidnightClock() : null;
    initCountdownAndClock(clockCtrl);
    initFireworksAndLanterns();
    initResolutions();
    if (typeof window.initKeepsakeCard === 'function') window.initKeepsakeCard({ notify: showToast, celebrate: fireConfetti });
    if (typeof window.initWishJar === 'function') window.initWishJar({ notify: showToast, celebrate: fireConfetti });
    runAnimations();
  });
})();
