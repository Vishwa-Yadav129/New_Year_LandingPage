/* =========================================================
   HELLO 2027 — Ornate Strike of Midnight Celestial Clock
   Horology-grade Roman dial, glowing gem hour markers,
   starburst guilloché center, and dramatic 12:00:00 strike!
   ========================================================= */

(function (global) {
  'use strict';

  function initMidnightClock() {
    const svg = document.getElementById('midnightClockSvg');
    const shell = document.getElementById('clockShell');
    const hourHand = document.getElementById('clockHour');
    const minHand = document.getElementById('clockMinute');
    const secHand = document.getElementById('clockSecond');
    const clockStatus = document.getElementById('clockLiveLabel');
    const ticksGroup = document.getElementById('clockTicks');
    const numeralsGroup = document.getElementById('clockNumerals');
    const raysGroup = document.getElementById('clockRays');

    if (!svg || !hourHand || !minHand || !secHand) return;

    const NS = 'http://www.w3.org/2000/svg';
    const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    const cx = 190;
    const cy = 190;

    // Subtle starburst guilloché rays inside the dial center
    if (raysGroup) {
      for (let i = 0; i < 36; i++) {
        const ang = (i * 10 - 90) * (Math.PI / 180);
        const major = i % 3 === 0;
        const r1 = 22;
        const r2 = major ? 96 : 72;
        const l = document.createElementNS(NS, 'line');
        l.setAttribute('x1', (cx + Math.cos(ang) * r1).toFixed(2));
        l.setAttribute('y1', (cy + Math.sin(ang) * r1).toFixed(2));
        l.setAttribute('x2', (cx + Math.cos(ang) * r2).toFixed(2));
        l.setAttribute('y2', (cy + Math.sin(ang) * r2).toFixed(2));
        l.setAttribute('stroke', major ? 'rgba(245,208,132,0.22)' : 'rgba(245,208,132,0.09)');
        l.setAttribute('stroke-width', major ? '1.3' : '0.8');
        raysGroup.appendChild(l);
      }
    }

    // 60 fine railway ticks + 12 luminous jewel hour dots
    if (ticksGroup) {
      for (let i = 0; i < 60; i++) {
        const ang = (i * 6 - 90) * (Math.PI / 180);
        const major = i % 5 === 0;
        const rOut = 166;
        const rIn = major ? 150 : 158;
        const line = document.createElementNS(NS, 'line');
        line.setAttribute('x1', (cx + Math.cos(ang) * rIn).toFixed(2));
        line.setAttribute('y1', (cy + Math.sin(ang) * rIn).toFixed(2));
        line.setAttribute('x2', (cx + Math.cos(ang) * rOut).toFixed(2));
        line.setAttribute('y2', (cy + Math.sin(ang) * rOut).toFixed(2));
        line.setAttribute('stroke', major ? '#fff2cf' : 'rgba(242,202,125,0.42)');
        line.setAttribute('stroke-width', major ? '2.6' : '1.0');
        line.setAttribute('stroke-linecap', 'round');
        ticksGroup.appendChild(line);

        if (major) {
          const gem = document.createElementNS(NS, 'circle');
          gem.setAttribute('cx', (cx + Math.cos(ang) * 175).toFixed(2));
          gem.setAttribute('cy', (cy + Math.sin(ang) * 175).toFixed(2));
          gem.setAttribute('r', i === 0 ? '4.5' : '2.6');
          gem.setAttribute('fill', i === 0 ? '#ffd87a' : i % 15 === 0 ? '#ff9c6e' : '#8ed6ff');
          ticksGroup.appendChild(gem);
        }
      }
    }

    // Elegant Roman numerals
    if (numeralsGroup) {
      for (let i = 0; i < 12; i++) {
        const ang = (i * 30 - 90) * (Math.PI / 180);
        const r = 128;
        const txt = document.createElementNS(NS, 'text');
        txt.setAttribute('x', (cx + Math.cos(ang) * r).toFixed(2));
        txt.setAttribute('y', (cy + Math.sin(ang) * r + 7).toFixed(2));
        txt.setAttribute('text-anchor', 'middle');
        txt.setAttribute('fill', i === 0 ? '#fff5d4' : '#e8cb8e');
        txt.setAttribute('font-family', 'Cormorant Garamond, Georgia, serif');
        txt.setAttribute('font-size', i === 0 ? '26' : i % 3 === 0 ? '22' : '18');
        txt.setAttribute('font-weight', i === 0 ? '700' : '500');
        txt.textContent = romans[i];
        numeralsGroup.appendChild(txt);
      }
    }

    let strikeMode = false;

    function renderClock() {
      if (strikeMode) {
        hourHand.setAttribute('transform', `rotate(0 ${cx} ${cy})`);
        minHand.setAttribute('transform', `rotate(0 ${cx} ${cy})`);
        secHand.setAttribute('transform', `rotate(0 ${cx} ${cy})`);
        if (shell) shell.classList.add('is-striking');
        if (clockStatus) clockStatus.textContent = '12 : 00 : 00 · MIDNIGHT 2027';
        return;
      }

      if (shell) shell.classList.remove('is-striking');
      const now = new Date();
      const s = now.getSeconds();
      const m = now.getMinutes();
      const h = now.getHours() % 12;

      secHand.setAttribute('transform', `rotate(${(s * 6).toFixed(1)} ${cx} ${cy})`);
      minHand.setAttribute('transform', `rotate(${(m * 6 + s * 0.1).toFixed(1)} ${cx} ${cy})`);
      hourHand.setAttribute('transform', `rotate(${(h * 30 + m * 0.5).toFixed(1)} ${cx} ${cy})`);

      if (clockStatus) {
        clockStatus.textContent = now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
      }
    }

    renderClock();
    setInterval(renderClock, 1000);

    return {
      setStrikeMode(active) {
        strikeMode = Boolean(active);
        renderClock();
      },
    };
  }

  global.initMidnightClock = initMidnightClock;
})(window);
