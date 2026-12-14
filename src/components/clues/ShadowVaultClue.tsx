import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Gift, Lock, ShieldAlert, Unlock } from 'lucide-react';
import { ClueMeta, VoucherItem } from '../../types/hunt';
import { HUNT_IMAGES } from '../../data/defaultHunt';
import { soundEngine } from '../../utils/sound';

interface ShadowVaultClueProps {
  clue: ClueMeta;
  voucher?: VoucherItem;
  isVoucherClaimed: boolean;
  onClaimVoucher: (voucherId: string) => void;
  recipientName: string;
  isSolved: boolean;
  onSolve: () => void;
  onNextClue: () => void;
}

interface TumblerStage {
  targetStart: number; // degrees 0..360
  targetSpan: number; // width of glowing golden sweet spot in degrees
  speed: number; // deg per second
  direction: 1 | -1;
}

const STAGES: TumblerStage[] = [
  { targetStart: 35, targetSpan: 72, speed: 125, direction: 1 },
  { targetStart: 205, targetSpan: 60, speed: 155, direction: -1 },
  { targetStart: 110, targetSpan: 50, speed: 185, direction: 1 },
  { targetStart: 280, targetSpan: 44, speed: 215, direction: -1 },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

export function ShadowVaultClue({
  clue,
  voucher,
  isVoucherClaimed,
  onClaimVoucher,
  recipientName,
  isSolved,
  onSolve,
  onNextClue,
}: ShadowVaultClueProps) {
  const [stageIdx, setStageIdx] = useState(isSolved ? STAGES.length : 0);
  const [angle, setAngle] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [flashMode, setFlashMode] = useState<'none' | 'hit' | 'miss'>('none');
  const [statusText, setStatusText] = useState(
    'Tap LOCK TUMBLER when the golden needle crosses the glowing ruby zone.'
  );

  const angleRef = useRef(0);
  const stageRef = useRef(stageIdx);
  const lockedDoneRef = useRef(isSolved);

  useEffect(() => {
    stageRef.current = stageIdx;
  }, [stageIdx]);

  // Smooth 60fps needle sweep + rising thriller heartbeat on later tumblers
  useEffect(() => {
    if (isSolved || stageIdx >= STAGES.length) return;

    let rafId = 0;
    let lastTime = performance.now();
    let lastBeat = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const st = STAGES[stageRef.current] || STAGES[0];
      const nextAngle = (angleRef.current + st.speed * st.direction * dt + 360) % 360;
      angleRef.current = nextAngle;
      setAngle(nextAngle);

      // Suspense heartbeat gets faster on tumblers 3 & 4
      const beatGap = Math.max(680, 1300 - stageRef.current * 190);
      if (now - lastBeat > beatGap) {
        lastBeat = now;
        soundEngine.playHeartbeatPulse(0.45 + stageRef.current * 0.14);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isSolved, stageIdx]);

  const attemptLock = useCallback(() => {
    if (lockedDoneRef.current || stageRef.current >= STAGES.length) return;
    const st = STAGES[stageRef.current];
    const current = ((angleRef.current % 360) + 360) % 360;
    const end = st.targetStart + st.targetSpan;
    const hit =
      end <= 360
        ? current >= st.targetStart && current <= end
        : current >= st.targetStart || current <= end - 360;

    setShakeKey((k) => k + 1);

    if (hit) {
      const nextStage = stageRef.current + 1;
      setFlashMode('hit');
      soundEngine.playLockpickSuccess(stageRef.current);
      window.setTimeout(() => setFlashMode('none'), 420);

      if (nextStage >= STAGES.length) {
        lockedDoneRef.current = true;
        setStageIdx(STAGES.length);
        setStatusText('ALL FOUR OBSIDIAN BOLTS SHATTERED! Forging Key Shard VIII...');
        soundEngine.playThrillerBoom();
        window.setTimeout(() => {
          soundEngine.playClueSolved();
          onSolve();
        }, 720);
      } else {
        setStageIdx(nextStage);
        setStatusText(
          `Tumbler ${nextStage} unlocked! Speed rising — lock Tumbler ${nextStage + 1} of 4.`
        );
      }
    } else {
      setFlashMode('miss');
      soundEngine.playLockpickMiss();
      setStatusText('Missed the sweet spot! Steady your breath and strike inside the crimson-gold arc.');
      window.setTimeout(() => setFlashMode('none'), 350);
    }
  }, [onSolve]);

  // Allow Space / Enter for instant tactile reflex
  useEffect(() => {
    if (isSolved || stageIdx >= STAGES.length) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        attemptLock();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSolved, stageIdx, attemptLock]);

  if (isSolved) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[#EAB954]">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Key Shard VIII Forged · Shadow Vault Breached</span>
          </div>
          <span className="text-xs text-[#A89BB8]">Level 10 of 12</span>
        </div>

        <div className="parchment-sheet rounded-xl p-6">
          <p className="text-xs font-medium text-[#8C5E1A]">
            Thriller Sanctum Conquered · {recipientName}
          </p>
          <h3 className="mt-2 font-display text-2xl font-semibold text-[#201710]">
            {clue.wishHeadline}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#463626]">{clue.wishBody}</p>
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
                  Claim Adventure Voucher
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
            Continue to Level 11 · Five Sanctum Flames
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  const activeStage = STAGES[Math.min(stageIdx, STAGES.length - 1)];
  const arcPath = describeArc(
    140,
    140,
    104,
    activeStage.targetStart,
    activeStage.targetStart + activeStage.targetSpan
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#D6CBE3]">
        <p className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#D84B68]" aria-hidden="true" />
          <span>{statusText}</span>
        </p>
        <span className="font-mono-tabular text-xs text-[#EAB954]">
          Bolts Opened: {stageIdx} / 4
        </span>
      </div>

      {/* Noir Thriller Vault Mechanism Stage */}
      <motion.div
        key={shakeKey}
        animate={
          flashMode === 'miss'
            ? { x: [0, -7, 7, -4, 4, 0] }
            : flashMode === 'hit'
            ? { scale: [1, 1.02, 1] }
            : {}
        }
        transition={{ duration: 0.28 }}
        className="relative overflow-hidden rounded-2xl border border-[#EAB954]/30 bg-[#0A0710] p-6 sm:p-8"
      >
        <img
          src={HUNT_IMAGES.vaultMechanism}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-26"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09070F]/75 via-[#09070F]/50 to-[#09070F]/90"
        />

        {/* Hit / Miss Dramatic Screen Flash */}
        {flashMode !== 'none' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              background:
                flashMode === 'hit'
                  ? 'radial-gradient(circle, rgba(234,185,84,0.4) 0%, rgba(0,0,0,0) 70%)'
                  : 'radial-gradient(circle, rgba(216,75,104,0.38) 0%, rgba(0,0,0,0) 70%)',
            }}
          />
        )}

        <div className="relative z-10 flex flex-col items-center gap-6">
          {/* 4 Heavy Vault Bolt Indicators */}
          <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
            {STAGES.map((_, i) => {
              const unlocked = i < stageIdx;
              const current = i === stageIdx;
              return (
                <div
                  key={i}
                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 font-mono-tabular text-xs font-semibold transition-all ${
                    unlocked
                      ? 'border-[#EAB954] bg-[#251C36] text-[#EAB954] shadow-[0_0_16px_rgba(234,185,84,0.3)]'
                      : current
                      ? 'border-[#D84B68] bg-[#291322] text-[#FFF8EB]'
                      : 'border-white/10 bg-[#100B18] text-[#7D7290]'
                  }`}
                >
                  {unlocked ? (
                    <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>B-0{i + 1}</span>
                </div>
              );
            })}
          </div>

          {/* Interactive Precision Vault Dial */}
          <button
            type="button"
            onClick={attemptLock}
            aria-label="Strike vault tumbler lock"
            className="group relative flex h-[260px] w-[260px] items-center justify-center rounded-full focus:outline-none cursor-pointer"
          >
            <svg viewBox="0 0 280 280" className="h-full w-full">
              {/* Outer Heavy Obsidian Dial Track */}
              <circle
                cx="140"
                cy="140"
                r="122"
                fill="rgba(12,9,20,0.85)"
                stroke="rgba(234,185,84,0.3)"
                strokeWidth="3"
              />
              <circle
                cx="140"
                cy="140"
                r="104"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="16"
              />

              {/* Glowing Crimson-Gold Sweet Spot Arc */}
              <path
                d={arcPath}
                fill="none"
                stroke="#D84B68"
                strokeWidth="18"
                strokeLinecap="round"
                opacity="0.85"
              />
              <path
                d={arcPath}
                fill="none"
                stroke="#F6D377"
                strokeWidth="8"
                strokeLinecap="round"
              />

              {/* Rotating Golden Lockpick Needle */}
              <g transform={`rotate(${angle} 140 140)`}>
                <line
                  x1="140"
                  y1="140"
                  x2="140"
                  y2="24"
                  stroke="#FFF4CC"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <circle cx="140" cy="36" r="7" fill="#EAB954" stroke="#FFF8EB" strokeWidth="2" />
              </g>

              {/* Center Brass Hub */}
              <circle
                cx="140"
                cy="140"
                r="32"
                fill="#181125"
                stroke="#EAB954"
                strokeWidth="3"
              />
              <text
                x="140"
                y="145"
                textAnchor="middle"
                fill="#FFF8EB"
                fontSize="13"
                fontWeight="700"
                fontFamily="monospace"
              >
                STRIKE
              </text>
            </svg>
          </button>

          <button
            type="button"
            onClick={attemptLock}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#D84B68] px-7 py-3 text-sm font-semibold text-[#FFF8EB] shadow-[0_0_28px_rgba(216,75,104,0.45)] transition-colors hover:bg-[#E55B78] whitespace-nowrap cursor-pointer"
          >
            Lock Tumbler {Math.min(stageIdx + 1, 4)} / 4 (or Press Space)
          </button>
        </div>
      </motion.div>
    </div>
  );
}
