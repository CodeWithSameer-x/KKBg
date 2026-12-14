import { useEffect, useRef } from 'react';

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  speed: number;
  hue: 'gold' | 'amber' | 'rose';
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: 'gold' | 'rose';
}

interface TapRipple {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  maxRadius: number;
}

interface SkyLantern {
  x: number;
  y: number;
  vy: number;
  swayPhase: number;
  swaySpeed: number;
  scale: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export function AmbientAtmosphere() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const embers: Ember[] = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.18 - Math.random() * 0.36,
      radius: 1.0 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      speed: 0.016 + Math.random() * 0.026,
      hue: i % 6 === 0 ? 'rose' : i % 3 === 0 ? 'amber' : 'gold',
    }));

    // Distant floating royal sky lanterns rising gently across the midnight horizon
    const lanterns: SkyLantern[] = Array.from({ length: 6 }, (_, i) => ({
      x: ((i + 0.5) / 6) * width + (Math.random() - 0.5) * 80,
      y: Math.random() * height,
      vy: -0.22 - Math.random() * 0.2,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.008,
      scale: 0.65 + Math.random() * 0.55,
    }));

    const sparks: TrailSpark[] = [];
    const ripples: TapRipple[] = [];
    const stars: ShootingStar[] = [];
    let pointerX = -999;
    let pointerY = -999;
    let lastSparkAt = 0;
    let nextStarAt = performance.now() + 3400;

    const handlePointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      const now = performance.now();
      if (now - lastSparkAt > 32 && sparks.length < 72) {
        lastSparkAt = now;
        sparks.push({
          x: e.clientX + (Math.random() - 0.5) * 8,
          y: e.clientY + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 0.85,
          vy: -0.38 - Math.random() * 0.55,
          life: 0,
          maxLife: 28 + Math.random() * 20,
          size: 1.3 + Math.random() * 1.9,
          hue: Math.random() > 0.25 ? 'gold' : 'rose',
        });
      }
    };

    // Magical golden shockwave + stardust burst on every click/tap anywhere
    const handlePointerDown = (e: PointerEvent) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        life: 0,
        maxLife: 32,
        maxRadius: 68,
      });

      const burstCount = 12;
      for (let i = 0; i < burstCount; i++) {
        if (sparks.length >= 110) break;
        const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.35;
        const speed = 1.1 + Math.random() * 2.1;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          life: 0,
          maxLife: 24 + Math.random() * 18,
          size: 1.5 + Math.random() * 2.1,
          hue: i % 3 === 0 ? 'rose' : 'gold',
        });
      }
    };

    const handlePointerLeave = () => {
      pointerX = -999;
      pointerY = -999;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    let rafId = 0;
    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      // Soft warm candlelight halo following cursor subtly
      if (pointerX > -100 && pointerY > -100) {
        const halo = ctx.createRadialGradient(
          pointerX,
          pointerY,
          0,
          pointerX,
          pointerY,
          185
        );
        halo.addColorStop(0, 'rgba(234, 185, 84, 0.085)');
        halo.addColorStop(0.5, 'rgba(216, 75, 104, 0.03)');
        halo.addColorStop(1, 'rgba(9, 7, 15, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pointerX, pointerY, 185, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating royal sky lanterns in deep background
      for (const l of lanterns) {
        l.swayPhase += l.swaySpeed;
        l.y += l.vy;
        const drawX = l.x + Math.sin(l.swayPhase) * 18;

        if (l.y < -40) {
          l.y = height + 40;
          l.x = Math.random() * width;
        }

        const glowR = 26 * l.scale;
        const glow = ctx.createRadialGradient(drawX, l.y, 1, drawX, l.y, glowR);
        glow.addColorStop(0, 'rgba(255, 224, 140, 0.24)');
        glow.addColorStop(0.45, 'rgba(234, 165, 64, 0.1)');
        glow.addColorStop(1, 'rgba(9, 7, 15, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(drawX, l.y, glowR, 0, Math.PI * 2);
        ctx.fill();

        // Warm miniature paper lantern silhouette
        const lw = 8 * l.scale;
        const lh = 11 * l.scale;
        ctx.fillStyle = 'rgba(246, 195, 96, 0.34)';
        ctx.beginPath();
        ctx.roundRect(drawX - lw / 2, l.y - lh / 2, lw, lh, 3 * l.scale);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 248, 220, 0.65)';
        ctx.beginPath();
        ctx.arc(drawX, l.y + lh * 0.2, 1.8 * l.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // Drifting warm palace embers & fireflies
      for (const e of embers) {
        e.x += e.vx + Math.sin(e.phase * 0.7) * 0.2;
        e.y += e.vy;
        e.phase += e.speed;

        if (e.y < -16) {
          e.y = height + 16;
          e.x = Math.random() * width;
        }
        if (e.x < -16) e.x = width + 16;
        if (e.x > width + 16) e.x = -16;

        const alpha = 0.16 + (Math.sin(e.phase) * 0.5 + 0.5) * 0.45;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
        if (e.hue === 'gold') {
          ctx.fillStyle = `rgba(234, 185, 84, ${alpha.toFixed(3)})`;
        } else if (e.hue === 'amber') {
          ctx.fillStyle = `rgba(247, 168, 72, ${(alpha * 0.92).toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(216, 75, 104, ${(alpha * 0.8).toFixed(3)})`;
        }
        ctx.fill();
      }

      // Interactive tap shockwave ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.life += 1;
        if (r.life >= r.maxLife) {
          ripples.splice(i, 1);
          continue;
        }
        const p = r.life / r.maxLife;
        const easeOut = 1 - Math.pow(1 - p, 3);
        const radius = easeOut * r.maxRadius;
        const alpha = (1 - p) * 0.48;
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(234, 185, 84, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6 * (1 - p * 0.5);
        ctx.stroke();
      }

      // Interactive golden stardust cursor trail & tap burst sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.97;
        s.vy *= 0.97;
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const t = 1 - s.life / s.maxLife;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * t, 0, Math.PI * 2);
        ctx.fillStyle =
          s.hue === 'rose'
            ? `rgba(242, 132, 151, ${(t * 0.78).toFixed(3)})`
            : `rgba(253, 232, 166, ${(t * 0.8).toFixed(3)})`;
        ctx.fill();
      }

      // Occasional silent shooting star across the upper night sky
      if (now >= nextStarAt) {
        nextStarAt = now + 5200 + Math.random() * 6800;
        stars.push({
          x: Math.random() * width * 0.7 + width * 0.1,
          y: Math.random() * height * 0.28 + 20,
          vx: 6.2 + Math.random() * 3.8,
          vy: 1.9 + Math.random() * 1.5,
          life: 0,
          maxLife: 34,
        });
      }

      for (let i = stars.length - 1; i >= 0; i--) {
        const st = stars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life += 1;
        if (st.life >= st.maxLife) {
          stars.splice(i, 1);
          continue;
        }
        const alpha = Math.sin((st.life / st.maxLife) * Math.PI) * 0.72;
        const grad = ctx.createLinearGradient(
          st.x,
          st.y,
          st.x - st.vx * 9,
          st.y - st.vy * 9
        );
        grad.addColorStop(0, `rgba(255, 244, 214, ${alpha.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(234, 185, 84, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * 9, st.y - st.vy * 9);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}
