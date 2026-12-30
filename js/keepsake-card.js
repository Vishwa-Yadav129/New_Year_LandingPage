/* =========================================================
   HELLO 2027 — Ornate Heirloom Keepsake New Year Card
   3D flip front/back, corner gold filigree, perforated stamp
   with postmark cancellation waves, ribbon wax seal & PNG export.
   ========================================================= */

(function (global) {
  'use strict';

  const WISHES = [
    'May 2027 bring radiant health, joyful laughter, bold creativity, and warm evenings shared with the people you treasure most.',
    'Here is to fresh chapters in Ahmedabad and beyond — fearless curiosity, peaceful mornings, and dreams that unfold with grace.',
    'As midnight rings in 2027, keep this keepsake close: may every step forward feel lighter, brighter, and deeply yours.',
    'Wishing you golden opportunities, meaningful friendships, and small everyday miracles across all 365 days of 2027.',
    'Cheers to late-night breakthroughs, sunrise coffees, kind company, and a year that makes your heart genuinely proud.',
  ];

  const THEMES = {
    royal: { bgTop: '#0a1c42', bgBottom: '#030a1e', accent: '#f6d590', border: 'rgba(242,202,125,0.48)', text: '#fdf6e6', muted: '#b9c6e4' },
    parchment: { bgTop: '#fdf5e0', bgBottom: '#edd8ac', accent: '#8b551b', border: 'rgba(139,85,27,0.4)', text: '#162040', muted: '#5a5042' },
    crimson: { bgTop: '#3c1428', bgBottom: '#140c24', accent: '#ffd391', border: 'rgba(255,204,138,0.44)', text: '#fff5e7', muted: '#dec4cb' },
  };

  function wrapLines(ctx, text, maxWidth) {
    const words = (text || '').trim().split(/\s+/);
    const lines = [];
    let line = '';
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i];
      } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  function initKeepsakeCard(hooks) {
    const notify = (hooks && hooks.notify) || (() => {});
    const celebrate = (hooks && hooks.celebrate) || (() => {});

    const recipientIn = document.getElementById('cardRecipient');
    const senderIn = document.getElementById('cardSender');
    const sealIn = document.getElementById('cardMonogram');
    const dedicationIn = document.getElementById('cardDedication');
    const messageIn = document.getElementById('cardMessage');
    const charCount = document.getElementById('cardCharCount');

    const card = document.getElementById('keepsakeCard');
    const pRecipient = document.getElementById('ksRecipient');
    const pSender = document.getElementById('ksSender');
    const pSeal = document.getElementById('ksWaxSeal');
    const pMessage = document.getElementById('ksMessage');
    const pBackNote = document.getElementById('ksBackNote');

    const shuffleBtn = document.getElementById('shuffleWishBtn');
    const flipBtn = document.getElementById('flipCardBtn');
    const downloadBtn = document.getElementById('downloadCardBtn');
    const copyBtn = document.getElementById('copyCardBtn');
    const themeBtns = document.querySelectorAll('[data-card-theme]');

    if (!card || !recipientIn) return;

    let currentTheme = 'royal';
    let wishIdx = 0;

    function sync() {
      const toVal = recipientIn.value.trim() || 'Dear Friend';
      pRecipient.textContent = toVal.endsWith(',') ? toVal : toVal + ',';
      pSender.textContent = senderIn.value.trim() || 'Vishwa';
      pSeal.textContent = (sealIn.value.trim() || '2027').toUpperCase();
      pMessage.textContent = messageIn.value.trim() || WISHES[0];
      pBackNote.textContent = dedicationIn.value.trim() || 'Sent from Ahmedabad with warmth and best wishes for 2027.';
      if (charCount) charCount.textContent = String(messageIn.value.length);
    }

    [recipientIn, senderIn, sealIn, dedicationIn, messageIn].forEach((el) => el.addEventListener('input', sync));

    themeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const theme = btn.getAttribute('data-card-theme');
        if (!THEMES[theme]) return;
        currentTheme = theme;
        themeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        card.classList.remove('theme-royal', 'theme-parchment', 'theme-crimson');
        card.classList.add('theme-' + theme);
      });
    });

    const toggleFlip = () => card.classList.toggle('is-flipped');
    flipBtn.addEventListener('click', toggleFlip);
    card.addEventListener('click', toggleFlip);

    shuffleBtn.addEventListener('click', () => {
      wishIdx = (wishIdx + 1) % WISHES.length;
      messageIn.value = WISHES[wishIdx];
      sync();
      notify('New keepsake wish loaded.');
    });

    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(`${pRecipient.textContent}\n\n${pMessage.textContent}\n\nWith warmth,\n${pSender.textContent}\n— Hello 2027 Keepsake`);
        notify('Keepsake message copied!');
      } catch (_e) { notify('Clipboard unavailable.', 'error'); }
    });

    downloadBtn.addEventListener('click', () => {
      const w = 1600;
      const h = 1000;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      const t = THEMES[currentTheme];

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, t.bgTop);
      grad.addColorStop(1, t.bgBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Soft celestial bokeh dust
      for (let i = 0; i < 65; i++) {
        ctx.globalAlpha = Math.random() * 0.35 + 0.08;
        ctx.fillStyle = t.accent;
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 3 + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Double ornate gold border
      ctx.strokeStyle = t.accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(48, 48, w - 96, h - 96);
      ctx.strokeStyle = t.border;
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 1.8;
      ctx.strokeRect(70, 70, w - 140, h - 140);
      ctx.setLineDash([]);

      // Ornate corner diamond brackets
      ctx.fillStyle = t.accent;
      [[48, 48], [w - 48, 48], [48, h - 48], [w - 48, h - 48]].forEach(([x, y]) => {
        ctx.beginPath();
        ctx.moveTo(x, y - 14);
        ctx.lineTo(x + 14, y);
        ctx.lineTo(x, y + 14);
        ctx.lineTo(x - 14, y);
        ctx.closePath();
        ctx.fill();
      });

      // Top postmark
      ctx.fillStyle = t.muted;
      ctx.font = '400 18px "Space Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('AHMEDABAD · 01 JAN 2027', 120, 148);
      ctx.fillStyle = t.accent;
      ctx.font = 'italic 600 40px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('New Year Keepsake', 120, 198);

      // Perforated stamp + wavy ink cancellation
      ctx.strokeStyle = t.accent;
      ctx.setLineDash([5, 6]);
      ctx.lineWidth = 3;
      ctx.strokeRect(w - 270, 114, 146, 122);
      ctx.setLineDash([]);
      ctx.textAlign = 'center';
      ctx.fillStyle = t.muted;
      ctx.font = '400 14px "Space Mono", monospace';
      ctx.fillText('AIR MAIL', w - 197, 152);
      ctx.fillStyle = t.accent;
      ctx.font = '700 40px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('2027', w - 197, 200);

      // Recipient & body
      ctx.fillStyle = t.accent;
      ctx.font = 'italic 600 76px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(pRecipient.textContent, w / 2, 365);

      ctx.strokeStyle = t.border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 140, 396);
      ctx.lineTo(w / 2 + 140, 396);
      ctx.stroke();

      ctx.fillStyle = t.text;
      ctx.font = '400 42px "Cormorant Garamond", Georgia, serif';
      const lines = wrapLines(ctx, pMessage.textContent, 1120);
      const startY = 486 - ((lines.length - 1) * 60) / 2;
      lines.forEach((ln, idx) => ctx.fillText(ln, w / 2, startY + idx * 60));

      // Bottom footer & ribboned wax seal
      ctx.strokeStyle = t.border;
      ctx.beginPath();
      ctx.moveTo(120, 742);
      ctx.lineTo(w - 120, 742);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = t.muted;
      ctx.font = '400 18px "Space Mono", monospace';
      ctx.fillText('WITH WARMTH,', 120, 800);
      ctx.fillStyle = t.text;
      ctx.font = 'italic 600 58px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(pSender.textContent, 120, 868);

      // Gold ribbon tails under wax seal
      const scx = w - 190;
      const scy = 824;
      ctx.fillStyle = '#c89a46';
      ctx.beginPath();
      ctx.moveTo(scx - 24, scy + 20);
      ctx.lineTo(scx - 42, scy + 94);
      ctx.lineTo(scx - 16, scy + 80);
      ctx.lineTo(scx, scy + 94);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(scx + 24, scy + 20);
      ctx.lineTo(scx + 42, scy + 94);
      ctx.lineTo(scx + 16, scy + 80);
      ctx.lineTo(scx, scy + 94);
      ctx.closePath();
      ctx.fill();

      const sealGrad = ctx.createRadialGradient(scx - 18, scy - 18, 6, scx, scy, 60);
      sealGrad.addColorStop(0, '#ff8e7a');
      sealGrad.addColorStop(0.55, '#b62d38');
      sealGrad.addColorStop(1, '#68111d');
      ctx.fillStyle = sealGrad;
      ctx.beginPath();
      ctx.arc(scx, scy, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd992';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(scx, scy, 46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fff5dc';
      ctx.font = '700 22px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pSeal.textContent, scx, scy + 2);

      const safe = (recipientIn.value.trim() || 'friend').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
      const link = document.createElement('a');
      link.download = `hello-2027-keepsake-${safe}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      celebrate(downloadBtn);
      notify('Ornate Keepsake Card PNG downloaded ✦');
    });

    sync();
  }

  global.initKeepsakeCard = initKeepsakeCard;
})(window);
