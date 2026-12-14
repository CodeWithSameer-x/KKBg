import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Coins,
  Compass,
  Crown,
  Feather,
  Film,
  KeyRound,
  Lock,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ClueId, HuntConfig, HuntProgress } from '../types/hunt';
import { CLUE_CATALOG, HUNT_IMAGES, LEGENDARY_KEYS } from '../data/defaultHunt';
import { CountdownTimer } from './CountdownTimer';
import { RiddleSealClue } from './clues/RiddleSealClue';
import { ScratchRelicClue } from './clues/ScratchRelicClue';
import { CryptexDialClue } from './clues/CryptexDialClue';
import { TrapBridgeClue } from './clues/TrapBridgeClue';
import { MemoryMatchClue } from './clues/MemoryMatchClue';
import { LanternSearchClue } from './clues/LanternSearchClue';
import { AstrolabeOrbitClue } from './clues/AstrolabeOrbitClue';
import { MirrorLaserClue } from './clues/MirrorLaserClue';
import { EchoLanternsClue } from './clues/EchoLanternsClue';
import { ShadowVaultClue } from './clues/ShadowVaultClue';
import { CandleWishClue } from './clues/CandleWishClue';
import { PalaceMazeClue } from './clues/PalaceMazeClue';
import { soundEngine } from '../utils/sound';

interface TreasureMapViewProps {
  config: HuntConfig;
  progress: HuntProgress;
  activeClueId: ClueId;
  onSelectClue: (id: ClueId) => void;
  onSolveClue: (id: ClueId) => void;
  onClaimVoucher: (voucherId: string) => void;
  onToggleSound: () => void;
  onOpenFinale: () => void;
}

const TOTAL_LEVELS = CLUE_CATALOG.length;

const ACT_GROUPS: Array<{
  title: string;
  subtitle: string;
  ids: ClueId[];
}> = [
  { title: 'Act I', subtitle: 'Palace Gates', ids: [1, 2, 3, 4] },
  { title: 'Act II', subtitle: 'Enchanted Chambers', ids: [5, 6, 7, 8] },
  { title: 'Act III', subtitle: 'Thriller Sanctum', ids: [9, 10, 11, 12] },
];

export function TreasureMapView({
  config,
  progress,
  activeClueId,
  onSelectClue,
  onSolveClue,
  onClaimVoucher,
  onToggleSound,
  onOpenFinale,
}: TreasureMapViewProps) {
  const [mapImgFailed, setMapImgFailed] = useState(false);

  const solvedCount = progress.completedClues.length;
  const forgedKeysCount = LEGENDARY_KEYS.filter((k) =>
    progress.completedClues.includes(k.clueId)
  ).length;
  const allSolved = solvedCount >= TOTAL_LEVELS;

  const isClueUnlocked = (id: ClueId): boolean => {
    if (id === 1) return true;
    return progress.completedClues.includes((id - 1) as ClueId) || progress.completedClues.includes(id);
  };

  const activeClue = CLUE_CATALOG.find((c) => c.id === activeClueId) || CLUE_CATALOG[0];
  const isActiveSolved = progress.completedClues.includes(activeClue.id);

  const handleWaypointClick = (id: ClueId) => {
    if (!isClueUnlocked(id)) {
      soundEngine.playClick();
      return;
    }
    soundEngine.playWaypointChime();
    onSelectClue(id);
    const el = document.getElementById('clue-chamber');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const goToNextClue = (current: ClueId) => {
    const next = (current + 1) as ClueId;
    if (next <= TOTAL_LEVELS) {
      soundEngine.playWaypointChime();
      onSelectClue(next);
    }
  };

  const reel1 = config.videos[0];
  const reel2 = config.videos[1];
  const reel3 = config.videos[2] || config.videos[0];
  const reel4 = config.videos[3] || config.videos[config.videos.length - 1];
  const coffeeVoucher = config.vouchers[0];
  const movieVoucher = config.vouchers[1];
  const adventureVoucher = config.vouchers[2];

  return (
    <div className="relative z-20 mx-auto max-w-6xl space-y-6 px-3 py-4 sm:space-y-8 sm:px-6 sm:py-6 lg:py-8">
      {/* Workspace Game HUD Bar (Clean unboxed metadata + sound toggle) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 sm:gap-4 sm:pb-5">
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-wide text-[#E0AD48] sm:text-xs">
            3D Royal Mystery Game · 12 Adventure Levels · 9 Unique Keys
          </p>
          <h1 className="mt-0.5 truncate font-display text-xl font-semibold text-[#FBF7EF] sm:text-3xl">
            Seeker: {progress.recipientName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-1.5 text-xs text-[#C7D0DF]">
            <Crown className="h-4 w-4 text-[#EAB954]" aria-hidden="true" />
            <span className="font-medium text-[#FFF8EB]">
              {solvedCount >= 12
                ? 'Sovereign of Khazana'
                : solvedCount >= 8
                ? 'Sanctum Explorer'
                : solvedCount >= 4
                ? 'Palace Alchemist'
                : 'Royal Seeker'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#C7D0DF]">
            <Coins className="h-4 w-4 text-[#F6D377]" aria-hidden="true" />
            <span className="font-mono-tabular font-semibold text-[#FFE5A0]">
              {progress.goldCoins}
            </span>
            <span className="hidden sm:inline">Mohurs</span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#C7D0DF]">
            <KeyRound className="h-4 w-4 text-[#E0AD48]" aria-hidden="true" />
            <span className="font-mono-tabular font-medium text-[#FBF7EF]">
              {forgedKeysCount} / 9
            </span>
            <span>Keys</span>
          </div>

          <CountdownTimer
            targetIso={config.birthdayTargetIso}
            celebrationLiveNow={config.celebrationLiveNow}
            compact
          />

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={progress.soundEnabled ? 'Mute sound effects and music' : 'Enable sound effects and music'}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#EAB954]/25 bg-[#151020] px-3 py-1.5 text-xs font-medium text-[#FFF8EB] transition-colors hover:border-[#EAB954] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {progress.soundEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#EAB954]" aria-hidden="true" />
                Sound On
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-[#A89BB8]" aria-hidden="true" />
                Muted
              </>
            )}
          </button>
        </div>
      </div>

      {/* 3-Act Movie Adventure Progress Strip */}
      <div
        aria-label="Three Act Adventure Progression"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        {ACT_GROUPS.map((act) => {
          const doneInAct = act.ids.filter((id) => progress.completedClues.includes(id)).length;
          const actActive = act.ids.includes(activeClueId);
          const pct = Math.round((doneInAct / act.ids.length) * 100);
          return (
            <div
              key={act.title}
              className={`rounded-xl border px-4 py-3 transition-colors ${
                actActive
                  ? 'border-[#EAB954]/50 bg-[#1B132B]'
                  : 'border-white/10 bg-[#120D1D]/85'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono-tabular font-semibold text-[#EAB954]">
                  {act.title} · <span className="font-sans text-[#FFF8EB]">{act.subtitle}</span>
                </span>
                <span className="font-mono-tabular text-[#B8ABC9]">
                  {doneInAct}/{act.ids.length}
                </span>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={false}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-[#D84B68] via-[#EAB954] to-[#FFF2C2]"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Antique Parchment 9-Level Treasure Map */}
      <section aria-label="Interactive Khazana Treasure Map" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B5A9C5]">
          <span>Tap any glowing waypoint across all three acts to enter its chamber.</span>
          <span className="font-mono-tabular text-[#EAB954]">
            Quest Progress · {Math.round((solvedCount / TOTAL_LEVELS) * 100)}%
          </span>
        </div>

        <div className="relative aspect-[4/3] sm:aspect-[16/9] max-h-[460px] w-full overflow-hidden rounded-2xl border border-[#EAB954]/35 bg-[#140F1E] shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
          {!mapImgFailed ? (
            <motion.img
              src={HUNT_IMAGES.treasureMap}
              alt="Illustrated antique parchment treasure map with nine golden constellation waypoints"
              referrerPolicy="no-referrer"
              onError={() => setMapImgFailed(true)}
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#231B14] via-[#1B1612] to-[#0E1420]" />
          )}

          {/* Atmospheric Candlelight Sweep & Vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09070F]/75 via-[#09070F]/18 to-[#09070F]/35"
          />

          {/* Glowing Golden SVG Constellation Trail + Traveling Energy Sparks */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <filter id="goldTrailGlow">
                <feGaussianBlur stdDeviation="0.55" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {CLUE_CATALOG.slice(0, -1).map((node, i) => {
              const next = CLUE_CATALOG[i + 1];
              const isSegmentLit = progress.completedClues.includes(node.id);
              const mx = (node.mapX + next.mapX) / 2;
              const my = (node.mapY + next.mapY) / 2 + (i % 2 === 0 ? -7 : 7);
              const pathD = `M ${node.mapX} ${node.mapY} Q ${mx} ${my} ${next.mapX} ${next.mapY}`;
              const pathId = `trail-seg-${node.id}`;

              return (
                <g key={node.id}>
                  <motion.path
                    id={pathId}
                    d={pathD}
                    fill="none"
                    initial={false}
                    animate={{
                      stroke: isSegmentLit ? '#EAB954' : 'rgba(251, 247, 239, 0.32)',
                      strokeWidth: isSegmentLit ? 0.78 : 0.42,
                    }}
                    transition={{ duration: 0.6 }}
                    strokeDasharray={isSegmentLit ? 'none' : '1.4 1.4'}
                    filter={isSegmentLit ? 'url(#goldTrailGlow)' : undefined}
                  />
                  {/* Traveling golden energy pulse along unlocked trail segments */}
                  {isSegmentLit && (
                    <circle r="0.85" fill="#FFF4CC">
                      <animateMotion
                        dur={`${2.2 + (i % 3) * 0.4}s`}
                        repeatCount="indefinite"
                        path={pathD}
                      />
                    </circle>
                  )}
                </g>
              );
            })}
          </svg>

          {/* 9 Interactive Animated Waypoint Pins */}
          {CLUE_CATALOG.map((node) => {
            const unlocked = isClueUnlocked(node.id);
            const solved = progress.completedClues.includes(node.id);
            const isSelected = activeClueId === node.id;

            return (
              <motion.button
                key={node.id}
                type="button"
                onClick={() => handleWaypointClick(node.id)}
                disabled={!unlocked}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, delay: node.id * 0.04 }}
                whileHover={unlocked ? { scale: 1.16 } : undefined}
                whileTap={unlocked ? { scale: 0.94 } : undefined}
                style={{ left: `${node.mapX}%`, top: `${node.mapY}%` }}
                aria-label={`Level ${node.chapter}: ${node.title} (${
                  solved ? 'Solved' : unlocked ? 'Unlocked' : 'Locked'
                })`}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 sm:h-11 sm:w-11 items-center justify-center rounded-full border-2 font-mono-tabular text-[10px] sm:text-xs font-bold ${
                  solved
                    ? 'border-[#FFF8EB] bg-[#EAB954] text-[#140E08] shadow-[0_0_20px_rgba(234,185,84,0.65)] cursor-pointer'
                    : unlocked
                    ? isSelected
                      ? 'border-[#FFF8EB] bg-[#D84B68] text-[#FFF8EB] shadow-[0_0_28px_rgba(216,75,104,0.85)] cursor-pointer'
                      : 'border-[#EAB954] bg-[#120D1D]/92 text-[#EAB954] cursor-pointer'
                    : 'border-white/25 bg-[#0D0A14]/82 text-[#7E7491] cursor-not-allowed'
                }`}
              >
                {/* Double Pulsing Thriller Beacon around Active Unsolved Waypoint */}
                {unlocked && !solved && isSelected && (
                  <>
                    <motion.span
                      aria-hidden="true"
                      animate={{ scale: [1, 1.75], opacity: [0.75, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                      className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#EAB954]"
                    />
                    <motion.span
                      aria-hidden="true"
                      animate={{ scale: [1, 1.45], opacity: [0.65, 0] }}
                      transition={{ duration: 1.8, delay: 0.6, repeat: Infinity, ease: 'easeOut' }}
                      className="pointer-events-none absolute inset-0 rounded-full border border-[#D84B68]"
                    />
                  </>
                )}

                {solved ? (
                  <Check className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                ) : unlocked ? (
                  <span>{node.chapter}</span>
                ) : (
                  <Lock className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                )}

                {/* Tooltip label on hover/focus */}
                <span className="pointer-events-none absolute top-full mt-2 z-20 hidden rounded-md border border-[#EAB954]/30 bg-[#0D0A15]/96 px-2.5 py-1 text-[11px] font-sans font-medium text-[#FFF8EB] shadow-lg whitespace-nowrap group-hover:block group-focus-visible:block">
                  {node.chapter}. {node.title}
                </span>
              </motion.button>
            );
          })}

          {/* Subtle Brass Compass Rose Emblem in Top-Left */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-lg border border-[#EAB954]/25 bg-[#0D0A14]/90 px-2.5 py-1 text-[10px] text-[#EAB954] sm:left-4 sm:top-4 sm:px-3 sm:py-1.5 sm:text-[11px]"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            >
              <Compass className="h-3.5 w-3.5" />
            </motion.div>
            <span>12-Chamber Map</span>
          </div>

          {/* Grand Vault Shortcut Button when all 12 levels are solved */}
          {allSolved && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={onOpenFinale}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#EAB954] px-4 py-2 text-xs font-semibold text-[#161009] shadow-[0_0_32px_rgba(234,185,84,0.65)] transition-colors hover:bg-[#F3C96C] whitespace-nowrap shrink-0 cursor-pointer sm:min-h-[44px] sm:px-5 sm:text-sm"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Align All 9 Keys at 3D Box
              </motion.button>
            </motion.div>
          )}
        </div>

        {/* Interactive 9 Uniquely Named Legendary Keys Forge Strip */}
        <div
          aria-label="Nine Uniquely Named Golden Keys Progress"
          className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9"
        >
          {LEGENDARY_KEYS.map((keyItem) => {
            const unlocked = isClueUnlocked(keyItem.clueId);
            const solved = progress.completedClues.includes(keyItem.clueId);
            const selected = activeClueId === keyItem.clueId;
            return (
              <motion.button
                key={keyItem.index}
                type="button"
                disabled={!unlocked}
                whileHover={unlocked ? { y: -2 } : undefined}
                whileTap={unlocked ? { scale: 0.96 } : undefined}
                onClick={() => handleWaypointClick(keyItem.clueId)}
                className={`flex min-h-[58px] flex-col items-center justify-center rounded-xl border px-1.5 py-2 text-center transition-all ${
                  solved
                    ? 'border-[#EAB954]/65 bg-[#221933] text-[#FFF8EB] shadow-[0_0_18px_rgba(234,185,84,0.2)] cursor-pointer'
                    : selected
                    ? 'border-[#D84B68]/80 bg-[#281426] text-[#FFF8EB] shadow-[0_0_18px_rgba(216,75,104,0.28)] cursor-pointer'
                    : unlocked
                    ? 'border-white/15 bg-[#140F1E] text-[#E4DCEB] hover:border-[#EAB954]/45 cursor-pointer'
                    : 'border-white/6 bg-[#0E0A16] text-[#6B617A] cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-1 text-[11px] font-semibold">
                  {solved ? (
                    <KeyRound
                      className="h-3.5 w-3.5"
                      style={{ color: keyItem.gemColor }}
                      aria-hidden="true"
                    />
                  ) : unlocked ? (
                    <Sparkles className="h-3 w-3 text-[#D84B68]" aria-hidden="true" />
                  ) : (
                    <Lock className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span className="truncate">{keyItem.name}</span>
                </div>
                <span className="mt-0.5 max-w-full truncate text-[9px] opacity-80">
                  {solved ? `Key ${keyItem.roman} Forged` : unlocked ? `Lvl ${String(keyItem.clueId).padStart(2, '0')}` : 'Sealed'}
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Main Split: Active Clue Chamber (8 cols) + Point-by-Point Discovery Log (4 cols) */}
      <div id="clue-chamber" className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Active Clue Chamber with Dramatic Cinematic Reveal */}
        <section className="royal-surface relative overflow-hidden rounded-2xl p-6 shadow-[0_24px_70px_rgba(0,0,0,0.5)] sm:p-8 lg:col-span-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeClue.id}
              initial={{ opacity: 0, y: 16, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="mb-6 border-b border-white/10 pb-5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#E0AD48]">
                  <span className="font-mono-tabular font-semibold">
                    Level {activeClue.chapter} of {TOTAL_LEVELS}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeClue.act}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#D6CBE3]">{activeClue.mechanicLabel}</span>
                  {activeClue.hasVideo && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[#F28497]">
                        <Film className="h-3.5 w-3.5" aria-hidden="true" />
                        Contains Hidden Video
                      </span>
                    </>
                  )}
                </div>
                <h2 className="mt-2 font-display text-2xl font-semibold text-[#FBF7EF] sm:text-3xl">
                  {activeClue.title}
                </h2>
                <p className="mt-1 text-xs text-[#9AA6BC]">
                  Reward: {activeClue.rewardSummary}
                </p>
              </div>

              {activeClue.id === 1 && (
                <RiddleSealClue
                  clue={activeClue}
                  config={config}
                  recipientName={progress.recipientName}
                  isSolved={isActiveSolved}
                  onSolve={() => onSolveClue(1)}
                  onNextClue={() => goToNextClue(1)}
                />
              )}
              {activeClue.id === 2 && (
                <ScratchRelicClue
                  clue={activeClue}
                  config={config}
                  reel={reel1}
                  recipientName={progress.recipientName}
                  isSolved={isActiveSolved}
                  onSolve={() => onSolveClue(2)}
                  onNextClue={() => goToNextClue(2)}
                />
              )}
              {activeClue.id === 3 && (
                <CryptexDialClue
                  clue={activeClue}
                  config={config}
                  recipientName={progress.recipientName}
                  isSolved={isActiveSolved}
                  onSolve={() => onSolveClue(3)}
                  onNextClue={() => goToNextClue(3)}
                />
              )}
              {activeClue.id === 4 && (
                <TrapBridgeClue
                  clue={activeClue}
                  recipientName={progress.recipientName}
                  isSolved={isActiveSolved}
                  onSolve={() => onSolveClue(4)}
                  onNextClue={() => goToNextClue(4)}
                />
              )}
              {activeClue.id === 5 && (
                <MemoryMatchClue
                  clue={activeClue}
                  config={config}
                  reel={reel2}
                  voucher={coffeeVoucher}
                  isVoucherClaimed={
                    coffeeVoucher ? progress.claimedVouchers.includes(coffeeVoucher.id) : false
                  }
                  onClaimVoucher={onClaimVoucher}
                  recipientName={progress.recipientName}
                  isSolved={isActiveSolved}
                  onSolve={() => onSolveClue(5)}
                  onNextClue={() => goToNextClue(5)}
                />
              )}
              {activeClue.id === 6 && (
                <LanternSearchClue
                  clue={activeClue}
                  config={config}
                  recipientName={progress.recipientName}
                  isSolved={isActiveSolved}
                  onSolve={() => onSolveClue(6)}
                  onNextClue={() => goToNextClue(6)}
                />
              )}
              {activeClue.id === 7 && (
                <AstrolabeOrbitClue
                  clue={activeClue}
                  config={config}
                  reel={reel3}
                  voucher={movieVoucher}
                  isVoucherClaimed={
                    movieVoucher ? progress.claimedVouchers.includes(movieVoucher.id) : false
                  }
                  onClaimVoucher={onClaimVoucher}
                  recipientName={progress.recipientName}
                  isSolved={isActiveSolved}
                  onSolve={() => onSolveClue(7)}
                  onNextClue={() => goToNextClue(7)}
                />
              )}
              {activeClue.id === 8 && (
                <MirrorLaserClue
                  clue={activeClue}
                  recipientName={progress.recipientName}
                  isSolved={isActiveSolved}
                  onSolve={() => onSolveClue(8)}
                  onNextClue={() => goToNextClue(8)}
                />
              )}
              {activeClue.id === 9 && (
                <EchoLanternsClue
                  clue={activeClue}
                  recipientName={progress.recipientName}
                  isSolved={isActiveSolved}
                  onSolve={() => onSolveClue(9)}
                  onNextClue={() => goToNextClue(9)}
                />
              )}
              {activeClue.id === 10 && (
                <ShadowVaultClue
                  clue={activeClue}
                  voucher={adventureVoucher}
                  isVoucherClaimed={
                    adventureVoucher
                      ? progress.claimedVouchers.includes(adventureVoucher.id)
                      : false
                  }
                  onClaimVoucher={onClaimVoucher}
                  recipientName={progress.recipientName}
                  isSolved={isActiveSolved}
                  onSolve={() => onSolveClue(10)}
                  onNextClue={() => goToNextClue(10)}
                />
              )}
              {activeClue.id === 11 && (
                <CandleWishClue
                  clue={activeClue}
                  config={config}
                  reel={reel4}
                  recipientName={progress.recipientName}
                  isSolved={isActiveSolved}
                  onSolve={() => onSolveClue(11)}
                  onNextClue={() => goToNextClue(11)}
                />
              )}
              {activeClue.id === 12 && (
                <PalaceMazeClue
                  clue={activeClue}
                  recipientName={progress.recipientName}
                  isSolved={isActiveSolved}
                  onSolve={() => onSolveClue(12)}
                  onOpenFinale={onOpenFinale}
                />
              )}

              {/* Unlocked Hindi & Urdu Shayari Milestone Reward */}
              {isActiveSolved && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-6 rounded-xl border border-[#EAB954]/30 bg-[#120D1F] p-5"
                >
                  <div className="flex items-center gap-2 text-xs text-[#EAB954]">
                    <Feather className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Milestone Shayari Unlocked · Level {activeClue.chapter}</span>
                  </div>
                  <p className="mt-2.5 whitespace-pre-line font-display text-base italic leading-relaxed text-[#FFF8EB]">
                    {activeClue.shayariHinglish}
                  </p>
                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#C6BAD6]">
                    {activeClue.shayariHindi}
                  </p>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* Point-by-Point 9-Level Discovery Trail */}
        <aside className="royal-surface rounded-2xl p-6 lg:col-span-4">
          <div className="mb-4 flex items-baseline justify-between border-b border-white/10 pb-3">
            <h3 className="font-display text-lg font-semibold text-[#FFF8EB]">
              Point-by-Point Trail
            </h3>
            <span className="font-mono-tabular text-xs text-[#EAB954]">
              {solvedCount}/{TOTAL_LEVELS}
            </span>
          </div>

          <ol className="divide-y divide-white/8">
            {CLUE_CATALOG.map((item) => {
              const unlocked = isClueUnlocked(item.id);
              const solved = progress.completedClues.includes(item.id);
              const selected = activeClueId === item.id;

              return (
                <li key={item.id} className="py-2.5 first:pt-1 last:pb-1">
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => handleWaypointClick(item.id)}
                    className={`flex w-full items-start justify-between gap-3 rounded-lg p-2.5 text-left transition-colors ${
                      selected
                        ? 'bg-[#251B38]'
                        : unlocked
                        ? 'hover:bg-white/5 cursor-pointer'
                        : 'opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#9AA6BC]">
                        <span className="font-mono-tabular text-[#E0AD48]">
                          {item.chapter}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{item.mechanicLabel}</span>
                      </div>
                      <p className="mt-0.5 truncate text-sm font-medium text-[#FBF7EF]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#8D99AF]">
                        {solved
                          ? item.keyName
                            ? `${item.keyName} Forged`
                            : 'Trial Conquered'
                          : unlocked
                          ? 'Ready to explore'
                          : `Solve Level ${String(item.id - 1).padStart(2, '0')} to unlock`}
                      </p>
                    </div>

                    <span className="mt-1 shrink-0">
                      {solved ? (
                        <Check className="h-4 w-4 text-[#E0AD48]" aria-hidden="true" />
                      ) : unlocked ? (
                        <KeyRound className="h-4 w-4 text-[#FBF7EF]" aria-hidden="true" />
                      ) : (
                        <Lock className="h-4 w-4 text-[#7F8CA3]" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="mt-5 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenFinale();
              }}
              disabled={!allSolved}
              className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                allSolved
                  ? 'bg-[#EAB954] text-[#161009] shadow-[0_0_24px_rgba(234,185,84,0.45)] hover:bg-[#F3C96C] cursor-pointer'
                  : 'border border-white/10 bg-[#0D0A15] text-[#7D8AA3] cursor-not-allowed'
              }`}
            >
              {allSolved ? (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Align 9 Keys &amp; Open Khazana
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Grand Vault ({TOTAL_LEVELS - solvedCount} Levels Left)
                </>
              )}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
