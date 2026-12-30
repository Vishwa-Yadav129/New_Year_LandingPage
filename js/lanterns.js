/* =========================================================
   HELLO 2027 — Sky Lanterns Floating Canvas Engine
   Warm luminous amber lanterns with soft halos, gentle sway,
   starfield twinkle, and interactive wish labels.
   ========================================================= */

(function (global) {
  'use strict';

  const rand = (a, b) => Math.random() * (b - a) + a;

  class Lantern {
    constructor(w, h, opts) {
      opts = opts || {};
      this.x = opts.x !== undefined ? opts.x : rand(w * 0.08, w * 0.92);
      this.y = opts.y !== undefined ? opts.y : h + rand(18, 90);
      this.scale = opts.scale !== undefined ? opts.scale : rand(0.45, 1.15);
      this.vy = -rand(0.42, 0.92) * (0.65 + this.scale * 0.4);
      this.swayPhase = rand(0, Math.PI * 2);
      this.swaySpeed = rand(0.012, 0.026);
      this.swayAmp = rand(0.22, 0.58);
      this.label = opts.label || '';
      this.flickerPhase = rand(0, Math.PI * 2);
      this.alpha = opts.y !== undefined && opts.y < h ? 0.95 : 0;
      this.isHero = Boolean(opts.label);
    }

    update() {
      this.y += this.vy;
      this.swayPhase += this.swaySpeed;
      this.flickerPhase += 0.08;
      this.x += Math.sin(this.swayPhase) * this.swayAmp;
      if (this.alpha < 0.98) this.alpha = Math.min(0.98, this.alpha + 0.03);
    }

    draw(ctx) {
      const w = (this.isHero ? 34 : 26) * this.scale;
      const h = (this.isHero ? 44 : 34) * this.scale;
      const flicker = 0.88 + Math.sin(this.flickerPhase) * 0.12;

      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.globalAlpha = this.alpha * flicker;

      // Soft radial amber halo around lantern
      const halo = ctx.createRadialGradient(0, h * 0.1, w * 0.1, 0, 0, w * 2.15);
      halo.addColorStop(0, 'rgba(255, 206, 120, 0.52)');
      halo.addColorStop(0.45, 'rgba(244, 152, 82, 0.18)');
      halo.addColorStop(1, 'rgba(244, 152, 82, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, w * 2.15, 0, Math.PI * 2);
      ctx.fill();

      // Trapezoid paper lantern silhouette
      const topW = w * 0.42;
      const botW = w * 0.36;
      const midW = w * 0.52;
      const bodyGrad = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
      bodyGrad.addColorStop(0, '#f08a3c');
      bodyGrad.addColorStop(0.55, '#ffca70');
      bodyGrad.addColorStop(1, '#fff8e1');

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-topW, -h * 0.5);
      ctx.quadraticCurveTo(-midW, 0, -botW, h * 0.5);
      ctx.lineTo(botW, h * 0.5);
      ctx.quadraticCurveTo(midW, 0, topW, -h * 0.5);
      ctx.closePath();
      ctx.fill();

      // Vertical paper rib accent
      ctx.strokeStyle = 'rgba(186, 98, 38, 0.32)';
      ctx.lineWidth = Math.max(0.8, 1.1 * this.scale);
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.49);
      ctx.lineTo(0, h * 0.49);
      ctx.stroke();

      // Inner bright flame dot
      const flameGrad = ctx.createRadialGradient(0, h * 0.34, 0, 0, h * 0.34, w * 0.36);
      flameGrad.addColorStop(0, '#ffffff');
      flameGrad.addColorStop(0.5, 'rgba(255, 240, 190, 0.72)');
      flameGrad.addColorStop(1, 'rgba(255, 190, 90, 0)');
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.arc(0, h * 0.34, w * 0.36, 0, Math.PI * 2);
      ctx.fill();

      // Warm dark wooden rim base
      ctx.fillStyle = 'rgba(92, 48, 28, 0.65)';
      ctx.fillRect(-botW * 0.9, h * 0.47, botW * 1.8, Math.max(2, 2.6 * this.scale));

      // Floating wish label beneath lantern
      if (this.label) {
        ctx.globalAlpha = Math.min(1, this.alpha * 1.05);
        ctx.font = `600 ${Math.max(13, Math.round(17 * Math.min(1.15, this.scale + 0.15)))}px "Cormorant Garamond", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff3d4';
        ctx.shadowColor = 'rgba(16, 12, 36, 0.85)';
        ctx.shadowBlur = 10;
        ctx.fillText(this.label, 0, h * 0.5 + 22);
      }

      ctx.restore();
    }
  }

  class SkyLanternsScene {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.opts = Object.assign({ initialCount: 18, ambientSpawn: true, onRelease: null }, opts || {});
      this.w = 0;
      this.h = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.lanterns = [];
      this.stars = [];
      this.releasedCount = 0;
      this.visible = true;

      this.resize();
      this.seedStars();
      this.seedLanterns();
      window.addEventListener('resize', () => this.resize(), { passive: true });

      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
          entries.forEach((e) => (this.visible = e.isIntersecting));
        }).observe(canvas);
      }

      if (this.opts.ambientSpawn) {
        setInterval(() => {
          if (!this.visible || document.hidden || this.lanterns.length > 42) return;
          this.lanterns.push(new Lantern(this.w, this.h, { scale: rand(0.42, 0.88) }));
        }, 2400);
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

    seedStars() {
      this.stars = [];
      for (let i = 0; i < 85; i++) {
        this.stars.push({
          x: rand(0, this.w),
          y: rand(0, this.h * 0.68),
          r: rand(0.6, 1.8),
          p: rand(0, Math.PI * 2),
          s: rand(0.012, 0.03),
        });
      }
    }

    seedLanterns() {
      const sampleLabels = ['Health', 'Joy', 'Peace', 'Hope'];
      for (let i = 0; i < this.opts.initialCount; i++) {
        this.lanterns.push(
          new Lantern(this.w, this.h, {
            x: rand(this.w * 0.06, this.w * 0.94),
            y: rand(this.h * 0.06, this.h * 0.88),
            scale: rand(0.4, 1.05),
            label: i < 2 ? sampleLabels[i] : '',
          })
        );
      }
    }

    release(label, xPos) {
      const l = new Lantern(this.w, this.h, {
        x: xPos !== undefined ? xPos : rand(this.w * 0.18, this.w * 0.82),
        y: this.h - 46,
        scale: rand(0.95, 1.24),
        label: (label || '2027').slice(0, 26),
      });
      this.lanterns.push(l);
      this.releasedCount += 1;
      if (typeof this.opts.onRelease === 'function') this.opts.onRelease(this.releasedCount);
    }

    tick() {
      requestAnimationFrame(() => this.tick());
      if (!this.visible || document.hidden) return;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      // Twinkling starfield
      for (let i = 0; i < this.stars.length; i++) {
        const st = this.stars[i];
        st.p += st.s;
        ctx.globalAlpha = 0.25 + (Math.sin(st.p) * 0.5 + 0.5) * 0.7;
        ctx.fillStyle = '#fff5dc';
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Rising lanterns
      for (let i = this.lanterns.length - 1; i >= 0; i--) {
        const l = this.lanterns[i];
        l.update();
        l.draw(ctx);
        if (l.y < -120) this.lanterns.splice(i, 1);
      }
    }
  }

  global.SkyLanternsScene = SkyLanternsScene;
})(window);
