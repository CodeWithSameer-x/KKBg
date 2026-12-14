import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronDown,
  Flame,
  Flower2,
  KeyRound,
  RotateCcw,
  Sparkles,
  UserPlus,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HuntConfig, LegendaryKeyMeta } from '../types/hunt';
import { LEGENDARY_KEYS, interpolateName } from '../data/defaultHunt';
import { soundEngine } from '../utils/sound';
import { Vault3DChestStage, VaultStage } from './Vault3DChestStage';
import { FarmaanLine, Royal3DFarmaanScroll } from './Royal3DFarmaanScroll';
import { RoyalDriveVideoPlayer } from './RoyalDriveVideoPlayer';

interface VaultOpeningCeremonyProps {
  config: HuntConfig;
  recipientName: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onConfettiBurst: () => void;
  onRosePetals: () => void;
  onSetMegaGulab: (active: boolean) => void;
  onComplete: () => void;
  onResetGame: () => void;
}

export function VaultOpeningCeremony({
  config,
  recipientName,
  soundEnabled,
  onToggleSound,
  onConfettiBurst,
  onRosePetals,
  onSetMegaGulab,
  onComplete,
  onResetGame,
}: VaultOpeningCeremonyProps) {
  const [stage, setStage] = useState<VaultStage>('KEY_ALIGNMENT');
  const [insertedKeys, setInsertedKeys] = useState<number[]>([]);
  const [keyPulse, setKeyPulse] = useState(0);
  const [lastInsertedKey, setLastInsertedKey] = useState<LegendaryKeyMeta | null>(null);
  const [dragOverBox, setDragOverBox] = useState(false);

  const [revealedCount, setRevealedCount] = useState(0);
  const [fireworkTrigger, setFireworkTrigger] = useState(0);
  const [videoTriggerNonce, setVideoTriggerNonce] = useState(0);
  const videoSectionRef = useRef<HTMLDivElement | null>(null);
  const sequenceTimersRef = useRef<number[]>([]);

  const displayName = recipientName.trim() || 'Best Friend';

  const scrollWishes = useMemo<FarmaanLine[]>(() => {
    const letterParagraphs = interpolateName(config.personalLetter, displayName)
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const shayariText = interpolateName(config.customShayari || '', displayName).trim();

    const items: FarmaanLine[] = [
      { text: `Happy Birthday, ${displayName}!`, kind: 'headline' },
    ];

    if (shayariText) {
      items.push({ text: shayariText, kind: 'shayari' });
    }

    letterParagraphs.slice(0, 2).forEach((p) => {
      items.push({ text: p, kind: 'body' });
    });

    items.push({
      text: 'May every palace door you knock on this year swing open into laughter, grace, and unforgettable royal adventures.',
      kind: 'body',
    });

    return items;
  }, [config.personalLetter, config.customShayari, displayName]);

  const handleAutoFireworkSound = useCallback(() => {
    soundEngine.playFirecrackerSalvo();
  }, []);

  const clearSequenceTimers = useCallback(() => {
    sequenceTimersRef.current.forEach((id) => window.clearTimeout(id));
    sequenceTimersRef.current = [];
  }, []);

  // Silence previous background audio when entering the 9-Key Alignment Ritual & clean up on unmount
  useEffect(() => {
    soundEngine.stopAmbientMusic();
    soundEngine.stopBirthdayMelody();
    soundEngine.stopThrillerScore();
    onSetMegaGulab(false);
    return () => {
      clearSequenceTimers();
      onSetMegaGulab(false);
    };
  }, [clearSequenceTimers, onSetMegaGulab]);

  // Trigger the full 360° Cinematic Camera Tour + Pre-Opening Congratulations + Automatic Dense Gulab Varsha Opening!
  const triggerChestOpeningSequence = useCallback(() => {
    clearSequenceTimers();
    setRevealedCount(0);

    // 1. TOP VIEW (0.0s -> 2.4s)
    setStage('ORBIT_TOP_VIEW');
    soundEngine.playSuspenseRiser(2.2);
    soundEngine.playHeartbeatPulse(0.85);

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      sequenceTimersRef.current.push(id);
    };

    // 2. DRAMATIC ZOOM IN (2.4s -> 4.5s)
    schedule(() => {
      setStage('ORBIT_ZOOM_IN');
      soundEngine.playChestVibrate();
    }, 2400);

    // 3. FULL 360° ORBIT -> BACK VIEW -> RETURN TO FRONT (4.5s -> 9.3s)
    schedule(() => {
      setStage('ORBIT_360_BACK');
      soundEngine.playSuspenseRiser(3.2);
    }, 4500);

    // 4. PRE-OPENING CONGRATULATIONS MESSAGE AT FRONT VIEW BEFORE OPENING (9.3s -> 12.3s)
    schedule(() => {
      setStage('CONGRATS_REVEAL');
      soundEngine.playClueSolved();
      soundEngine.playHeartbeatPulse(0.95);
      onConfettiBurst();
    }, 9300);

    // 5. SOVEREIGN MASTER KEY SWOOP & TURN (12.3s -> 14.0s)
    schedule(() => {
      setStage('KEY_ARRIVING');
      soundEngine.playKeyInsertAndTurn();
      soundEngine.playSuspenseRiser(1.5);
    }, 12300);

    // 6. GRAND CHEST OPENING + ULTRA-DENSE AUTOMATIC GULAB VARSHA + SKY FIRECRACKERS + HAPPY BIRTHDAY MUSIC!
    schedule(() => {
      setStage('CHEST_OPENING');
      soundEngine.playThrillerBoom();
      soundEngine.playVaultOpen();
      soundEngine.playBirthdayMelody(undefined, true);
      onSetMegaGulab(true);
      onRosePetals();
      onConfettiBurst();
    }, 14000);

    // Extra dense Gulab Varsha surge right as the lid hits full open!
    schedule(() => {
      onRosePetals();
    }, 14900);

    // 7. ROYAL 3D FARMAAN UNFURLED
    schedule(() => {
      setStage('SCROLL_UNFURLING');
      soundEngine.playPaperUnfurl();
      onRosePetals();
    }, 15800);

    // 8. WISHES & AUTO-SCROLL VIDEO BELOW
    schedule(() => {
      setStage('WISHES_PLAYING');
      onConfettiBurst();
      onRosePetals();
    }, 16800);
  }, [clearSequenceTimers, onConfettiBurst, onRosePetals, onSetMegaGulab]);

  // Bring a single uniquely named key one-by-one into the 3D Khazana Box
  const insertUniqueKey = (keyMeta: LegendaryKeyMeta) => {
    if (stage !== 'KEY_ALIGNMENT') return;
    if (insertedKeys.includes(keyMeta.index)) return;

    const next = [...insertedKeys, keyMeta.index];
    setInsertedKeys(next);
    setLastInsertedKey(keyMeta);
    setKeyPulse((p) => p + 1);
    soundEngine.playKeySlotLock(keyMeta.index);

    if (next.length >= LEGENDARY_KEYS.length) {
      const id = window.setTimeout(() => {
        triggerChestOpeningSequence();
      }, 780);
      sequenceTimersRef.current.push(id);
    }
  };

  // Auto-reveal each birthday wish line-by-line once the 3D Royal Farmaan opens
  useEffect(() => {
    if (stage !== 'WISHES_PLAYING') return;
    if (revealedCount >= scrollWishes.length) return;

    const timer = window.setTimeout(
      () => {
        setRevealedCount((prev) => prev + 1);
        soundEngine.playScrollLineChime();
      },
      revealedCount === 0 ? 250 : 1050
    );

    return () => window.clearTimeout(timer);
  }, [stage, revealedCount, scrollWishes.length]);

  const handleRestartRitual = () => {
    clearSequenceTimers();
    soundEngine.stopBirthdayMelody();
    soundEngine.playClick();
    onSetMegaGulab(false);
    setStage('KEY_ALIGNMENT');
    setInsertedKeys([]);
    setLastInsertedKey(null);
    setRevealedCount(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollToVideo = () => {
    soundEngine.playSparkle();
    videoSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setVideoTriggerNonce((n) => n + 1);
  };

  const isChestOpen =
    stage === 'CHEST_OPENING' ||
    stage === 'SCROLL_UNFURLING' ||
    stage === 'WISHES_PLAYING';

  const isScrollVisible =
    stage === 'SCROLL_UNFURLING' || stage === 'WISHES_PLAYING';

  const isCinematicPreOpen =
    stage === 'ORBIT_TOP_VIEW' ||
    stage === 'ORBIT_ZOOM_IN' ||
    stage === 'ORBIT_360_BACK' ||
    stage === 'CONGRATS_REVEAL' ||
    stage === 'VIBRATING' ||
    stage === 'KEY_ARRIVING';

  const nextSuggestedKey = LEGENDARY_KEYS.find((k) => !insertedKeys.includes(k.index)) || null;

  const stageCaption =
    stage === 'KEY_ALIGNMENT'
      ? `Bring Each of Your 9 Unique Keys to the 3D Box (${insertedKeys.length} / 9)`
      : stage === 'ORBIT_TOP_VIEW'
      ? '360° Vault View · Overhead Top Inspection'
      : stage === 'ORBIT_ZOOM_IN'
      ? '360° Vault View · Zooming Into the Royal Seal'
      : stage === 'ORBIT_360_BACK'
      ? '360° Vault View · Rotating Around Back View to Front'
      : stage === 'CONGRATS_REVEAL'
      ? `Congratulations, ${displayName}! Preparing to Open the Vault...`
      : stage === 'KEY_ARRIVING'
      ? 'The Sovereign Seal Turns Inside the Royal Box...'
      : stage === 'CHEST_OPENING'
      ? 'The Forbidden Vault Opens — Gulab Varsha & Sky Firecrackers!'
      : stage === 'SCROLL_UNFURLING'
      ? 'Read Your 3D Raja-Maharaja Royal Farmaan...'
      : 'Read the Royal Farmaan · Scroll Down to Auto-Play Your Special Video';

  return (
    <section
      aria-label="3D Grand Khazana Opening Ceremony"
      className={`relative flex w-full flex-col items-center justify-between overflow-x-clip bg-[#06040D] px-3 py-3 sm:px-6 sm:py-5 ${
        stage === 'KEY_ALIGNMENT' ? 'h-dvh overflow-hidden' : 'min-h-dvh'
      }`}
    >
      {/* REAL Three.js 3D Chest + Flying Key + Sky Firecrackers Scene */}
      <Vault3DChestStage
        stage={stage}
        fireworkTrigger={fireworkTrigger}
        alignedKeyCount={insertedKeys.length}
        keyPulse={keyPulse}
        onAutoFireworkSound={handleAutoFireworkSound}
      />

      {/* Widescreen Suspense Cinema Letterbox Bars (during 360° pre-opening camera tour) */}
      <motion.div
        aria-hidden="true"
        animate={{ y: isCinematicPreOpen ? 0 : -110 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed inset-x-0 top-0 z-20 h-[7vh] bg-black"
      />
      <motion.div
        aria-hidden="true"
        animate={{ y: isCinematicPreOpen ? 0 : 110 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[7vh] bg-black"
      />

      {/* Top Compact Game Controls */}
      <div className="relative z-30 flex w-full max-w-5xl flex-wrap items-center justify-between gap-2">
        <span className="rounded-lg border border-[#EAB954]/35 bg-[#120D1E]/92 px-3 py-1.5 text-[11px] font-medium text-[#EAB954]">
          {stageCaption}
        </span>

        <div className="flex flex-wrap items-center gap-2">
          {isChestOpen && (
            <>
              <button
                type="button"
                onClick={() => {
                  setFireworkTrigger((n) => n + 1);
                  onConfettiBurst();
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D84B68]/60 bg-[#261221]/92 px-3 py-1.5 text-xs font-semibold text-[#FFF8EB] transition-colors hover:bg-[#3A1931] whitespace-nowrap cursor-pointer"
              >
                <Flame className="h-3.5 w-3.5 text-[#FF7B95]" aria-hidden="true" />
                <span className="hidden sm:inline">Firecracker</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playSparkle();
                  onRosePetals();
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#EAB954]/45 bg-[#22162A]/92 px-3 py-1.5 text-xs font-semibold text-[#FFE5A0] transition-colors hover:bg-[#311F3B] whitespace-nowrap cursor-pointer"
              >
                <Flower2 className="h-3.5 w-3.5 text-[#F26B88]" aria-hidden="true" />
                <span className="hidden sm:inline">Gulab Varsha</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#120D1E]/92 px-3 py-1.5 text-xs font-medium text-[#FFF8EB] transition-colors hover:border-[#EAB954] whitespace-nowrap cursor-pointer"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#EAB954]" aria-hidden="true" />
                <span className="hidden sm:inline">Sound On</span>
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-[#9AA6BC]" aria-hidden="true" />
                <span className="hidden sm:inline">Muted</span>
              </>
            )}
          </button>

          {isChestOpen && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onComplete();
              }}
              className="inline-flex min-h-[38px] items-center rounded-lg border border-white/15 bg-[#120D1E]/92 px-3 py-1.5 text-xs font-medium text-[#D6CBE3] transition-colors hover:text-[#FFF8EB] whitespace-nowrap cursor-pointer"
            >
              Vault
            </button>
          )}
        </div>
      </div>

      {/* STAGE 1: INTERACTIVE ONE-BY-ONE 9-UNIQUE-KEY ALIGNMENT RITUAL (100% Fit in Screen!) */}
      {stage === 'KEY_ALIGNMENT' ? (
        <div className="relative z-30 flex w-full max-w-5xl flex-1 flex-col items-center justify-between py-2 sm:py-3">
          {/* Header & 9 Illuminated Socket Slots */}
          <div className="w-full max-w-3xl text-center">
            <p className="font-mono-tabular text-[10px] font-bold tracking-[0.26em] text-[#EAB954] sm:text-xs">
              THE FINAL RITUAL · ALIGN ALL 9 LEGENDARY KEYS ONE BY ONE
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#FFF8EB] drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)] sm:text-3xl">
              Bring Every Unique Key to the 3D Box
            </h1>

            {/* 9 Socket Indicators */}
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
              {LEGENDARY_KEYS.map((k) => {
                const locked = insertedKeys.includes(k.index);
                return (
                  <div
                    key={k.index}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition-all ${
                      locked
                        ? 'border-[#FFE599] bg-[#362511]/95 text-[#FFF4CC] shadow-[0_0_12px_rgba(234,185,84,0.6)]'
                        : 'border-white/15 bg-[#120C1F]/85 text-[#887C9C]'
                    }`}
                  >
                    {locked ? (
                      <Check className="h-3 w-3 text-[#EAB954]" aria-hidden="true" />
                    ) : (
                      <span className="font-mono-tabular">{k.roman}</span>
                    )}
                    <span className="hidden sm:inline">{k.name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Drop-Target Overlay Centered Directly Over the Live 3D Chest Lock */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverBox(true);
            }}
            onDragLeave={() => setDragOverBox(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverBox(false);
              const idx = Number(e.dataTransfer.getData('text/plain'));
              const found = LEGENDARY_KEYS.find((k) => k.index === idx);
              if (found) insertUniqueKey(found);
            }}
            onClick={() => {
              if (nextSuggestedKey) insertUniqueKey(nextSuggestedKey);
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && nextSuggestedKey) {
                e.preventDefault();
                insertUniqueKey(nextSuggestedKey);
              }
            }}
            aria-label={
              nextSuggestedKey
                ? `Insert next key: ${nextSuggestedKey.name}`
                : 'All 9 keys aligned'
            }
            className={`group relative my-2 flex h-32 w-60 flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 text-center transition-all cursor-pointer sm:h-40 sm:w-72 ${
              dragOverBox
                ? 'scale-105 border-[#FFF2B2] bg-[#EAB954]/20 shadow-[0_0_40px_rgba(234,185,84,0.65)]'
                : 'border-[#EAB954]/55 bg-[#090612]/35 hover:border-[#FFE599] hover:bg-[#EAB954]/10'
            }`}
          >
            <AnimatePresence mode="wait">
              {lastInsertedKey ? (
                <motion.div
                  key={lastInsertedKey.index}
                  initial={{ scale: 0.75, opacity: 0, y: 12 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.1 }}
                  className="space-y-1"
                >
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-bold text-[#140D05]"
                    style={{ backgroundColor: lastInsertedKey.gemColor }}
                  >
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    {lastInsertedKey.name} Locked In!
                  </span>
                  <p className="text-[11px] text-[#FFEAB6]">
                    {insertedKeys.length} of 9 keys turned ·{' '}
                    {nextSuggestedKey ? `Next: ${nextSuggestedKey.name}` : 'Opening 3D Chest...'}
                  </p>
                </motion.div>
              ) : (
                <div className="space-y-1">
                  <KeyRound className="mx-auto h-6 w-6 text-[#EAB954]" aria-hidden="true" />
                  <p className="text-xs font-semibold text-[#FFF8EB]">
                    Drop Any Key Here or Tap Keys Below
                  </p>
                  <p className="text-[10px] text-[#D8C59B]">
                    Bring all 9 unique keys one by one to unlock the box
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Interactive 9 Uniquely Named Keys Tray (Drag to Box OR Tap One by One) */}
          <div className="w-full rounded-2xl border border-[#EAB954]/35 bg-[#100A1C]/94 p-3 shadow-[0_20px_60px_rgba(0,0,0,0.85)] sm:p-4">
            <div className="mb-2 flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#EAB954]">
                Your 9 Forged Keys — Tap or Drag One by One to the Box
              </span>
              <span className="font-mono-tabular text-[#D6CBE3]">
                {insertedKeys.length} / 9 Aligned
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-9 sm:gap-2">
              {LEGENDARY_KEYS.map((keyMeta) => {
                const used = insertedKeys.includes(keyMeta.index);
                const isNext = nextSuggestedKey?.index === keyMeta.index;

                return (
                  <motion.button
                    key={keyMeta.index}
                    type="button"
                    disabled={used}
                    draggable={!used}
                    onDragStart={(e) => {
                      const de = e as unknown as React.DragEvent<HTMLButtonElement>;
                      de.dataTransfer?.setData('text/plain', String(keyMeta.index));
                    }}
                    whileHover={!used ? { y: -4, scale: 1.04 } : undefined}
                    whileTap={!used ? { scale: 0.94 } : undefined}
                    onClick={() => insertUniqueKey(keyMeta)}
                    className={`relative flex min-h-[60px] flex-col items-center justify-center rounded-xl border px-1.5 py-2 text-center transition-all sm:min-h-[72px] ${
                      used
                        ? 'border-[#EAB954]/25 bg-[#1B152A]/50 text-[#7A6F8E] opacity-55 cursor-default'
                        : isNext
                        ? 'border-[#FFE699] bg-gradient-to-b from-[#3A2811] to-[#1E142B] text-[#FFF8EB] shadow-[0_0_20px_rgba(234,185,84,0.5)] cursor-grab active:cursor-grabbing'
                        : 'border-[#EAB954]/45 bg-[#19112A] text-[#FFF8EB] hover:border-[#FFE699] hover:bg-[#261A3E] cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <KeyRound
                      className="h-4 w-4 sm:h-5 sm:w-5"
                      style={{ color: used ? '#6F6580' : keyMeta.gemColor }}
                      aria-hidden="true"
                    />
                    <span className="mt-1 max-w-full truncate text-[10px] font-bold leading-tight sm:text-[11px]">
                      {keyMeta.name}
                    </span>
                    <span className="max-w-full truncate text-[9px] text-[#C8B99D]">
                      {used ? 'Aligned ✓' : `Key ${keyMeta.roman}`}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* STAGE 2: 360° PRE-OPENING TOUR + CONGRATULATIONS + 3D CHEST BURST + DENSE GULAB VARSHA + ROYAL FARMAAN */
        <div className="relative z-20 flex w-full flex-1 flex-col items-center justify-between py-3 sm:py-5">
          <AnimatePresence mode="wait">
            {stage === 'ORBIT_TOP_VIEW' || stage === 'ORBIT_ZOOM_IN' || stage === 'ORBIT_360_BACK' ? (
              <motion.div
                key={stage}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.5 }}
                className="pointer-events-none mt-4 px-4 text-center"
              >
                <p className="font-mono-tabular text-[11px] font-bold tracking-[0.28em] text-[#EAB954] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:text-xs">
                  {stage === 'ORBIT_TOP_VIEW'
                    ? '360° VAULT SCAN · TOP VIEW'
                    : stage === 'ORBIT_ZOOM_IN'
                    ? 'LOCK ENGAGED · CLOSE-UP ZOOM'
                    : '360° CINEMATIC ORBIT · BACK VIEW → FRONT'}
                </p>
                <p className="mt-1 font-display text-lg italic text-[#FFF4D6] drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)] sm:text-2xl">
                  {stage === 'ORBIT_TOP_VIEW'
                    ? 'Inspecting the sealed royal vault from above...'
                    : stage === 'ORBIT_ZOOM_IN'
                    ? 'All nine legendary keys are resonating inside the lock...'
                    : 'Sweeping 360° around the ancient vault before unveiling its secret...'}
                </p>
              </motion.div>
            ) : stage === 'CONGRATS_REVEAL' || stage === 'KEY_ARRIVING' ? (
              <motion.div
                key="pre-open-congrats"
                initial={{ opacity: 0, scale: 0.84, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.06 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none mt-4 max-w-2xl rounded-2xl border border-[#EAB954]/55 bg-[#120A1E]/85 px-5 py-4 text-center shadow-[0_20px_60px_rgba(0,0,0,0.85)] sm:px-8 sm:py-5"
              >
                <p className="font-mono-tabular text-[10px] font-bold tracking-[0.28em] text-[#FFD87A] sm:text-xs">
                  ✦ QUEST COMPLETE · ALL 12 CHAMBERS &amp; 9 KEYS CONQUERED ✦
                </p>
                <h1
                  className="mt-1.5 font-display text-3xl font-bold leading-tight text-[#FFF8EB] sm:text-5xl"
                  style={{
                    textShadow:
                      '0 0 26px rgba(234,185,84,0.85), 0 4px 16px rgba(0,0,0,0.9)',
                  }}
                >
                  Congratulations, {displayName}!
                </h1>
                <p className="mt-2 text-xs text-[#F2DFB6] sm:text-sm">
                  {stage === 'CONGRATS_REVEAL'
                    ? 'You solved every mystery and unlocked every seal. Brace yourself — the Forbidden Vault is opening now...'
                    : 'Turning the Sovereign Key — opening the 3D Royal Vault!'}
                </p>
              </motion.div>
            ) : isChestOpen ? (
              <motion.div
                key="happy-birthday-reveal"
                initial={{ opacity: 0, scale: 0.72, y: 24 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none mt-1 px-2 text-center"
              >
                <p className="font-mono-tabular text-[11px] font-semibold tracking-[0.26em] text-[#FFD87A] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-xs">
                  SURPRISE! ALL 9 KEYS UNLOCKED THE SECRET · JANAMDIN MUBARAK HO
                </p>
                <h1
                  className="mt-1 font-display text-3xl font-bold leading-tight text-[#FFF8EB] sm:text-5xl md:text-6xl"
                  style={{
                    textShadow:
                      '0 0 28px rgba(234,185,84,0.85), 0 0 60px rgba(216,75,104,0.55), 0 4px 18px rgba(0,0,0,0.9)',
                  }}
                >
                  Happy Birthday, {displayName}!
                </h1>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Open center viewport spacer so the live 3D chest & sky firecrackers shine clearly */}
          <div
            className={`w-full transition-all duration-700 ${
              isScrollVisible ? 'min-h-[120px] sm:min-h-[160px]' : 'min-h-[48vh]'
            }`}
          />

          {/* 3D RAJA-MAHARAJA ROYAL FARMAAN + SPECIAL BIRTHDAY VIDEO RIGHT BELOW IT */}
          <AnimatePresence>
            {isScrollVisible && (
              <motion.div
                initial={{ opacity: 0, y: 52, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-30 mx-auto w-full max-w-3xl space-y-8 pb-10"
              >
                <Royal3DFarmaanScroll
                  recipientName={displayName}
                  senderName={config.senderName}
                  lines={scrollWishes}
                  revealedCount={stage === 'WISHES_PLAYING' ? revealedCount : 0}
                  onStampCelebration={() => {
                    onConfettiBurst();
                    onRosePetals();
                    setFireworkTrigger((n) => n + 1);
                  }}
                  footerSlot={
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={
                        revealedCount >= Math.min(2, scrollWishes.length)
                          ? { opacity: 1 }
                          : { opacity: 0 }
                      }
                      transition={{ duration: 0.5 }}
                      className="space-y-3 pt-2"
                    >
                      {config.finaleVideoUrl?.trim() && (
                        <div className="flex justify-center">
                          <button
                            type="button"
                            onClick={handleScrollToVideo}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#9E1B32] via-[#B8223D] to-[#8C152B] px-5 py-2.5 text-xs font-bold text-[#FFF8EB] shadow-[0_10px_28px_rgba(158,27,50,0.45)] transition-transform hover:scale-[1.02] whitespace-nowrap cursor-pointer sm:text-sm"
                          >
                            Scroll Down for Special Birthday Video
                            <ChevronDown className="h-4 w-4 animate-bounce text-[#FFE599]" aria-hidden="true" />
                          </button>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onComplete();
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#7C4E0E]/40 bg-[#EAD2A2]/75 px-4 py-2 text-xs font-semibold text-[#3D220A] transition-colors hover:bg-[#DEC082] whitespace-nowrap cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          Explore Full Treasury
                        </button>

                        <button
                          type="button"
                          onClick={handleRestartRitual}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#7C4E0E]/40 bg-[#EAD2A2]/75 px-4 py-2 text-xs font-semibold text-[#3D220A] transition-colors hover:bg-[#DEC082] whitespace-nowrap cursor-pointer"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Replay 9-Key Ritual
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onResetGame();
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#8E1830]/45 bg-[#8E1830]/12 px-4 py-2 text-xs font-semibold text-[#7A1228] transition-colors hover:bg-[#8E1830]/20 whitespace-nowrap cursor-pointer"
                        >
                          <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                          Reset · New Name
                        </button>
                      </div>
                    </motion.div>
                  }
                />

                {/* SPECIAL BIRTHDAY VIDEO DIRECTLY BELOW THE FARMAAN — AUTO-PLAYS AS YOU SCROLL TO IT */}
                {config.finaleVideoUrl?.trim() && (
                  <div ref={videoSectionRef} className="w-full scroll-mt-6 space-y-5">
                    <div className="flex items-center justify-center gap-2 text-center text-[11px] font-semibold tracking-[0.2em] text-[#EAB954]">
                      <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
                      <span>SPECIAL BIRTHDAY VIDEO · AUTO-PLAYS ON SCROLL</span>
                      <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
                    </div>

                    <RoyalDriveVideoPlayer
                      videoUrl={config.finaleVideoUrl}
                      recipientName={displayName}
                      senderName={config.senderName}
                      playOnVisible
                      fitScreen
                      triggerPlayNonce={videoTriggerNonce}
                      onEnded={() => {
                        onConfettiBurst();
                        onRosePetals();
                      }}
                    />

                    {/* Convenient Bottom Actions Right After Watching Video */}
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onComplete();
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#EAB954] px-5 py-2.5 text-xs font-bold text-[#161009] shadow-lg transition-colors hover:bg-[#F3C96C] whitespace-nowrap cursor-pointer sm:text-sm"
                      >
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        Explore Full Birthday Treasury
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onResetGame();
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#F28497]/45 bg-[#2A1322] px-5 py-2.5 text-xs font-semibold text-[#FFF4F6] transition-colors hover:bg-[#3C1A30] whitespace-nowrap cursor-pointer sm:text-sm"
                      >
                        <UserPlus className="h-4 w-4 text-[#F28497]" aria-hidden="true" />
                        Reset Game · New Name
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
