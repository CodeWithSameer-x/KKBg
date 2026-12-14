import { useEffect, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { soundEngine } from '../../utils/sound';

interface FireworksSkyModalProps {
  recipientName: string;
  onClose: () => void;
}

interface Rocket {
  x: number;
  y: number;
  targetY: number;
  vy: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
}

const PALETTE = ['#E0AD48', '#FCE29C', '#D64B65', '#F8A5B5', '#FBF7EF', '#7DD3FC'];

export function FireworksSkyModal({ recipientName, onClose }: FireworksSkyModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const [launchedCount, setLaunchedCount] = useState(0);

  const launchAt = (x: number, targetY: number) => {
    const height = window.innerHeight;
    const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    rocketsRef.current.push({
      x,
      y: height - 10,
      targetY: Math.max(80, Math.min(height * 0.65, targetY)),
      vy: -11 - Math.random() * 4,
      color,
    });
    soundEngine.playFireworkLaunch();
    setLaunchedCount((c) => c + 1);
  };

  const launchGrandVolley = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = 0; i < 6; i++) {
      window.setTimeout(() => {
        launchAt(w * (0.16 + i * 0.135), h * (0.2 + Math.random() * 0.28));
      }, i * 210);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Kick off an automatic opening salute
    const saluteTimer = window.setTimeout(() => {
      launchGrandVolley();
    }, 220);

    let rafId = 0;
    const loop = () => {
      ctx.fillStyle = 'rgba(7, 11, 20, 0.22)';
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

      // Update rockets
      const nextRockets: Rocket[] = [];
      for (const r of rocketsRef.current) {
        r.y += r.vy;
        r.vy *= 0.985;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.y <= r.targetY || r.vy > -1.5) {
          soundEngine.playFireworkBurst();
          const count = 48;
          for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
            const speed = 1.8 + Math.random() * 5.2;
            sparksRef.current.push({
              x: r.x,
              y: r.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              alpha: 1,
              color: i % 5 === 0 ? '#FBF7EF' : r.color,
              size: 1.5 + Math.random() * 2.2,
            });
          }
        } else {
          nextRockets.push(r);
        }
      }
      rocketsRef.current = nextRockets;

      // Update sparks
      const nextSparks: Spark[] = [];
      for (const s of sparksRef.current) {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.055;
        s.vx *= 0.985;
        s.alpha -= 0.014;

        if (s.alpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = s.alpha;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          ctx.fill();
          ctx.restore();
          nextSparks.push(s);
        }
      }
      sparksRef.current = nextSparks;

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      window.clearTimeout(saluteTimer);
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Birthday Fireworks Sky"
      className="fixed inset-0 z-50 overflow-hidden bg-[#070B14]"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => launchAt(e.clientX, e.clientY)}
        className="h-full w-full cursor-crosshair block"
      />

      {/* Quiet Overlay Header */}
      <div className="pointer-events-none fixed inset-x-0 top-0 flex items-center justify-between gap-4 p-5 sm:p-7">
        <div>
          <p className="text-xs text-[#E0AD48]">Birthday Fireworks Sky</p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#FBF7EF]">
            Tap anywhere to celebrate {recipientName || 'Best Friend'}
          </h2>
          <p className="font-mono-tabular mt-1 text-xs text-[#9AA6BC]">
            {launchedCount} fireworks launched
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={launchGrandVolley}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#E0AD48] px-4 py-2 text-xs font-semibold text-[#0B1220] transition-colors hover:bg-[#EBBC5E] whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Launch Grand Volley
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Close fireworks sky"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#131E33]/85 text-[#FBF7EF] transition-colors hover:border-[#E0AD48] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
