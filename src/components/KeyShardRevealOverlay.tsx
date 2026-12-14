import { motion } from 'motion/react';
import { ArrowRight, Feather, ShieldCheck, Sparkles } from 'lucide-react';
import { ClueId, ClueMeta } from '../types/hunt';
import { LEGENDARY_KEYS } from '../data/defaultHunt';
import { soundEngine } from '../utils/sound';

interface KeyShardRevealOverlayProps {
  clue: ClueMeta;
  completedClues: ClueId[];
  recipientName: string;
  onContinue: () => void;
}

const TOTAL_KEYS = 9;

export function KeyShardRevealOverlay({
  clue,
  completedClues,
  recipientName,
  onContinue,
}: KeyShardRevealOverlayProps) {
  const forgedKeyCount = LEGENDARY_KEYS.filter((k) =>
    completedClues.includes(k.clueId)
  ).length;
  const isKeyLevel = Boolean(clue.keyName && clue.keyIndex);
  const allLevelsDone = completedClues.length >= 12;
  const gemAccent = clue.keyColor || '#EAB954';

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="key-shard-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#07050C]/94 p-3 sm:items-center sm:p-4"
    >
      {/* Rotating Golden Sunburst Rays + Expanding Aura */}
      <motion.div
        aria-hidden="true"
        initial={{ scale: 0.4, opacity: 0, rotate: 0 }}
        animate={{ scale: [0.4, 1.2, 1.08], opacity: [0, 0.9, 0.72], rotate: 45 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(234,185,84,0.38) 0%, rgba(216,75,104,0.16) 45%, rgba(7,5,12,0) 74%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.96 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-lg rounded-2xl border border-[#EAB954]/50 bg-[#151020] p-6 text-center shadow-[0_30px_90px_rgba(0,0,0,0.8)] sm:p-8"
      >
        {/* Rising Ornate Unique Golden Key OR Act Gate Crest */}
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          <motion.span
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute inset-0 rounded-full border border-dashed border-[#EAB954]/45"
          />
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.6, opacity: 0.9 }}
            animate={{ scale: 1.7, opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#FFF2C2]"
          />
          <motion.div
            initial={{ y: 28, rotate: -28, scale: 0.55, opacity: 0 }}
            animate={{ y: 0, rotate: 0, scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-20 w-20 items-center justify-center rounded-full border border-[#EAB954]/70 bg-[#221933] shadow-[0_0_44px_rgba(234,185,84,0.5)]"
          >
            {isKeyLevel ? (
              <svg
                viewBox="0 0 88 88"
                className="h-12 w-12 drop-shadow-[0_0_12px_rgba(245,204,122,0.85)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="shardGold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFF4CC" />
                    <stop offset="50%" stopColor={gemAccent} />
                    <stop offset="100%" stopColor="#A87018" />
                  </linearGradient>
                </defs>
                <circle cx="30" cy="44" r="15" fill="none" stroke="url(#shardGold)" strokeWidth="5.5" />
                <circle cx="30" cy="44" r="5" fill={gemAccent} />
                <rect x="44" y="40.5" width="34" height="7" rx="3.5" fill="url(#shardGold)" />
                <rect x="64" y="47" width="6" height="11" rx="2" fill="url(#shardGold)" />
                <rect x="73" y="47" width="5.5" height="8" rx="2" fill="url(#shardGold)" />
              </svg>
            ) : (
              <ShieldCheck className="h-10 w-10 text-[#EAB954]" aria-hidden="true" />
            )}
          </motion.div>
        </div>

        <p className="mt-4 text-xs font-semibold tracking-[0.16em] text-[#EAB954]">
          {allLevelsDone
            ? 'ALL 12 LEVELS CLEARED · 3D KHAZANA BOX AWAITS YOUR 9 KEYS!'
            : isKeyLevel
            ? `LEGENDARY KEY ${clue.keyIndex} OF ${TOTAL_KEYS} FORGED · ${clue.keyName?.toUpperCase()}`
            : `ADVENTURE GATE CONQUERED · ${forgedKeyCount} / ${TOTAL_KEYS} KEYS HELD`}
        </p>

        <h2
          id="key-shard-title"
          className="mt-2 font-display text-2xl font-semibold text-[#FFF8EB] sm:text-3xl"
        >
          {isKeyLevel ? `${clue.keyName} Unlocked!` : `${clue.title} Cleared!`}
        </h2>

        <p className="mt-2 text-xs text-[#C6BAD6]">
          Shaabaash {recipientName || 'Seeker'} — {clue.keySubtitle || clue.rewardSummary}
        </p>

        {/* Ancient Palace Couplet Parchment Ribbon */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.28 }}
          className="parchment-sheet mt-6 rounded-xl p-5 text-center"
        >
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#8C5E1A]">
            <Feather className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Shahi Paigham · Level {clue.chapter}</span>
          </div>
          <p className="mt-3 whitespace-pre-line font-display text-lg italic leading-relaxed text-[#201710]">
            “{clue.shayariHinglish}”
          </p>
          <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed text-[#5E4A36]">
            {clue.shayariHindi}
          </p>
        </motion.div>

        {/* Visual 9-Unique-Keys Progress Dots */}
        <div
          aria-label={`${forgedKeyCount} of ${TOTAL_KEYS} unique golden keys collected`}
          className="mt-5 flex items-center justify-center gap-1.5"
        >
          {LEGENDARY_KEYS.map((k) => {
            const hasKey = completedClues.includes(k.clueId);
            return (
              <span
                key={k.index}
                title={k.name}
                style={hasKey ? { backgroundColor: k.gemColor } : undefined}
                className={`h-2 rounded-full transition-all ${
                  hasKey
                    ? 'w-5 shadow-[0_0_12px_rgba(234,185,84,0.8)]'
                    : 'w-2 bg-white/15'
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playSparkle();
            onContinue();
          }}
          className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#EAB954] px-6 py-2.5 text-sm font-semibold text-[#161009] shadow-lg transition-colors hover:bg-[#F3C96C] whitespace-nowrap cursor-pointer"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {isKeyLevel ? `Claim ${clue.keyName} & Continue` : 'Continue Expedition'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </motion.div>
    </motion.div>
  );
}
