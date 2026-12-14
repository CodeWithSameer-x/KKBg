import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Play, Sparkles, Volume2 } from 'lucide-react';
import { ClueMeta } from '../../types/hunt';
import { soundEngine } from '../../utils/sound';

interface EchoLanternsClueProps {
  clue: ClueMeta;
  recipientName: string;
  isSolved: boolean;
  onSolve: () => void;
  onNextClue: () => void;
}

const LANTERNS = [
  {
    id: 0,
    name: 'Amber Gold',
    noteLabel: 'Sa',
    glow: 'rgba(234, 185, 84, 0.85)',
    body: 'from-[#F6D377] via-[#EAB954] to-[#9E6B14]',
    border: 'border-[#EAB954]',
  },
  {
    id: 1,
    name: 'Royal Ruby',
    noteLabel: 'Ga',
    glow: 'rgba(216, 75, 104, 0.85)',
    body: 'from-[#F58CA0] via-[#D84B68] to-[#831D36]',
    border: 'border-[#D84B68]',
  },
  {
    id: 2,
    name: 'Starlight Sapphire',
    noteLabel: 'Pa',
    glow: 'rgba(92, 162, 248, 0.85)',
    body: 'from-[#9BC7FF] via-[#518EE6] to-[#1D3E82]',
    border: 'border-[#5CA2F8]',
  },
  {
    id: 3,
    name: 'Emerald Moon',
    noteLabel: 'Ni',
    glow: 'rgba(72, 199, 142, 0.85)',
    body: 'from-[#9AEBC4] via-[#3EB782] to-[#165D41]',
    border: 'border-[#48C78E]',
  },
];

// 3 ascending musical rounds (3 -> 4 -> 5 chimes)
const ROUND_SEQUENCES: number[][] = [
  [0, 1, 2],
  [1, 3, 0, 2],
  [0, 2, 1, 3, 0],
];

const COMPLIMENT_CASCADE = [
  'Andhere mehal mein har sur ek chhupa hua darwaza kholta hai.',
  'Sadiyon se khamosh the ye fanoos, aaj tumhari lay par jaage hain.',
  'Saat chaabiyan mil chukin — ab aakhri do taale saamne hain.',
  'Jo sabr aur hunar se chale, usi ke saamne Khazana jhukta hai.',
  'Shadow Vault ki deewarein kaamp rahi hain — tayyar raho.',
  'Nauvein kamre ke peeche aisa raaz hai jo tumne kabhi socha na hoga.',
];

export function EchoLanternsClue({
  clue,
  recipientName,
  isSolved,
  onSolve,
  onNextClue,
}: EchoLanternsClueProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [phase, setPhase] = useState<'ready' | 'watching' | 'playing' | 'mistake' | 'won'>(
    isSolved ? 'won' : 'ready'
  );
  const [litLantern, setLitLantern] = useState<number | null>(null);
  const [inputStep, setInputStep] = useState(0);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const playSequence = useCallback((targetRound: number) => {
    clearTimers();
    const seq = ROUND_SEQUENCES[targetRound];
    setPhase('watching');
    setInputStep(0);
    setLitLantern(null);

    seq.forEach((lanternId, i) => {
      const tOn = window.setTimeout(() => {
        setLitLantern(lanternId);
        soundEngine.playEchoLanternNote(lanternId);
      }, 450 + i * 640);

      const tOff = window.setTimeout(() => {
        setLitLantern(null);
      }, 450 + i * 640 + 420);

      timersRef.current.push(tOn, tOff);
    });

    const tDone = window.setTimeout(() => {
      setLitLantern(null);
      setPhase('playing');
    }, 450 + seq.length * 640 + 180);
    timersRef.current.push(tDone);
  }, []);

  const handleLanternTap = (lanternId: number) => {
    if (phase !== 'playing' || isSolved) return;

    const seq = ROUND_SEQUENCES[roundIdx];
    const expected = seq[inputStep];

    setLitLantern(lanternId);
    const tClear = window.setTimeout(() => setLitLantern(null), 320);
    timersRef.current.push(tClear);

    if (lanternId !== expected) {
      soundEngine.playLockpickMiss();
      setPhase('mistake');
      const tRetry = window.setTimeout(() => {
        playSequence(roundIdx);
      }, 950);
      timersRef.current.push(tRetry);
      return;
    }

    soundEngine.playEchoLanternNote(lanternId);
    const nextStep = inputStep + 1;
    setInputStep(nextStep);

    if (nextStep >= seq.length) {
      if (roundIdx + 1 < ROUND_SEQUENCES.length) {
        const nextRound = roundIdx + 1;
        setRoundIdx(nextRound);
        setPhase('watching');
        const tNext = window.setTimeout(() => {
          soundEngine.playSparkle();
          playSequence(nextRound);
        }, 720);
        timersRef.current.push(tNext);
      } else {
        setPhase('won');
        soundEngine.playClueSolved();
        const tSolve = window.setTimeout(() => {
          onSolve();
        }, 550);
        timersRef.current.push(tSolve);
      }
    }
  };

  if (isSolved) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[#EAB954]">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Key Shard VII Forged · Hall of Echoes Unlocked</span>
          </div>
          <span className="text-xs text-[#A89BB8]">Level 09 of 12</span>
        </div>

        <div className="parchment-sheet rounded-xl p-6">
          <p className="text-xs font-medium text-[#8C5E1A]">
            Sanctum Echoes · Seeker {recipientName}
          </p>
          <h3 className="mt-2 font-display text-2xl font-semibold text-[#201710]">
            {clue.wishHeadline}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#463626]">{clue.wishBody}</p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {COMPLIMENT_CASCADE.map((line, i) => (
            <motion.div
              key={line}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.08 }}
              className="rounded-xl border border-[#EAB954]/25 bg-[#161024] p-4"
            >
              <span className="font-mono-tabular text-[11px] text-[#EAB954]">
                Echo 0{i + 1}
              </span>
              <p className="mt-1.5 font-display text-base italic leading-relaxed text-[#FFF8EB]">
                “{line}”
              </p>
            </motion.div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onNextClue}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#EAB954] px-5 py-2.5 text-sm font-semibold text-[#161009] transition-colors hover:bg-[#F3C96C] whitespace-nowrap cursor-pointer"
          >
            Continue to Level 10 · Shadow Vault
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  const currentSeq = ROUND_SEQUENCES[roundIdx];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#D6CBE3]">
          Watch the glowing palace lanterns chime in rhythm, then tap them back in the exact order.
        </p>
        <div className="flex items-center gap-3">
          <span className="font-mono-tabular text-xs text-[#EAB954]">
            Round {roundIdx + 1} / {ROUND_SEQUENCES.length}
          </span>
          {phase !== 'ready' && (
            <button
              type="button"
              disabled={phase === 'watching'}
              onClick={() => playSequence(roundIdx)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#EAB954]/35 bg-[#1B1427] px-3 py-1.5 text-xs font-medium text-[#EAB954] transition-colors hover:border-[#EAB954] disabled:opacity-45 cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              Replay Rhythm
            </button>
          )}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-[#EAB954]/25 bg-gradient-to-b from-[#150F24] via-[#0E0A18] to-[#08060F] px-4 py-8 sm:px-8">
        {/* Status Indicator Banner */}
        <div className="mb-7 text-center">
          {phase === 'ready' ? (
            <button
              type="button"
              onClick={() => playSequence(0)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#EAB954] px-6 py-2.5 text-sm font-semibold text-[#161009] shadow-[0_0_28px_rgba(234,185,84,0.4)] transition-colors hover:bg-[#F3C96C] cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              Awaken the Lantern Symphony
            </button>
          ) : (
            <p
              className={`font-mono-tabular text-xs font-semibold tracking-[0.18em] ${
                phase === 'mistake'
                  ? 'text-[#F28497]'
                  : phase === 'watching'
                  ? 'text-[#EAB954]'
                  : 'text-[#9AEBC4]'
              }`}
            >
              {phase === 'watching'
                ? 'LISTEN & WATCH THE LANTERNS...'
                : phase === 'mistake'
                ? 'ECHO SLIPPED — REPLAYING MELODY...'
                : `YOUR TURN · TAP ${currentSeq.length - inputStep} MORE`}
            </p>
          )}
        </div>

        {/* 4 Floating Animated Mughal Lanterns */}
        <div className="mx-auto grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
          {LANTERNS.map((lantern, idx) => {
            const active = litLantern === lantern.id;
            return (
              <motion.button
                key={lantern.id}
                type="button"
                disabled={phase !== 'playing'}
                onClick={() => handleLanternTap(lantern.id)}
                animate={{
                  y: active ? -10 : [0, idx % 2 === 0 ? -5 : 5, 0],
                  scale: active ? 1.08 : 1,
                }}
                transition={
                  active
                    ? { duration: 0.2 }
                    : { duration: 3.4 + idx * 0.4, repeat: Infinity, ease: 'easeInOut' }
                }
                whileTap={phase === 'playing' ? { scale: 0.94 } : undefined}
                aria-label={`Tap ${lantern.name} lantern`}
                className={`relative flex flex-col items-center rounded-2xl border p-4 transition-all ${
                  active
                    ? `${lantern.border} bg-[#221933]`
                    : 'border-white/12 bg-[#120D1E]/90 hover:border-white/30'
                } ${phase === 'playing' ? 'cursor-pointer' : 'cursor-default'}`}
              >
                {/* Shockwave Ripple on Glow */}
                {active && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 0.5, opacity: 0.9 }}
                    animate={{ scale: 1.9, opacity: 0 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={{
                      background: `radial-gradient(circle, ${lantern.glow} 0%, rgba(0,0,0,0) 70%)`,
                    }}
                  />
                )}

                {/* Hanging Chain */}
                <div className="h-5 w-0.5 bg-[#EAB954]/45" />
                {/* Brass Cap */}
                <div className="h-2.5 w-8 rounded-t-full bg-[#EAB954]" />
                {/* Glowing Glass Lantern Body */}
                <div
                  className={`relative flex h-24 w-16 items-center justify-center rounded-2xl border-2 bg-gradient-to-b ${
                    lantern.body
                  } ${active ? 'border-[#FFF8EB] opacity-100' : 'border-[#EAB954]/45 opacity-60'}`}
                  style={
                    active
                      ? { boxShadow: `0 0 36px ${lantern.glow}, inset 0 0 18px #FFF8EB` }
                      : undefined
                  }
                >
                  <Sparkles
                    className={`h-6 w-6 transition-transform ${
                      active ? 'scale-125 text-[#FFF8EB]' : 'text-[#FFF8EB]/70'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                {/* Brass Base */}
                <div className="h-2 w-7 rounded-b-full bg-[#B47E1E]" />

                <span className="mt-3 text-xs font-semibold text-[#FFF8EB]">
                  {lantern.name}
                </span>
                <span className="font-mono-tabular text-[10px] text-[#EAB954]">
                  Note {lantern.noteLabel}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Sequence Progress Pips */}
        {phase !== 'ready' && (
          <div className="mt-7 flex items-center justify-center gap-2">
            {currentSeq.map((_, i) => (
              <span
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i < inputStep
                    ? 'w-7 bg-[#EAB954] shadow-[0_0_12px_rgba(234,185,84,0.8)]'
                    : 'w-2.5 bg-white/15'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
