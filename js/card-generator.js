/* =========================================================
   HELLO 2027 — Personalized Greeting Card Studio
   Live 3D-tilt editorial card preview + crisp 1600x1000 PNG export
   ========================================================= */

(function (global) {
  'use strict';

  const WISH_PRESETS = [
    'May 2027 bring quiet confidence to your dreams, unexpected brilliance to your days, and warm company around every milestone you achieve.',
    'Here is to a year of fearless curiosity, meaningful craft, restful nights, and moments that glow long after midnight fades.',
    'May every chapter of 2027 surprise you with grace — opening doors you had not imagined and rewarding every steady step you took.',
    'Wishing you luminous mornings, bold ideas brought to life, laughter that echoes past curfew, and peace in every season of 2027.',
    'As the clock turns to 2027, may you keep what matters most, release what weighs you down, and step forward with unshakable light.',
    'Cheers to fresh notebooks, ambitious blueprints, unforgettable friendships, and a 2027 worthy of your highest hopes.',
  ];

  const CARD_THEMES = {
    obsidian: {
      bgTop: '#121116',
      bgBottom: '#060608',
      accent: '#DFC08B',
      accentSoft: 'rgba(223, 192, 139, 0.28)',
      textPrimary: '#F6F1E7',
      textMuted: '#B8AF9E',
      sealBg: '#DFC08B',
      sealText: '#09080B',
      glow: 'rgba(223, 192, 139, 0.16)',
    },
    champagne: {
      bgTop: '#EFE1C4',
      bgBottom: '#D6B882',
      accent: '#3B2C16',
      accentSoft: 'rgba(59, 44, 22, 0.28)',
      textPrimary: '#1A140B',
      textMuted: '#4E3C22',
      sealBg: '#19140C',
      sealText: '#EBD3A5',
      glow: 'rgba(255, 250, 236, 0.45)',
    },
    celestial: {
      bgTop: '#0E1320',
      bgBottom: '#05070C',
      accent: '#E9CFA0',
      accentSoft: 'rgba(233, 207, 160, 0.3)',
      textPrimary: '#F7F3EB',
      textMuted: '#A7AFC0',
      sealBg: '#E9CFA0',
      sealText: '#0A0D16',
      glow: 'rgba(182, 200, 255, 0.14)',
    },
  };

  function wrapLines(ctx, text, maxWidth) {
    const words = (text || '').trim().split(/\s+/);
    const lines = [];
    let current = '';
    for (let i = 0; i < words.length; i++) {
      const test = current ? current + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = words[i];
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function initCardStudio(hooks) {
    const notify = (hooks && hooks.notify) || (() => {});
    const celebrate = (hooks && hooks.celebrate) || (() => {});

    const recipientInput = document.getElementById('cardRecipient');
    const senderInput = document.getElementById('cardSender');
    const monogramInput = document.getElementById('cardMonogram');
    const salutationSelect = document.getElementById('cardSalutation');
    const messageInput = document.getElementById('cardMessage');
    const charCount = document.getElementById('cardCharCount');
    const shuffleBtn = document.getElementById('shuffleWishBtn');
    const downloadBtn = document.getElementById('downloadCardBtn');
    const copyBtn = document.getElementById('copyCardBtn');
    const celebrateBtn = document.getElementById('celebrateCardBtn');
    const themeBtns = document.querySelectorAll('[data-card-theme]');

    const card = document.getElementById('liveGreetingCard');
    const tiltWrap = document.getElementById('cardTilt');
    const previewRecipient = document.getElementById('previewRecipient');
    const previewSender = document.getElementById('previewSender');
    const previewSeal = document.getElementById('previewSeal');
    const previewKicker = document.getElementById('previewKicker');
    const previewMessage = document.getElementById('previewMessage');

    if (!card || !recipientInput) return;

    let currentTheme = 'obsidian';
    let wishIdx = 0;

    function syncPreview() {
      const toVal = recipientInput.value.trim() || 'Dear Friend';
      const fromVal = senderInput.value.trim() || 'Vishwa';
      const sealVal = (monogramInput.value.trim() || '2027').toUpperCase();
      const kickerVal = salutationSelect.value || 'A New Beginning';
      const msgVal = messageInput.value.trim() || WISH_PRESETS[0];

      previewRecipient.textContent = toVal.endsWith(',') ? toVal : toVal + ',';
      previewSender.textContent = fromVal;
      previewSeal.textContent = sealVal;
      previewKicker.textContent = kickerVal;
      previewMessage.textContent = msgVal;

      if (charCount) charCount.textContent = String(messageInput.value.length);
    }

    [recipientInput, senderInput, monogramInput, salutationSelect, messageInput].forEach((el) => {
      el.addEventListener('input', syncPreview);
      el.addEventListener('change', syncPreview);
    });

    themeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const theme = btn.getAttribute('data-card-theme');
        if (!CARD_THEMES[theme]) return;
        currentTheme = theme;
        themeBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-checked', String(active));
        });
        card.classList.remove('theme-obsidian', 'theme-champagne', 'theme-celestial');
        card.classList.add('theme-' + theme);
      });
    });

    shuffleBtn.addEventListener('click', () => {
      wishIdx = (wishIdx + 1) % WISH_PRESETS.length;
      messageInput.value = WISH_PRESETS[wishIdx];
      syncPreview();
      notify('New curated wish loaded.');
    });

    copyBtn.addEventListener('click', async () => {
      const text = [
        previewRecipient.textContent,
        '',
        previewMessage.textContent,
        '',
        'Warmly,',
        previewSender.textContent,
        '— Hello 2027 · A New Beginning',
      ].join('\n');

      try {
        await navigator.clipboard.writeText(text);
        notify('Greeting message copied to clipboard.');
      } catch (_err) {
        notify('Could not access clipboard automatically.', 'error');
      }
    });

    celebrateBtn.addEventListener('click', () => {
      celebrate(celebrateBtn);
      notify('Toast launched for your 2027 card ✦');
    });

    // Subtle 3D tilt + gold foil shimmer tracking
    if (tiltWrap && window.matchMedia('(pointer: fine)').matches) {
      tiltWrap.addEventListener('pointermove', (e) => {
        const r = tiltWrap.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * 10;
        const ry = (px - 0.5) * 12;
        card.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      });

      tiltWrap.addEventListener('pointerleave', () => {
        card.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg)';
      });
    }

    // Export high-resolution 1600×1000 Canvas PNG
    downloadBtn.addEventListener('click', () => {
      const w = 1600;
      const h = 1000;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      const t = CARD_THEMES[currentTheme];

      // Background gradient
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, t.bgTop);
      bg.addColorStop(1, t.bgBottom);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Radial center ambient glow
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.35, 30, w * 0.5, h * 0.35, 760);
      glow.addColorStop(0, t.glow);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Delicate celestial stardust
      for (let i = 0; i < 65; i++) {
        const sx = Math.random() * w;
        const sy = Math.random() * h;
        const sr = Math.random() * 2 + 0.5;
        ctx.globalAlpha = Math.random() * 0.45 + 0.1;
        ctx.fillStyle = t.accent;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Double architectural hairline frame
      ctx.strokeStyle = t.accentSoft;
      ctx.lineWidth = 2;
      ctx.strokeRect(54, 54, w - 108, h - 108);
      ctx.strokeStyle = t.accent;
      ctx.lineWidth = 1;
      ctx.strokeRect(70, 70, w - 140, h - 140);

      // Ornamental corner ticks
      const cLen = 30;
      ctx.lineWidth = 2.5;
      const corners = [
        [54, 54, 1, 1],
        [w - 54, 54, -1, 1],
        [54, h - 54, 1, -1],
        [w - 54, h - 54, -1, -1],
      ];
      corners.forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy + dy * cLen);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + dx * cLen, cy);
        ctx.stroke();
      });

      // Top metadata row
      ctx.fillStyle = t.textMuted;
      ctx.font = '400 19px "Space Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('EDITION XXVII', 120, 148);
      ctx.textAlign = 'right';
      ctx.fillText((salutationSelect.value || 'A New Beginning').toUpperCase(), w - 120, 148);

      // Central gold seal medallion
      const sealCx = w / 2;
      const sealCy = 162;
      ctx.fillStyle = t.sealBg;
      ctx.beginPath();
      ctx.arc(sealCx, sealCy, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = t.accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sealCx, sealCy, 56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = t.sealText;
      ctx.font = '600 22px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((monogramInput.value.trim() || '2027').toUpperCase(), sealCx, sealCy + 1);

      // Divider rule
      ctx.strokeStyle = t.accentSoft;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(220, 270);
      ctx.lineTo(w - 220, 270);
      ctx.stroke();

      // Recipient salutation
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = t.accent;
      ctx.font = 'italic 400 66px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(previewRecipient.textContent, w / 2, 378);

      // Wrapped message
      ctx.fillStyle = t.textPrimary;
      ctx.font = '300 40px "Cormorant Garamond", Georgia, serif';
      const lines = wrapLines(ctx, previewMessage.textContent, 1120);
      const lineHeight = 60;
      const startY = 472 - ((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, idx) => {
        ctx.fillText(line, w / 2, startY + idx * lineHeight);
      });

      // Signature footer
      ctx.strokeStyle = t.accentSoft;
      ctx.beginPath();
      ctx.moveTo(120, 742);
      ctx.lineTo(w - 120, 742);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = t.textMuted;
      ctx.font = '400 18px "Space Mono", monospace';
      ctx.fillText('WARMLY,', 120, 800);
      ctx.fillStyle = t.textPrimary;
      ctx.font = 'italic 400 52px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(previewSender.textContent, 120, 862);

      ctx.textAlign = 'right';
      ctx.fillStyle = t.textMuted;
      ctx.font = '400 18px "Space Mono", monospace';
      ctx.fillText('HELLO', w - 120, 796);
      ctx.fillStyle = t.accent;
      ctx.font = '300 78px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('2027', w - 120, 868);

      // Trigger download
      const safeName = (recipientInput.value.trim() || 'friend').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
      const link = document.createElement('a');
      link.download = `hello-2027-card-${safeName}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      celebrate(downloadBtn);
      notify('Luxury PNG greeting card downloaded.');
    });

    syncPreview();
  }

  global.initCardStudio = initCardStudio;
})(window);
