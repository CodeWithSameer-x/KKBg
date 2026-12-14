import { useEffect, useRef, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { ClueMeta, HuntConfig, VideoReelConfig } from '../../types/hunt';
import { HiddenVideoPlayer } from '../HiddenVideoPlayer';
import { soundEngine } from '../../utils/sound';

interface ScratchRelicClueProps {
  clue: ClueMeta;
  config: HuntConfig;
  reel: VideoReelConfig;
  recipientName: string;
  isSolved: boolean;
  onSolve: () => void;
  onNextClue: () => void;
}

export function ScratchRelicClue({
  clue,
  config,
  reel,
  recipientName,
  isSolved,
  onSolve,
  onNextClue,
}: ScratchRelicClueProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const solvedRef = useRef(isSolved);
  const [scratchedPct, setScratchedPct] = useState(isSolved ? 100 : 0);

  useEffect(() => {
    solvedRef.current = isSolved;
  }, [isSolved]);

  useEffect(() => {
    if (isSolved) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Metallic burnished gold foil surface
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#C99532');
    grad.addColorStop(0.35, '#E9C36A');
    grad.addColorStop(0.65, '#B67F21');
    grad.addColorStop(1, '#DFB153');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle engraved geometric border and prompt
    ctx.strokeStyle = 'rgba(30, 25, 21, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    ctx.fillStyle = 'rgba(30, 25, 21, 0.72)';
    ctx.font = '600 22px "Fraunces", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Scratch the Gold Foil to Reveal', w / 2, h / 2 - 8);
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Rub with your cursor or finger across this relic', w / 2, h / 2 + 20);
  }, [isSolved]);

  const calculateCleared = () => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return 0;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    const stride = 32; // sample every 8th pixel for speed
    const totalSampled = Math.floor(data.length / stride);
    for (let i = 3; i < data.length; i += stride) {
      if (data[i] < 128) transparent += 1;
    }
    return Math.min(100, Math.round((transparent / Math.max(1, totalSampled)) * 100));
  };

  const scratchAt = (clientX: number, clientY: number) => {
    if (solvedRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.fill();

    const pct = calculateCleared();
    setScratchedPct(pct);
    if (pct >= 45 && !solvedRef.current) {
      solvedRef.current = true;
      setScratchedPct(100);
      soundEngine.playClueSolved();
      onSolve();
    }
  };

  const handleRevealAll = () => {
    if (solvedRef.current) return;
    solvedRef.current = true;
    setScratchedPct(100);
    soundEngine.playClueSolved();
    onSolve();
  };

  if (isSolved) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[#E0AD48]">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Gold Foil Cleared · Hidden Video Reel I Unlocked</span>
          </div>
          <span className="text-xs text-[#9AA6BC]">Level 02 of 12</span>
        </div>

        <HiddenVideoPlayer
          reel={reel}
          recipientName={recipientName}
          senderName={config.senderName}
        />

        <div className="rounded-xl bg-[#FBF7EF] p-6 text-[#1E1915]">
          <p className="text-xs font-medium text-[#8C5E1A]">
            Chamber 02 Decoded · Seeker {recipientName}
          </p>
          <h3 className="mt-2 font-display text-2xl font-semibold text-[#1E1915]">
            {clue.wishHeadline}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#3B332C]">
            {clue.wishBody}
          </p>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNextClue();
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#E0AD48] px-5 py-2.5 text-sm font-semibold text-[#0B1220] transition-colors hover:bg-[#EBBC5E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Continue to Clue 03
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#C7D0DF]">
        <span>Rub away at least 45% of the antique gold foil to uncover your first hidden video.</span>
        <span className="font-mono-tabular text-xs text-[#E0AD48]">
          {scratchedPct}% cleared
        </span>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-[#E0AD48]/30 bg-[#FBF7EF]">
        {/* Hidden message underneath the foil */}
        <div className="flex min-h-[240px] flex-col items-center justify-center p-8 text-center text-[#1E1915]">
          <Sparkles className="mb-3 h-7 w-7 text-[#B88424]" aria-hidden="true" />
          <p className="text-xs font-medium text-[#8C5E1A]">Ancient Inscription Uncovered</p>
          <p className="mt-2 font-display text-2xl font-semibold">
            Key Shard II Awakens, {recipientName}!
          </p>
          <p className="mt-2 max-w-md text-sm text-[#493F37]">
            You uncovered Secret Archive Reel I: “{reel.title}”
          </p>
        </div>

        {/* Interactive Gold Foil Overlay */}
        <canvas
          ref={canvasRef}
          width={680}
          height={260}
          onPointerDown={(e) => {
            drawingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            drawingRef.current = false;
          }}
          onPointerCancel={() => {
            drawingRef.current = false;
          }}
          className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
        />
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4">
        <span className="text-xs text-[#9AA6BC]">
          Works with mouse drag or finger swipe.
        </span>
        <button
          type="button"
          onClick={handleRevealAll}
          className="inline-flex min-h-[40px] items-center rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#FBF7EF] transition-colors hover:border-[#E0AD48] hover:text-[#E0AD48] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Reveal Instantly
        </button>
      </div>
    </div>
  );
}
