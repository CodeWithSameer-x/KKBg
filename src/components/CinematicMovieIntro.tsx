import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  FastForward,
  Pause,
  Play,
  RefreshCw,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HUNT_IMAGES } from '../data/defaultHunt';
import { soundEngine } from '../utils/sound';

interface CinematicMovieIntroProps {
  recipientName: string;
  senderName: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: () => void;
}

interface MysteryPrologueData {
  openingWhisper: string;
  scenes: Array<{
    headline: string;
    subtitle: string;
  }>;
  finalHook: string;
}

type SceneId = 'COUNTDOWN' | 'SHADOW_PALACE' | 'FLASH_CUTS' | 'NAME_TWIST' | 'TITLE_SLAM';

// Comfortable cinema reading pace:
// 0-2.4s Countdown | 2.4-8.4s Opening Whisper (6.0s) | 8.4-27.6s Four Mystery Slides (4.8s EACH!)
// 27.6-33.6s Seeker Name & Hook (6.0s) | 33.6-38.4s KKBG Title Card (4.8s)
const COUNTDOWN_END_MS = 2400;
const PALACE_END_MS = 8400;
const FLASH_SLIDE_MS = 4800;
const FLASH_END_MS = PALACE_END_MS + FLASH_SLIDE_MS * 4; // 27600
const NAME_END_MS = 33600;
const TOTAL_DURATION_MS = 38400;

const SLIDE_MILESTONES_MS = [
  0,
  COUNTDOWN_END_MS,
  PALACE_END_MS,
  PALACE_END_MS + FLASH_SLIDE_MS,
  PALACE_END_MS + FLASH_SLIDE_MS * 2,
  PALACE_END_MS + FLASH_SLIDE_MS * 3,
  FLASH_END_MS,
  NAME_END_MS,
];

const MYSTERY_BACKDROPS = [
  HUNT_IMAGES.royalEnvelope,
  HUNT_IMAGES.astrolabeChamber,
  HUNT_IMAGES.vaultMechanism,
  HUNT_IMAGES.heroChest,
];

const DEFAULT_MYSTERY_FRAMES = [
  {
    headline: 'TWELVE SEALED CHAMBERS',
    subtitle: 'Teen acts, tootte pul, sunbeam mirrors aur bhool-bhulaiya...',
  },
  {
    headline: 'NINE LEGENDARY KEYS',
    subtitle: 'Noor se Taqdeer tak... har chaabi ka apna raaz aur naam hai...',
  },
  {
    headline: 'FOUR CLASSIFIED TAPES',
    subtitle: 'Andhere mein chhupe hue sadiyon purane suraag...',
  },
  {
    headline: 'ONE FORBIDDEN 3D KHAZANA',
    subtitle: 'Jo sirf asli haqdaar ki nau chaabiyon se khulega...',
  },
];

export function CinematicMovieIntro({
  recipientName,
  soundEnabled,
  onToggleSound,
  onComplete,
}: CinematicMovieIntroProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [paused, setPaused] = useState(false);
  const [flashIndex, setFlashIndex] = useState(0);
  const [prologue, setPrologue] = useState<MysteryPrologueData | null>(null);
  const [geminiLoading, setGeminiLoading] = useState(true);
  const [geminiError, setGeminiError] = useState<string | null>(null);

  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastCueRef = useRef<string>('');
  const completedRef = useRef(false);

  const safeName = recipientName.trim() || 'Seeker';

  // Fetch real Gemini-generated mysterious spoiler-free prologue for this seeker
  const fetchMysteryScript = useCallback(async () => {
    setGeminiLoading(true);
    setGeminiError(null);
    try {
      const res = await fetch('/api/gemini/mystery-prologue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seekerName: safeName }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        // Static deployment (e.g., GitHub Pages) without backend API — use built-in KKBG archive script cleanly
        return;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        data?: MysteryPrologueData;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || `Server returned ${res.status}`);
      }
      setPrologue(json.data);
    } catch (err: unknown) {
      if (err instanceof SyntaxError) {
        // Non-JSON static 404 fallback
        return;
      }
      setGeminiError(
        err instanceof Error ? err.message : 'Unable to reach Gemini prologue service.'
      );
    } finally {
      setGeminiLoading(false);
    }
  }, [safeName]);

  useEffect(() => {
    void fetchMysteryScript();
  }, [fetchMysteryScript]);

  const flashFrames = useMemo(() => {
    const sourceScenes =
      prologue?.scenes && prologue.scenes.length >= 4 ? prologue.scenes.slice(0, 4) : DEFAULT_MYSTERY_FRAMES;
    return sourceScenes.map((s, idx) => ({
      img: MYSTERY_BACKDROPS[idx % MYSTERY_BACKDROPS.length],
      caption: s.headline,
      sub: s.subtitle,
    }));
  }, [prologue]);

  // Master playback clock (supports Pause / Play cleanly)
  useEffect(() => {
    if (paused) return;
    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(80, Math.max(0, now - lastNow));
      lastNow = now;
      setElapsedMs((prev) => {
        const next = prev + dt;
        if (next >= TOTAL_DURATION_MS && !completedRef.current) {
          completedRef.current = true;
          window.setTimeout(() => {
            soundEngine.stopThrillerScore();
            onComplete();
          }, 120);
          return TOTAL_DURATION_MS;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [paused, onComplete]);

  // Real-time Mysterious Video Canvas: drifting palace mist, volumetric searchlight beams, glowing embers, & 35mm film grain
  useEffect(() => {
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const embers = Array.from({ length: 42 }, () => ({
      x: Math.random() * 640,
      y: Math.random() * 360,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -0.25 - Math.random() * 0.65,
      r: 0.9 + Math.random() * 1.9,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    let rafId = 0;
    let t = 0;

    const renderVideoFx = () => {
      if (!paused) {
        t += 0.025;
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // Sweeping mysterious volumetric fog & flashlight beam
        const beamX = w * 0.5 + Math.sin(t * 0.85) * (w * 0.34);
        const beamY = h * 0.45 + Math.cos(t * 0.6) * (h * 0.14);
        const beamGrad = ctx.createRadialGradient(beamX, beamY, 10, beamX, beamY, 220);
        beamGrad.addColorStop(0, 'rgba(234, 185, 84, 0.16)');
        beamGrad.addColorStop(0.5, 'rgba(216, 75, 104, 0.06)');
        beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(0, 0, w, h);

        // Drifting mist clouds along floor
        for (let i = 0; i < 3; i++) {
          const mx = ((t * (14 + i * 7) + i * 230) % (w + 260)) - 130;
          const my = h - 30 - i * 24;
          const mistGrad = ctx.createRadialGradient(mx, my, 12, mx, my, 145);
          mistGrad.addColorStop(0, 'rgba(180, 165, 220, 0.09)');
          mistGrad.addColorStop(1, 'rgba(10, 6, 18, 0)');
          ctx.fillStyle = mistGrad;
          ctx.fillRect(mx - 150, my - 150, 300, 300);
        }

        // Rising golden sanctuary embers
        embers.forEach((e) => {
          e.x += e.vx + Math.sin(t + e.y * 0.03) * 0.2;
          e.y += e.vy;
          if (e.y < -10) {
            e.y = h + 10;
            e.x = Math.random() * w;
          }
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 224, 142, ${e.alpha})`;
          ctx.fill();
        });

        // Vintage 35mm cinema grain specks & subtle vertical projector scratch
        for (let i = 0; i < 52; i++) {
          const x = Math.random() * w;
          const y = Math.random() * h;
          const alpha = Math.random() * 0.13;
          ctx.fillStyle = `rgba(255, 244, 220, ${alpha.toFixed(3)})`;
          ctx.fillRect(x, y, 1.4, 1.4);
        }

        if (Math.random() < 0.2) {
          const sx = Math.random() * w;
          ctx.strokeStyle = 'rgba(255, 240, 210, 0.11)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sx, 0);
          ctx.lineTo(sx + (Math.random() - 0.5) * 2.5, h);
          ctx.stroke();
        }
      }
      rafId = requestAnimationFrame(renderVideoFx);
    };

    rafId = requestAnimationFrame(renderVideoFx);
    return () => cancelAnimationFrame(rafId);
  }, [paused]);

  // Determine current movie scene with generous, comfortable text reading time
  const scene: SceneId =
    elapsedMs < COUNTDOWN_END_MS
      ? 'COUNTDOWN'
      : elapsedMs < PALACE_END_MS
      ? 'SHADOW_PALACE'
      : elapsedMs < FLASH_END_MS
      ? 'FLASH_CUTS'
      : elapsedMs < NAME_END_MS
      ? 'NAME_TWIST'
      : 'TITLE_SLAM';

  const leaderNumber = elapsedMs < 800 ? 3 : elapsedMs < 1600 ? 2 : 1;

  // Update suspense-thriller slide index during FLASH_CUTS (4.8s per slide so every word is easy to read)
  useEffect(() => {
    if (scene !== 'FLASH_CUTS') return;
    const local = elapsedMs - PALACE_END_MS;
    const idx = Math.min(flashFrames.length - 1, Math.floor(local / FLASH_SLIDE_MS));
    setFlashIndex(idx);
  }, [scene, elapsedMs, flashFrames.length]);

  const handleNextSlide = () => {
    soundEngine.playClick();
    const nextMilestone = SLIDE_MILESTONES_MS.find((m) => m > elapsedMs + 180);
    if (nextMilestone !== undefined) {
      setElapsedMs(nextMilestone);
    } else if (!completedRef.current) {
      completedRef.current = true;
      soundEngine.stopThrillerScore();
      onComplete();
    }
  };

  // Synchronized movie audio cues
  useEffect(() => {
    if (paused) {
      soundEngine.stopThrillerScore();
      return;
    }

    const cueKey =
      scene === 'COUNTDOWN'
        ? `countdown-${leaderNumber}`
        : scene === 'FLASH_CUTS'
        ? `flash-${flashIndex}`
        : scene;

    if (lastCueRef.current === cueKey) return;
    lastCueRef.current = cueKey;

    if (scene === 'COUNTDOWN') {
      soundEngine.playFilmProjectorTick();
      if (leaderNumber === 3) {
        soundEngine.stopAmbientMusic();
        soundEngine.startThrillerScore();
      }
    } else if (scene === 'SHADOW_PALACE') {
      soundEngine.playThrillerBoom();
      soundEngine.playHeartbeatPulse(0.82);
    } else if (scene === 'FLASH_CUTS') {
      soundEngine.playThrillerBoom();
      if (flashIndex === 2) {
        soundEngine.playSuspenseRiser(1.6);
      }
    } else if (scene === 'NAME_TWIST') {
      soundEngine.stopThrillerScore();
      soundEngine.playVaultOpen();
    } else if (scene === 'TITLE_SLAM') {
      soundEngine.playClueSolved();
    }
  }, [scene, leaderNumber, flashIndex, paused]);

  useEffect(() => {
    return () => {
      soundEngine.stopThrillerScore();
    };
  }, []);

  const progressPct = Math.min(100, (elapsedMs / TOTAL_DURATION_MS) * 100);

  return (
    <section
      aria-label="KKBG Mysterious Opening Video"
      className="fixed inset-0 z-50 flex h-dvh w-full flex-col justify-between overflow-hidden bg-black text-[#FFF8EB] select-none"
    >
      {/* Top 2.39:1 Widescreen Cinema Bar */}
      <motion.div
        initial={{ y: -90 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-30 flex h-[9dvh] min-h-[52px] items-center justify-between bg-black px-4 sm:px-8"
      >
        <div className="flex items-center gap-2.5 text-[10px] font-mono-tabular tracking-[0.18em] text-[#B8AC99] sm:text-[11px]">
          <span>REEL 00 · MYSTERY VIDEO</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-[#EAB954]">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {geminiLoading ? 'LOADING SCRIPT...' : prologue ? 'GEMINI PROLOGUE' : 'KKBG ARCHIVE'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute movie audio' : 'Unmute movie audio'}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 py-1 text-xs text-[#E5DAC7] transition-colors hover:border-[#EAB954] hover:text-[#FFF8EB] cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#EAB954]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#9B8FA8]" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.stopThrillerScore();
              soundEngine.playClick();
              onComplete();
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-[#E5DAC7] transition-colors hover:border-[#EAB954] hover:text-[#FFF8EB] whitespace-nowrap cursor-pointer"
          >
            <FastForward className="h-3.5 w-3.5 text-[#EAB954]" />
            Enter Game
          </button>
        </div>
      </motion.div>

      {/* Main Fit-in-Screen Widescreen Mysterious Video Stage */}
      <div className="relative flex-1 overflow-hidden bg-[#06040A]">
        {/* Procedural Atmospheric Video Fog + Embers + Film Grain Canvas */}
        <canvas
          ref={fxCanvasRef}
          width={640}
          height={360}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        />

        {/* Cinema Vignette (kept strictly behind scene text so titles stay radiant and crisp) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0,0,0,0.04) 36%, rgba(0,0,0,0.78) 100%)',
          }}
        />

        {/* Transparent Gemini Error Notice (propagates real API error without blocking the video) */}
        {geminiError && (
          <div className="absolute right-3 top-3 z-30 flex items-center gap-2 rounded-lg border border-[#D84B68]/50 bg-[#1A0A14]/92 px-3 py-1.5 text-[11px] text-[#FFB3C1]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="max-w-[200px] truncate">{geminiError}</span>
            <button
              type="button"
              onClick={() => void fetchMysteryScript()}
              className="inline-flex items-center gap-1 font-semibold text-[#FFE082] hover:underline cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              Retry
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* SCENE 1: Vintage 35mm Film Leader Countdown (3 - 2 - 1) */}
          {scene === 'COUNTDOWN' && (
            <motion.div
              key="scene-countdown"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative flex h-full w-full flex-col items-center justify-center bg-[#0C0A10] px-4"
            >
              <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-[#EAB954]/20" />
              <div aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px bg-[#EAB954]/20" />

              <div className="relative flex h-44 w-44 items-center justify-center rounded-full border-2 border-[#EAB954]/55 sm:h-56 sm:w-56">
                <div className="absolute inset-3 rounded-full border border-[#EAB954]/30" />
                <motion.div
                  key={leaderNumber}
                  initial={{ rotate: 0 }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, ease: 'linear' }}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      'conic-gradient(from 0deg, rgba(234,185,84,0.34) 0deg, rgba(234,185,84,0) 75deg)',
                  }}
                />
                <motion.span
                  key={`num-${leaderNumber}`}
                  initial={{ scale: 1.45, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.2 }}
                  className="font-mono-tabular relative z-10 text-7xl font-bold text-[#FFF8EB] sm:text-8xl"
                >
                  {leaderNumber}
                </motion.span>
              </div>

              <p className="mt-6 text-center font-mono-tabular text-[11px] tracking-[0.26em] text-[#EAB954]">
                CLASSIFIED ROYAL EXPEDITION · AWAKENING VAULT FOOTAGE
              </p>
            </motion.div>
          )}

          {/* SCENE 2: Slow Suspense Push-In on Candlelit Palace */}
          {scene === 'SHADOW_PALACE' && (
            <motion.div
              key="scene-palace"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="relative flex h-full w-full items-center justify-center overflow-hidden"
            >
              <motion.img
                src={HUNT_IMAGES.palaceGateway}
                alt="Candlelit royal midnight archway"
                referrerPolicy="no-referrer"
                initial={{ scale: 1.04 }}
                animate={{ scale: 1.22 }}
                transition={{ duration: 6.0, ease: 'linear' }}
                className="absolute inset-0 h-full w-full object-cover opacity-55"
              />
              <motion.div
                aria-hidden="true"
                animate={{ x: ['-28%', '28%', '-12%'] }}
                transition={{ duration: 5.8, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle 280px at 50% 48%, rgba(234,185,84,0.22) 0%, rgba(6,4,10,0.88) 70%)',
                }}
              />

              <div className="relative z-10 max-w-2xl px-6 text-center">
                <motion.p
                  initial={{ opacity: 0, letterSpacing: '0.35em' }}
                  animate={{ opacity: 1, letterSpacing: '0.2em' }}
                  transition={{ duration: 0.55 }}
                  className="font-mono-tabular text-xs text-[#EAB954]"
                >
                  MIDNIGHT ARCHIVE · FORBIDDEN FORTRESS
                </motion.p>
                <motion.h2
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                  className="mt-4 font-display text-2xl font-semibold italic leading-snug text-[#FFF8EB] sm:text-4xl lg:text-5xl"
                >
                  “
                  {prologue?.openingWhisper ||
                    'Aaj raat... sadiyon se band shahi mehal ka raaz sirf tumhare liye jaag utha hai.'}
                  ”
                </motion.h2>
              </div>
            </motion.div>
          )}

          {/* SCENE 3: Suspense-Thriller Mystery Slides */}
          {scene === 'FLASH_CUTS' && (
            <motion.div
              key={`flash-${flashIndex}`}
              initial={{ opacity: 0.45, scale: 1.08 }}
              animate={{
                opacity: 1,
                scale: 1.01,
                x: [0, -3, 3, -1, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden"
            >
              <img
                src={flashFrames[flashIndex].img}
                alt=""
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover opacity-50"
              />
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0.7 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="pointer-events-none absolute inset-0 bg-[#EAB954]/30"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/75" />

              <div className="relative z-10 max-w-3xl px-6 text-center">
                <p className="font-mono-tabular text-[11px] tracking-[0.26em] text-[#EAB954]">
                  TRANSMISSION 0{flashIndex + 1} / 04
                </p>
                <motion.h2
                  initial={{ scale: 0.88, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="mt-2 font-display text-3xl font-bold tracking-[0.08em] text-[#FFF8EB] drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] sm:text-5xl lg:text-6xl"
                >
                  {flashFrames[flashIndex].caption}
                </motion.h2>
                <p className="mt-4 font-display text-base italic text-[#F4D692] sm:text-2xl">
                  {flashFrames[flashIndex].sub}
                </p>
              </div>
            </motion.div>
          )}

          {/* SCENE 4: Seeker Name Revelation in Anamorphic Golden Light */}
          {scene === 'NAME_TWIST' && (
            <motion.div
              key="scene-name"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
              className="relative flex h-full w-full flex-col items-center justify-center bg-[#09060E] px-6 text-center"
            >
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1.3, opacity: 0.8 }}
                transition={{ duration: 1.8, ease: 'easeOut' }}
                className="pointer-events-none absolute h-[420px] w-[420px] rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(234,185,84,0.38) 0%, rgba(216,75,104,0.14) 45%, rgba(0,0,0,0) 74%)',
                }}
              />

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="relative z-10 font-mono-tabular text-xs tracking-[0.26em] text-[#EAB954]"
              >
                THE ANCIENT VAULT ANSWERS TO ONLY ONE SEEKER
              </motion.p>

              <motion.h1
                initial={{ scale: 0.85, opacity: 0, letterSpacing: '0.02em' }}
                animate={{ scale: 1.06, opacity: 1, letterSpacing: '0.12em' }}
                transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 mt-4 font-display text-4xl font-bold text-[#FFF8EB] drop-shadow-[0_0_32px_rgba(234,185,84,0.55)] sm:text-7xl"
              >
                {safeName}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.7 }}
                className="relative z-10 mt-5 max-w-xl font-display text-base italic text-[#E9D7B0] sm:text-xl"
              >
                “
                {prologue?.finalHook ||
                  'Nau chaabiyan, baarah darwaze... himmat hai toh is Khazane ka raaz khol kar dikhao.'}
                ”
              </motion.p>
            </motion.div>
          )}

          {/* SCENE 5: Movie Title Card Slam */}
          {scene === 'TITLE_SLAM' && (
            <motion.div
              key="scene-title"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="relative flex h-full w-full flex-col items-center justify-center bg-black px-6 text-center"
            >
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="font-mono-tabular text-xs tracking-[0.32em] text-[#EAB954]"
              >
                12 ADVENTURE LEVELS · 9 UNIQUE LEGENDARY KEYS
              </motion.p>
              <motion.h1
                initial={{ scale: 1.25, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="mt-4 font-display text-5xl font-bold tracking-[0.14em] text-[#FFF8EB] sm:text-7xl"
              >
                KKBG
              </motion.h1>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="mt-5 h-px w-48 bg-gradient-to-r from-transparent via-[#EAB954] to-transparent"
              />
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="mt-4 text-xs tracking-[0.22em] text-[#B8AC99]"
              >
                CHAPTER 01 LOADING · FOLLOW THE GOLDEN COMPASS
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom 2.39:1 Cinema Timeline & Controls */}
      <motion.div
        initial={{ y: 90 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-30 flex h-[9dvh] min-h-[52px] items-center gap-3 bg-black px-4 sm:gap-4 sm:px-8"
      >
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setPaused((p) => !p);
          }}
          aria-label={paused ? 'Resume mysterious opening video' : 'Pause mysterious opening video'}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 text-[#FFF8EB] transition-colors hover:border-[#EAB954] hover:text-[#EAB954] cursor-pointer"
        >
          {paused ? <Play className="h-3.5 w-3.5 translate-x-0.5" /> : <Pause className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={handleNextSlide}
          aria-label="Next slide"
          title="Next Slide"
          className="inline-flex h-8 items-center gap-1 rounded-full border border-white/20 px-2.5 text-[11px] font-medium text-[#E5DAC7] transition-colors hover:border-[#EAB954] hover:text-[#EAB954] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Next</span>
        </button>

        <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full bg-[#EAB954] transition-[width] duration-75"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <span className="font-mono-tabular shrink-0 text-[11px] text-[#9E93A8]">
          00:{String(Math.floor(elapsedMs / 1000)).padStart(2, '0')} / 00:
          {String(Math.floor(TOTAL_DURATION_MS / 1000)).padStart(2, '0')}
        </span>
      </motion.div>
    </section>
  );
}
