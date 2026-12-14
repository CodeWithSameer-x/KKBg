import { useEffect, useRef } from 'react';

interface RosePetalShowerProps {
  showerKey: number;
  continuous?: boolean;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  flipPhase: number;
  flipSpeed: number;
  size: number;
  alpha: number;
  color: string;
  highlight: string;
  layer: 0 | 1 | 2;
}

const PETAL_STYLES: Array<{ color: string; highlight: string }> = [
  { color: '#C8143B', highlight: '#FF5A7E' }, // Deep Velvet Crimson
  { color: '#E0224E', highlight: '#FF7C9C' }, // Royal Rose Red
  { color: '#A30E2F', highlight: '#DE3458' }, // Rich Damask Wine
  { color: '#F0466F', highlight: '#FFA1B8' }, // Bright Gulab Pink
  { color: '#FF6B8E', highlight: '#FFC2D1' }, // Soft Blush Petal
  { color: '#B5153B', highlight: '#ED456B' }, // Maharaja Ruby Rose
  { color: '#EAB954', highlight: '#FFF0B8' }, // Occasional Royal Gold Accent
];

const MAX_ACTIVE_PETALS = 480;

function createPetal(width: number, yStart: number, idx: number): Petal {
  const layer = (idx % 3) as 0 | 1 | 2;
  // Rare royal gold shimmer (roughly 1 in 12 petals), mostly lush red/rose gulab petals
  const paletteIdx = idx % 12 === 0 ? PETAL_STYLES.length - 1 : idx % (PETAL_STYLES.length - 1);
  const style = PETAL_STYLES[paletteIdx];

  const baseSize = layer === 0 ? 7.5 : layer === 1 ? 11.5 : 15.5;
  const baseSpeed = layer === 0 ? 1.35 : layer === 1 ? 2.15 : 3.05;

  return {
    x: Math.random() * width,
    y: yStart,
    vx: (Math.random() - 0.5) * (0.9 + layer * 0.45),
    vy: baseSpeed + Math.random() * 1.45,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.085,
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.028 + Math.random() * 0.032,
    swayAmp: 0.9 + layer * 0.65 + Math.random() * 0.6,
    flipPhase: Math.random() * Math.PI * 2,
    flipSpeed: 0.045 + Math.random() * 0.055,
    size: baseSize + Math.random() * 5.5,
    alpha: layer === 0 ? 0.78 : layer === 1 ? 0.92 : 0.98,
    color: style.color,
    highlight: style.highlight,
    layer,
  };
}

export function RosePetalShower({ showerKey, continuous = false }: RosePetalShowerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const petalsRef = useRef<Petal[]>([]);
  const continuousRef = useRef<boolean>(continuous);
  const spawnCounterRef = useRef<number>(0);

  useEffect(() => {
    continuousRef.current = continuous;
    if (continuous && typeof window !== 'undefined') {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const width = window.innerWidth;
      // Immediate mega-curtain burst of 260 lush rose petals when vault opens!
      for (let i = 0; i < 260; i++) {
        if (petalsRef.current.length >= MAX_ACTIVE_PETALS) break;
        spawnCounterRef.current += 1;
        petalsRef.current.push(
          createPetal(width, -20 - Math.random() * 740, spawnCounterRef.current)
        );
      }
    }
  }, [continuous]);

  useEffect(() => {
    if (showerKey <= 0 || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const width = window.innerWidth;
    const burstCount = 220;
    for (let i = 0; i < burstCount; i++) {
      if (petalsRef.current.length >= MAX_ACTIVE_PETALS + 80) {
        petalsRef.current.shift();
      }
      spawnCounterRef.current += 1;
      petalsRef.current.push(
        createPetal(width, -18 - Math.random() * 640, spawnCounterRef.current)
      );
    }
  }, [showerKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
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

    let rafId = 0;
    let windClock = 0;

    const render = () => {
      const petals = petalsRef.current;
      windClock += 0.012;
      const gentleWind = Math.sin(windClock) * 0.45;

      // In continuous dense Gulab Varsha mode (after vault opens), stream lush rose petals nonstop!
      if (continuousRef.current && petals.length < MAX_ACTIVE_PETALS) {
        const perFrame = width < 640 ? 5 : 8;
        for (let s = 0; s < perFrame; s++) {
          if (petals.length >= MAX_ACTIVE_PETALS) break;
          spawnCounterRef.current += 1;
          petals.push(createPetal(width, -16 - Math.random() * 54, spawnCounterRef.current));
        }
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.swayPhase += p.swaySpeed;
        p.flipPhase += p.flipSpeed;
        p.x += p.vx + gentleWind + Math.sin(p.swayPhase) * p.swayAmp;
        p.y += p.vy;
        p.rot += p.vRot;

        // Wrap horizontally gently so wind never leaves empty margins
        if (p.x < -30) p.x = width + 25;
        if (p.x > width + 30) p.x = -25;

        if (p.y > height + 36) {
          petals.splice(i, 1);
          continue;
        }
        if (p.y > height * 0.86) {
          p.alpha = Math.max(0, p.alpha - 0.022);
        }

        const flipScaleY = 0.32 + Math.abs(Math.cos(p.flipPhase)) * 0.68;
        const flipScaleX = 0.72 + Math.abs(Math.sin(p.flipPhase * 0.7)) * 0.28;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(flipScaleX, flipScaleY);
        ctx.globalAlpha = p.alpha;

        // Velvety curved rose petal silhouette with subtle heart cleft at tip
        const s = p.size;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.92);
        ctx.bezierCurveTo(s * 0.95, -s * 0.85, s * 1.05, s * 0.45, 0, s);
        ctx.bezierCurveTo(-s * 1.05, s * 0.45, -s * 0.95, -s * 0.85, 0, -s * 0.92);
        ctx.fill();

        // Soft velvety inner petal sheen
        ctx.fillStyle = p.highlight;
        ctx.globalAlpha = p.alpha * 0.34;
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.12, s * 0.38, s * 0.52, 0.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}
