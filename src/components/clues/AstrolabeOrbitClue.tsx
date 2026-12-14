import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Gift, RotateCcw, RotateCw, Sparkles } from 'lucide-react';
import { ClueMeta, HuntConfig, VideoReelConfig, VoucherItem } from '../../types/hunt';
import { HUNT_IMAGES } from '../../data/defaultHunt';
import { HiddenVideoPlayer } from '../HiddenVideoPlayer';
import { soundEngine } from '../../utils/sound';

interface AstrolabeOrbitClueProps {
  clue: ClueMeta;
  config: HuntConfig;
  reel: VideoReelConfig;
  voucher?: VoucherItem;
  isVoucherClaimed: boolean;
  onClaimVoucher: (voucherId: string) => void;
  recipientName: string;
  isSolved: boolean;
  onSolve: () => void;
  onNextClue: () => void;
}

// 8 discrete positions (each step = 45 deg). Position 0 = 12 o'clock alignment!
const INITIAL_STEPS: [number, number, number] = [3, 5, 2];
const RING_NAMES = ['Outer Moon Ring', 'Middle Star Ring', 'Inner Sun Ring'] as const;

export function AstrolabeOrbitClue({
  clue,
  config,
  reel,
  voucher,
  isVoucherClaimed,
  onClaimVoucher,
  recipientName,
  isSolved,
  onSolve,
  onNextClue,
}: AstrolabeOrbitClueProps) {
  // Track cumulative step counts so SVG rotation animates smoothly without snapping backwards across 360->0
  const [steps, setSteps] = useState<[number, number, number]>(
    isSolved ? [0, 0, 0] : INITIAL_STEPS
  );
  const [aligningBurst, setAligningBurst] = useState(false);

  const isRingAligned = (stepCount: number) => ((stepCount % 8) + 8) % 8 === 0;
  const alignedFlags = [
    isRingAligned(steps[0]),
    isRingAligned(steps[1]),
    isRingAligned(steps[2]),
  ];
  const alignedCount = alignedFlags.filter(Boolean).length;

  const rotateRing = (ringIdx: 0 | 1 | 2, delta: 1 | -1) => {
    if (isSolved || aligningBurst) return;

    const next: [number, number, number] = [...steps] as [number, number, number];
    next[ringIdx] += delta;
    setSteps(next);

    const nowAligned = isRingAligned(next[ringIdx]);
    if (nowAligned) {
      soundEngine.playAstrolabeAlign();
    } else {
      soundEngine.playAstrolabeRotate();
    }

    if (
      isRingAligned(next[0]) &&
      isRingAligned(next[1]) &&
      isRingAligned(next[2])
    ) {
      setAligningBurst(true);
      soundEngine.playThrillerBoom();
      window.setTimeout(() => {
        soundEngine.playClueSolved();
        onSolve();
      }, 900);
    }
  };

  if (isSolved) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[#EAB954]">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Key Shard VI Forged · Hidden Video Reel III &amp; Voucher Unlocked</span>
          </div>
          <span className="text-xs text-[#A89BB8]">Level 07 of 12</span>
        </div>

        <HiddenVideoPlayer
          reel={reel}
          recipientName={recipientName}
          senderName={config.senderName}
        />

        <div className="parchment-sheet rounded-xl p-6">
          <p className="text-xs font-medium text-[#8C5E1A]">
            Celestial Chamber · Act II Complete
          </p>
          <h3 className="mt-2 font-display text-2xl font-semibold text-[#201710]">
            {clue.wishHeadline}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#463626]">
            {clue.wishBody}
          </p>
        </div>

        {voucher && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#EAB954]/35 bg-[#191228] p-5">
            <div>
              <p className="font-mono-tabular text-xs text-[#EAB954]">{voucher.code}</p>
              <h4 className="mt-1 font-display text-xl font-semibold text-[#FFF8EB]">
                {voucher.title}
              </h4>
              <p className="mt-1 text-xs text-[#C6BAD6]">{voucher.description}</p>
            </div>
            <button
              type="button"
              disabled={isVoucherClaimed}
              onClick={() => {
                soundEngine.playSparkle();
                onClaimVoucher(voucher.id);
              }}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isVoucherClaimed
                  ? 'border border-[#EAB954]/35 bg-[#221933] text-[#EAB954] cursor-default'
                  : 'bg-[#EAB954] text-[#161009] hover:bg-[#F3C96C]'
              }`}
            >
              {isVoucherClaimed ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Voucher Claimed
                </>
              ) : (
                <>
                  <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                  Claim Treat Voucher
                </>
              )}
            </button>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onNextClue}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#EAB954] px-5 py-2.5 text-sm font-semibold text-[#161009] transition-colors hover:bg-[#F3C96C] whitespace-nowrap cursor-pointer"
          >
            Continue to Level 08 · Sunbeam Mirrors
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#D6CBE3]">
        <p>
          Rotate all three antique brass astrolabe rings until every glowing jewel locks into the
          golden <span className="font-semibold text-[#EAB954]">12 o&apos;clock starlight beam</span>.
        </p>
        <span className="font-mono-tabular text-xs text-[#EAB954]">
          {alignedCount} / 3 Rings Aligned
        </span>
      </div>

      {/* Atmospheric Observatory Stage */}
      <div className="relative overflow-hidden rounded-2xl border border-[#EAB954]/30 bg-[#0D0916] p-5 sm:p-7">
        <img
          src={HUNT_IMAGES.astrolabeChamber}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-28"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09070F]/70 via-[#09070F]/45 to-[#09070F]/85"
        />

        {/* Alignment Nova Flash */}
        {aligningBurst && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: [0, 0.95, 0.7], scale: [0.4, 1.8, 2.2] }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              background:
                'radial-gradient(circle, rgba(255,244,200,0.85) 0%, rgba(234,185,84,0.38) 45%, rgba(9,7,15,0) 75%)',
            }}
          />
        )}

        <div className="relative z-10 flex flex-col items-center gap-6">
          {/* Interactive SVG Concentric Astrolabe */}
          <div className="relative flex h-[280px] w-[280px] items-center justify-center sm:h-[310px] sm:w-[310px]">
            {/* Vertical Golden Starlight Alignment Conduit at 12 o'clock */}
            <motion.div
              aria-hidden="true"
              animate={{
                opacity: alignedCount === 3 ? 1 : 0.45 + alignedCount * 0.16,
                scaleY: alignedCount === 3 ? 1.05 : 1,
              }}
              className="pointer-events-none absolute left-1/2 top-0 z-10 h-1/2 w-[3px] -translate-x-1/2 bg-gradient-to-b from-[#FFF3C4] via-[#EAB954] to-transparent shadow-[0_0_18px_#EAB954]"
            />

            <svg
              viewBox="0 0 300 300"
              className="h-full w-full drop-shadow-[0_0_28px_rgba(234,185,84,0.22)]"
              role="img"
              aria-label="Three rotating celestial brass astrolabe rings"
            >
              <defs>
                <radialGradient id="astrolabeCore" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFF4CC" />
                  <stop offset="45%" stopColor="#EAB954" />
                  <stop offset="100%" stopColor="#322042" />
                </radialGradient>
              </defs>

              {/* Top 12 o'clock Alignment Beacon Marker */}
              <polygon
                points="150,4 142,18 158,18"
                fill={alignedCount === 3 ? '#FFF4CC' : '#EAB954'}
              />

              {/* Outer Ring (radius 126) */}
              <motion.g
                animate={{ rotate: steps[0] * 45 }}
                transition={{ type: 'spring', stiffness: 170, damping: 18 }}
                style={{ transformOrigin: '150px 150px' }}
                onClick={() => rotateRing(0, 1)}
                className="cursor-pointer"
              >
                <circle
                  cx="150"
                  cy="150"
                  r="126"
                  fill="none"
                  stroke={alignedFlags[0] ? '#F6D377' : 'rgba(234,185,84,0.45)'}
                  strokeWidth={alignedFlags[0] ? '12' : '9'}
                  strokeDasharray="16 6"
                />
                <circle
                  cx="150"
                  cy="150"
                  r="116"
                  fill="none"
                  stroke="rgba(255,248,235,0.2)"
                  strokeWidth="1.5"
                />
                {/* Outer Ring Crest Jewel at its 0-deg top */}
                <circle
                  cx="150"
                  cy="24"
                  r="10"
                  fill={alignedFlags[0] ? '#FFF4CC' : '#D84B68'}
                  stroke="#EAB954"
                  strokeWidth="3"
                />
              </motion.g>

              {/* Middle Ring (radius 90) */}
              <motion.g
                animate={{ rotate: steps[1] * 45 }}
                transition={{ type: 'spring', stiffness: 185, damping: 18 }}
                style={{ transformOrigin: '150px 150px' }}
                onClick={() => rotateRing(1, 1)}
                className="cursor-pointer"
              >
                <circle
                  cx="150"
                  cy="150"
                  r="90"
                  fill="none"
                  stroke={alignedFlags[1] ? '#F6D377' : 'rgba(234,185,84,0.55)'}
                  strokeWidth={alignedFlags[1] ? '11' : '8'}
                  strokeDasharray="10 5"
                />
                <circle
                  cx="150"
                  cy="60"
                  r="9"
                  fill={alignedFlags[1] ? '#FFF4CC' : '#D84B68'}
                  stroke="#EAB954"
                  strokeWidth="3"
                />
              </motion.g>

              {/* Inner Ring (radius 56) */}
              <motion.g
                animate={{ rotate: steps[2] * 45 }}
                transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                style={{ transformOrigin: '150px 150px' }}
                onClick={() => rotateRing(2, 1)}
                className="cursor-pointer"
              >
                <circle
                  cx="150"
                  cy="150"
                  r="56"
                  fill="none"
                  stroke={alignedFlags[2] ? '#F6D377' : 'rgba(234,185,84,0.65)'}
                  strokeWidth={alignedFlags[2] ? '10' : '7.5'}
                />
                <circle
                  cx="150"
                  cy="94"
                  r="8.5"
                  fill={alignedFlags[2] ? '#FFF4CC' : '#D84B68'}
                  stroke="#EAB954"
                  strokeWidth="2.5"
                />
              </motion.g>

              {/* Center Sun Core */}
              <circle
                cx="150"
                cy="150"
                r="24"
                fill="url(#astrolabeCore)"
                stroke="#FFF4CC"
                strokeWidth="2"
              />
            </svg>
          </div>

          {/* Tactile Ring Rotation Controls */}
          <div className="grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">
            {([0, 1, 2] as const).map((idx) => {
              const aligned = alignedFlags[idx];
              return (
                <div
                  key={RING_NAMES[idx]}
                  className={`flex flex-col items-center rounded-xl border p-3 transition-colors ${
                    aligned
                      ? 'border-[#EAB954] bg-[#241B35]/90 shadow-[0_0_20px_rgba(234,185,84,0.22)]'
                      : 'border-white/15 bg-[#120D1D]/85'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FFF8EB]">
                    {aligned && <Sparkles className="h-3.5 w-3.5 text-[#EAB954]" aria-hidden="true" />}
                    <span>{RING_NAMES[idx]}</span>
                  </div>
                  <span
                    className={`mt-0.5 text-[11px] ${
                      aligned ? 'text-[#EAB954]' : 'text-[#A89BB8]'
                    }`}
                  >
                    {aligned ? 'Aligned' : 'Rotate to 12:00'}
                  </span>
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => rotateRing(idx, -1)}
                      aria-label={`Rotate ${RING_NAMES[idx]} counter-clockwise`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#1C142B] text-[#FFF8EB] transition-colors hover:border-[#EAB954] hover:text-[#EAB954] cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => rotateRing(idx, 1)}
                      aria-label={`Rotate ${RING_NAMES[idx]} clockwise`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#EAB954]/45 bg-[#251A38] text-[#EAB954] transition-colors hover:bg-[#EAB954] hover:text-[#161009] cursor-pointer"
                    >
                      <RotateCw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
