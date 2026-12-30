/* =========================================================
   HELLO 2027 — Grand Wide-Burst Fireworks Engine
   Large, wide, multi-layered shells with inner core, outer
   glitter willow trails, wide sky bloom & river reflections!
   ========================================================= */

(function (global) {
  'use strict';

  const PALETTES = {
    gold: ['#FFFDF2', '#FFE8B0', '#F5CB76', '#E4A346', '#FFFFFF'],
    festive: ['#FFE6A6', '#FF78B8', '#6CEEFF', '#C69BFF', '#FFD166', '#FFFFFF'],
    violet: ['#F7E6FF', '#C482FF', '#85B8FF', '#FFE4A3', '#FF94D6'],
    coral: ['#FFF2DC', '#FF995E', '#FF638A', '#FFD166', '#FFFFFF'],
    teal: ['#E8FFFF', '#63F5E4', '#5CE1FF', '#FFE39E', '#8AD8FF'],
  };

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const rand = (min, max) => Math.random() * (max - min) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  class Rocket {
    constructor(sx, sy, tx, ty, pal, onExplode) {
      this.x = sx;
      this.y = sy;
      this.tx = tx;
      this.ty = ty;
      this.pal = pal;
      this.onExplode = onExplode;
      const ang = Math.atan2(ty - sy, tx - sx);
      const dist = Math.hypot(tx - sx, ty - sy);
      const spd = clamp(dist * 0.025, 10, 17);
      this.vx = Math.cos(ang) * spd;
      this.vy = Math.sin(ang) * spd;
      this.trail = [];
      this.alive = true;
    }
    update() {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 12) this.trail.shift();
      this.x += this.vx;
      this.y += this.vy;
      if (Math.hypot(this.tx - this.x, this.ty - this.y) < 22 || this.y <= this.ty) {
        this.alive = false;
        this.onExplode(this.x, this.y, this.pal);
      }
    }
    draw(ctx) {
      if (this.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(this.trail[0].x, this.trail[0].y);
        for (let i = 1; i < this.trail.length; i++) ctx.lineTo(this.trail[i].x, this.trail[i].y);
        ctx.strokeStyle = 'rgba(255, 232, 180, 0.78)';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.arc(this.x, this.y, 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  class Spark {
    constructor(x, y, vx, vy, color, size, decay, gravity, drag, glitter) {
      this.x = x;
      this.y = y;
      this.px = x;
      this.py = y;
      this.vx = vx;
      this.vy = vy;
      this.color = color;
      this.size = size;
      this.alpha = 1;
      this.decay = decay;
      this.gravity = gravity;
      this.drag = drag;
      this.glitter = glitter;
      this.phase = rand(0, Math.PI * 2);
    }
    update() {
      this.px = this.x;
      this.py = this.y;
      this.vx *= this.drag;
      this.vy *= this.drag;
      this.vy += this.gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.alpha -= this.decay;
      this.phase += 0.35;
    }
    draw(ctx) {
      if (this.alpha <= 0) return;
      const flicker = this.glitter ? (Math.sin(this.phase) > -0.15 ? 1 : 0.3) : 1;
      ctx.globalAlpha = Math.max(0, this.alpha * flicker);
      ctx.strokeStyle = this.color;
      ctx.lineWidth = this.size;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(this.px, this.py);
      ctx.lineTo(this.x, this.y);
      ctx.stroke();

      if (this.glitter && this.alpha > 0.35) {
        ctx.fillStyle = '#FFFDF5';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  class FireworksEngine {
    constructor(canvas, options) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.opts = Object.assign(
        {
          mode: 'hero', // 'hero' | 'ahmedabad'
          palette: 'gold',
          autoShow: true,
          autoInterval: 1650,
          waterReflectionY: null,
          onBurst: null,
          onSound: null,
        },
        options || {}
      );

      this.w = 0;
      this.h = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.palette = this.opts.palette;
      this.autoShow = this.opts.autoShow;
      this.bursts = 0;
      this.rockets = [];
      this.sparks = [];
      this.flashes = [];
      this.isVisible = true;
      this.autoTimer = null;

      this.resize();
      this.bindEvents();
      this.restartAuto();
      // Immediate dramatic opening bursts so the sky is alive on first glance!
      setTimeout(() => { if (this.isVisible) this.launchRandom(this.palette); }, 350);
      if (this.opts.mode === 'ahmedabad') {
        setTimeout(() => { if (this.isVisible) this.launchRandom(this.palette); }, 850);
      }
      this.tick();
    }

    resize() {
      const rect = this.canvas.parentElement
        ? this.canvas.parentElement.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };
      this.w = Math.max(300, rect.width);
      this.h = Math.max(240, rect.height);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.w * this.dpr);
      this.canvas.height = Math.floor(this.h * this.dpr);
      this.canvas.style.width = this.w + 'px';
      this.canvas.style.height = this.h + 'px';
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    bindEvents() {
      window.addEventListener('resize', () => this.resize(), { passive: true });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
          entries.forEach((e) => (this.isVisible = e.isIntersecting));
        }).observe(this.canvas);
      }

      if (this.opts.mode === 'ahmedabad') {
        this.canvas.addEventListener('pointerdown', (e) => {
          const r = this.canvas.getBoundingClientRect();
          const tx = e.clientX - r.left;
          const ty = Math.min(this.h * 0.46, Math.max(48, e.clientY - r.top));
          this.launchAt(tx, ty, this.palette);
        });
      }
    }

    setStyle(st) { if (PALETTES[st]) this.palette = st; }
    setAutoShow(on) { this.autoShow = Boolean(on); this.restartAuto(); }

    restartAuto() {
      if (this.autoTimer) clearInterval(this.autoTimer);
      if (!this.autoShow) return;
      this.autoTimer = setInterval(() => {
        if (!this.isVisible || document.hidden || this.rockets.length > 6) return;
        this.launchRandom(this.palette);
      }, this.opts.autoInterval);
    }

    launchAt(tx, ty, palName) {
      const sy = this.opts.waterReflectionY ? this.h * this.opts.waterReflectionY : this.h * 0.96;
      const sx = clamp(tx + rand(-this.w * 0.14, this.w * 0.14), this.w * 0.08, this.w * 0.92);
      this.rockets.push(new Rocket(sx, sy, tx, ty, palName || this.palette, (x, y, p) => this.explode(x, y, p)));
    }

    launchRandom(palName) {
      const tx = rand(this.w * 0.12, this.w * 0.88);
      const maxH = this.opts.waterReflectionY ? this.h * 0.40 : this.h * 0.44;
      const ty = rand(this.h * 0.12, maxH);
      this.launchAt(tx, ty, palName || this.palette);
    }

    grandFinale() {
      const keys = this.opts.mode === 'hero' ? ['gold'] : ['festive', 'violet', 'coral', 'teal', 'gold'];
      for (let i = 0; i < 9; i++) {
        setTimeout(() => this.launchRandom(keys[i % keys.length]), i * 170);
      }
    }

    explode(x, y, palName) {
      const colors = PALETTES[palName] || PALETTES.gold;
      const isAhd = this.opts.mode === 'ahmedabad';
      this.bursts += 1;
      if (typeof this.opts.onBurst === 'function') this.opts.onBurst(this.bursts);
      if (typeof this.opts.onSound === 'function' && this.isVisible) this.opts.onSound();

      // Wide dramatic radial sky flash bloom
      const mainColor = pick(colors);
      this.flashes.push({ x, y, color: mainColor, alpha: isAhd ? 0.52 : 0.36, r: isAhd ? 195 : 140 });

      // Layer 1: WIDE giant outer willow/chrysanthemum burst (much bigger & wider!)
      const outerCount = isAhd ? 118 : 82;
      const maxSpd = isAhd ? 9.6 : 6.8;
      for (let i = 0; i < outerCount; i++) {
        const a = (Math.PI * 2 * i) / outerCount + rand(-0.04, 0.04);
        const s = rand(maxSpd * 0.52, maxSpd);
        this.sparks.push(
          new Spark(
            x, y,
            Math.cos(a) * s * 1.18, // extra horizontal width!
            Math.sin(a) * s * 0.96,
            pick(colors),
            rand(2.0, 3.4),
            rand(0.0085, 0.014),
            0.052,
            0.962,
            Math.random() > 0.45
          )
        );
      }

      // Layer 2: Crisp contrasting inner starburst crown ring!
      const innerCount = isAhd ? 44 : 28;
      const innerCol = pick(colors);
      const innerSpd = isAhd ? 4.4 : 3.2;
      for (let i = 0; i < innerCount; i++) {
        const a = (Math.PI * 2 * i) / innerCount;
        this.sparks.push(
          new Spark(
            x, y,
            Math.cos(a) * innerSpd * 1.12,
            Math.sin(a) * innerSpd * 0.95,
            innerCol,
            rand(2.2, 3.2),
            rand(0.012, 0.019),
            0.036,
            0.966,
            true
          )
        );
      }

      // Keep silky 60 FPS cap
      const maxSparks = isAhd ? 1350 : 800;
      if (this.sparks.length > maxSparks) this.sparks.splice(0, this.sparks.length - maxSparks);
    }

    clear() {
      this.rockets = [];
      this.sparks = [];
      this.flashes = [];
      this.ctx.clearRect(0, 0, this.w, this.h);
    }

    tick() {
      requestAnimationFrame(() => this.tick());
      if (!this.isVisible || document.hidden) return;
      const ctx = this.ctx;

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.fillRect(0, 0, this.w, this.h);
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Wide sky blooms + Sabarmati River shimmering reflections!
      for (let i = this.flashes.length - 1; i >= 0; i--) {
        const f = this.flashes[i];
        f.alpha *= 0.91;
        if (f.alpha < 0.02) { this.flashes.splice(i, 1); continue; }

        ctx.globalAlpha = f.alpha;
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        grad.addColorStop(0, f.color);
        grad.addColorStop(0.45, f.color + '44');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();

        if (this.opts.waterReflectionY) {
          const wy = this.h * this.opts.waterReflectionY;
          const refW = f.r * 0.72;
          const refGrad = ctx.createLinearGradient(0, wy, 0, this.h);
          refGrad.addColorStop(0, f.color);
          refGrad.addColorStop(0.7, f.color + '33');
          refGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = f.alpha * 0.44;
          ctx.fillStyle = refGrad;
          ctx.fillRect(f.x - refW, wy + 2, refW * 2, this.h - wy);
        }
      }

      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const rk = this.rockets[i];
        rk.update();
        if (rk.alive) rk.draw(ctx);
        else this.rockets.splice(i, 1);
      }

      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.update();
        if (sp.alpha > 0.015) sp.draw(ctx);
        else this.sparks.splice(i, 1);
      }

      ctx.restore();
      ctx.globalAlpha = 1;
    }
  }

  global.FireworksEngine = FireworksEngine;
})(window);
