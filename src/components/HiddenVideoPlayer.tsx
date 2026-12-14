import { useEffect, useMemo, useRef, useState } from 'react';
import { Film, Maximize2, Pause, Play, RotateCcw } from 'lucide-react';
import { VideoReelConfig } from '../types/hunt';
import { interpolateName } from '../data/defaultHunt';
import { soundEngine } from '../utils/sound';

interface HiddenVideoPlayerProps {
  reel: VideoReelConfig;
  recipientName: string;
  senderName: string;
}

function getYouTubeEmbedUrl(url: string): string | null {
  const trimmed = (url || '').trim();
  if (!trimmed) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
  ];
  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match && match[1]) {
      return `https://www.youtube.com/embed/${match[1]}?rel=0`;
    }
  }
  return null;
}

export function HiddenVideoPlayer({
  reel,
  recipientName,
  senderName,
}: HiddenVideoPlayerProps) {
  const youtubeEmbed = getYouTubeEmbedUrl(reel.customUrl);
  const isDirectVideo = Boolean((reel.customUrl || '').trim()) && !youtubeEmbed;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 1
  const [hasEnded, setHasEnded] = useState(false);

  const totalDurationSec = 20;
  const progressRef = useRef(0);
  const isPlayingRef = useRef(false);
  const lastCueIdxRef = useRef<number>(-99);

  const lines = useMemo(() => {
    const source =
      Array.isArray(reel.scriptLines) && reel.scriptLines.length > 0
        ? reel.scriptLines
        : ['Classified Vault Transmission · {name}'];
    return source.map((line) => interpolateName(String(line ?? ''), recipientName));
  }, [reel.scriptLines, recipientName]);

  // Preload poster artwork for the animated 35mm cinema reel
  useEffect(() => {
    if (youtubeEmbed || isDirectVideo) return;
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = reel.posterImage;
    img.onload = () => {
      imgRef.current = img;
    };
  }, [reel.posterImage, youtubeEmbed, isDirectVideo]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
    if (youtubeEmbed || isDirectVideo) return;

    if (isPlaying) {
      soundEngine.startThrillerScore();
    } else {
      soundEngine.stopThrillerScore();
    }
  }, [isPlaying, youtubeEmbed, isDirectVideo]);

  useEffect(() => {
    return () => {
      soundEngine.stopThrillerScore();
    };
  }, []);

  useEffect(() => {
    if (youtubeEmbed || isDirectVideo) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime: number | null = null;
    const leaderEnd = 0.11; // First 2.2s = 3-2-1 vintage film countdown

    const drawFrame = (now: number) => {
      const dt =
        lastTime === null ? 0 : Math.max(0, Math.min((now - lastTime) / 1000, 0.1));
      lastTime = now;

      if (isPlayingRef.current) {
        progressRef.current = Math.max(
          0,
          Math.min(1, progressRef.current + dt / totalDurationSec)
        );
        if (progressRef.current >= 1) {
          progressRef.current = 1;
          isPlayingRef.current = false;
          setIsPlaying(false);
          setHasEnded(true);
          soundEngine.stopThrillerScore();
        }
        setProgress(progressRef.current);
      }

      const p = Math.max(0, Math.min(1, progressRef.current));
      const w = canvas.width;
      const h = canvas.height;
      const t = now * 0.001;
      const barH = Math.round(h * 0.115); // 2.39:1 widescreen cinema letterbox bars

      // Base deep cinema obsidian
      ctx.fillStyle = '#06040A';
      ctx.fillRect(0, 0, w, h);

      // PHASE A: Vintage 35mm Countdown Leader (when actively playing from start)
      if (p > 0.002 && p < leaderEnd && isPlayingRef.current) {
        const leaderPhase = p / leaderEnd;
        const countNum = leaderPhase < 0.33 ? 3 : leaderPhase < 0.66 ? 2 : 1;
        const cueCode = -countNum;
        if (lastCueIdxRef.current !== cueCode) {
          lastCueIdxRef.current = cueCode;
          soundEngine.playFilmProjectorTick();
        }

        // Crosshair lines
        ctx.strokeStyle = 'rgba(234, 185, 84, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.5);
        ctx.lineTo(w, h * 0.5);
        ctx.moveTo(w * 0.5, 0);
        ctx.lineTo(w * 0.5, h);
        ctx.stroke();

        // Outer & inner radar rings
        ctx.strokeStyle = 'rgba(234, 185, 84, 0.65)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, 84, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(234, 185, 84, 0.3)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, 68, 0, Math.PI * 2);
        ctx.stroke();

        // Sweeping radar hand
        const sweepAngle = ((leaderPhase * 3) % 1) * Math.PI * 2 - Math.PI / 2;
        ctx.strokeStyle = 'rgba(234, 185, 84, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.5);
        ctx.lineTo(w * 0.5 + Math.cos(sweepAngle) * 84, h * 0.5 + Math.sin(sweepAngle) * 84);
        ctx.stroke();

        // Giant countdown digit
        ctx.fillStyle = '#FFF8EB';
        ctx.font = '700 76px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(countNum), w * 0.5, h * 0.5);
        ctx.textBaseline = 'alphabetic';
      } else {
        // PHASE B: Main Suspense-Thriller Cinema Scene
        const storyP =
          p <= leaderEnd ? 0 : Math.max(0, Math.min(1, (p - leaderEnd) / (1 - leaderEnd)));

        // Handheld suspense camera drift + subtle zoom
        const shakeX = isPlayingRef.current ? Math.sin(t * 2.7) * 2.8 : 0;
        const shakeY = isPlayingRef.current ? Math.cos(t * 2.1) * 1.8 : 0;

        const img = imgRef.current;
        if (img && img.complete && img.naturalWidth > 0) {
          const scale = 1.09 + storyP * 0.14;
          const drawW = w * scale;
          const drawH = (img.naturalHeight / img.naturalWidth) * drawW;
          const offsetX = (w - drawW) * 0.5 - storyP * 24 + shakeX;
          const offsetY = (h - drawH) * 0.5 + shakeY;
          ctx.save();
          ctx.globalAlpha = 0.48;
          ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
          ctx.restore();
        }

        // Sweeping noir flashlight spotlight across the scene
        const spotX = w * (0.5 + Math.sin(t * 0.65) * 0.28);
        const spotY = h * (0.48 + Math.cos(t * 0.45) * 0.12);
        const spotGrad = ctx.createRadialGradient(spotX, spotY, w * 0.05, spotX, spotY, w * 0.58);
        spotGrad.addColorStop(0, 'rgba(234, 185, 84, 0.13)');
        spotGrad.addColorStop(0.55, 'rgba(10, 7, 16, 0.58)');
        spotGrad.addColorStop(1, 'rgba(5, 3, 9, 0.94)');
        ctx.fillStyle = spotGrad;
        ctx.fillRect(0, 0, w, h);

        // Drifting cinema embers
        for (let i = 0; i < 24; i++) {
          const seed = i * 47.3;
          const px = ((Math.sin(seed + t * 0.28) * 0.5 + 0.5) * w + i * 31) % w;
          const py = ((h - ((t * 20 + seed * 12) % h)) + h) % h;
          const radius = 1.1 + (i % 3) * 0.85;
          ctx.beginPath();
          ctx.arc(px, py, radius, 0, Math.PI * 2);
          ctx.fillStyle = i % 4 === 0 ? 'rgba(216, 75, 104, 0.48)' : 'rgba(234, 185, 84, 0.52)';
          ctx.fill();
        }

        // Determine active script scene line & trigger synchronized thriller sound cues
        const segmentSize = 1 / Math.max(1, lines.length);
        const lineIdx = Math.max(
          0,
          Math.min(lines.length - 1, Math.floor(storyP / segmentSize))
        );
        const localP = (storyP - lineIdx * segmentSize) / segmentSize;

        if (isPlayingRef.current && p >= leaderEnd && lastCueIdxRef.current !== lineIdx) {
          lastCueIdxRef.current = lineIdx;
          if (lineIdx === 0 || lineIdx === lines.length - 1) {
            soundEngine.playThrillerBoom();
          } else {
            soundEngine.playScrollLineChime();
          }
        }

        // Dramatic shutter flash right on scene cuts
        if (isPlayingRef.current && localP < 0.08 && p > leaderEnd + 0.01) {
          const flashAlpha = (1 - localP / 0.08) * 0.24;
          ctx.fillStyle = `rgba(255, 240, 200, ${flashAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
        }

        // Smooth fade-in + subtle anamorphic zoom-in on each cinema dialogue line
        const fadeIn = Math.min(1, Math.max(0, localP) / 0.16);
        const fadeOut =
          lineIdx === lines.length - 1
            ? 1
            : Math.min(1, Math.max(0, 1 - localP) / 0.16);
        const textAlpha = Math.max(0.08, Math.min(fadeIn, fadeOut));
        const textScale = 0.96 + Math.min(1, localP) * 0.06;

        ctx.save();
        ctx.translate(w * 0.5, h * 0.5);
        ctx.scale(textScale, textScale);
        ctx.globalAlpha = textAlpha;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#FFF8EB';
        ctx.font = '600 28px "Fraunces", Georgia, serif';
        ctx.textAlign = 'center';

        const maxTextWidth = w - 132;
        const activeText = lines[lineIdx] || '';
        const words = activeText.split(' ');
        const wrapped: string[] = [];
        let current = '';
        for (const word of words) {
          const test = current ? `${current} ${word}` : word;
          if (ctx.measureText(test).width > maxTextWidth && current) {
            wrapped.push(current);
            current = word;
          } else {
            current = test;
          }
        }
        if (current) wrapped.push(current);

        const lineHeight = 40;
        const startY = -((wrapped.length - 1) * lineHeight) / 2 + 8;
        wrapped.forEach((lineStr, idx) => {
          ctx.fillText(lineStr, 0, startY + idx * lineHeight);
        });
        ctx.restore();
      }

      // Procedural 35mm vintage film grain & occasional scratch lines
      if (isPlayingRef.current) {
        for (let i = 0; i < 42; i++) {
          const gx = Math.random() * w;
          const gy = Math.random() * h;
          ctx.fillStyle = `rgba(255, 245, 224, ${(Math.random() * 0.11).toFixed(3)})`;
          ctx.fillRect(gx, gy, 1.4, 1.4);
        }
        if (Math.random() < 0.18) {
          const sx = Math.random() * w;
          ctx.strokeStyle = 'rgba(255, 244, 214, 0.12)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sx, barH);
          ctx.lineTo(sx + (Math.random() - 0.5) * 4, h - barH);
          ctx.stroke();
        }
      }

      // 2.39:1 Widescreen Cinema Black Letterbox Bars
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, barH);
      ctx.fillRect(0, h - barH, w, barH);

      // Crisp cinema bar hairlines
      ctx.strokeStyle = 'rgba(234, 185, 84, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, barH);
      ctx.lineTo(w, barH);
      ctx.moveTo(0, h - barH);
      ctx.lineTo(w, h - barH);
      ctx.stroke();

      // Top letterbox cinema metadata
      ctx.fillStyle = 'rgba(234, 185, 84, 0.9)';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(reel.title.toUpperCase(), 26, barH * 0.63);

      const currentSec = Math.floor(p * totalDurationSec);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(245, 241, 232, 0.8)';
      ctx.fillText(
        `00:${String(currentSec).padStart(2, '0')} / 00:${String(totalDurationSec).padStart(2, '0')}`,
        w - 26,
        barH * 0.63
      );

      // Bottom letterbox director signature
      ctx.fillStyle = 'rgba(216, 205, 227, 0.78)';
      ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        `Classified Palace Archive · Seeker ${recipientName || 'Unknown'} · Khazana Vault`,
        w * 0.5,
        h - barH * 0.36
      );

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [youtubeEmbed, isDirectVideo, lines, recipientName, senderName, reel.title]);

  const togglePlay = () => {
    soundEngine.playClick();
    if (hasEnded || progressRef.current >= 0.99) {
      progressRef.current = 0;
      lastCueIdxRef.current = -99;
      setProgress(0);
      setHasEnded(false);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleRestart = () => {
    soundEngine.playClick();
    progressRef.current = 0;
    lastCueIdxRef.current = -99;
    setProgress(0);
    setHasEnded(false);
    setIsPlaying(true);
  };

  const handleScrub = (val: number) => {
    const clamped = Number.isFinite(val) ? Math.max(0, Math.min(1, val)) : 0;
    progressRef.current = clamped;
    setProgress(clamped);
    setHasEnded(clamped >= 0.99);
  };

  const handleCinemaFullscreen = () => {
    soundEngine.playClick();
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        void el.requestFullscreen?.().catch(() => {});
      } else {
        void document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      // Ignore if fullscreen restricted
    }
  };

  if (youtubeEmbed) {
    return (
      <div className="overflow-hidden rounded-xl border border-[#EAB954]/25 bg-black">
        <div className="aspect-video w-full">
          <iframe
            src={youtubeEmbed}
            title={reel.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-[#140F1E] px-4 py-3 text-xs text-[#D6CBE3]">
          <span className="font-medium text-[#FFF8EB]">{reel.title}</span>
          <span>{reel.subtitle}</span>
        </div>
      </div>
    );
  }

  if (isDirectVideo) {
    return (
      <div className="overflow-hidden rounded-xl border border-[#EAB954]/25 bg-black">
        <video
          src={reel.customUrl}
          poster={reel.posterImage}
          controls
          playsInline
          className="aspect-video w-full bg-black object-cover"
        />
        <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-[#140F1E] px-4 py-3 text-xs text-[#D6CBE3]">
          <span className="font-medium text-[#FFF8EB]">{reel.title}</span>
          <span>{reel.subtitle}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="overflow-hidden rounded-xl border border-[#EAB954]/30 bg-black shadow-2xl"
    >
      <div className="relative aspect-video w-full">
        <canvas
          ref={canvasRef}
          width={800}
          height={450}
          onClick={togglePlay}
          className="block h-full w-full cursor-pointer"
        />
        {!isPlaying && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={hasEnded ? `Replay ${reel.title}` : `Play ${reel.title}`}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/50 transition-colors hover:bg-black/35 cursor-pointer"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FFF4CC]/60 bg-[#EAB954] text-[#161009] shadow-[0_0_32px_rgba(234,185,84,0.6)] transition-transform hover:scale-105">
              {hasEnded ? (
                <RotateCcw className="h-6 w-6" />
              ) : (
                <Play className="h-7 w-7 translate-x-0.5" />
              )}
            </span>
            <span className="text-sm font-semibold tracking-wide text-[#FFF8EB]">
              {hasEnded ? 'Replay Secret Cinema Reel' : 'Play Hidden Thriller Video'}
            </span>
          </button>
        )}
      </div>

      {/* Cinema Controls Bar */}
      <div className="flex flex-wrap items-center gap-3 border-t border-white/10 bg-[#120D1B] px-4 py-3">
        <button
          type="button"
          onClick={togglePlay}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#EAB954]/15 px-3 py-1.5 text-xs font-medium text-[#FFF8EB] transition-colors hover:bg-[#EAB954]/25 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {isPlaying ? 'Pause' : 'Play'}
        </button>

        <button
          type="button"
          onClick={handleRestart}
          aria-label="Restart video"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-[#D6CBE3] transition-colors hover:bg-white/10 hover:text-[#FFF8EB] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restart
        </button>

        <input
          type="range"
          min={0}
          max={1}
          step={0.005}
          value={progress}
          onChange={(e) => handleScrub(parseFloat(e.target.value))}
          aria-label="Video timeline"
          className="h-1.5 flex-1 cursor-pointer accent-[#EAB954]"
        />

        <span className="inline-flex items-center gap-1.5 text-xs text-[#A89BB8] whitespace-nowrap shrink-0">
          <Film className="h-3.5 w-3.5 text-[#EAB954]" aria-hidden="true" />
          35mm · {reel.durationLabel}
        </span>

        <button
          type="button"
          onClick={handleCinemaFullscreen}
          aria-label="Expand video to fullscreen"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#D6CBE3] transition-colors hover:bg-white/10 hover:text-[#EAB954] cursor-pointer"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
