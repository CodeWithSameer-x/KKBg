import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ClueId, HuntConfig, HuntProgress } from './types/hunt';
import {
  CLUE_CATALOG,
  INITIAL_PROGRESS,
  createDefaultConfig,
  decodeConfigFromHash,
} from './data/defaultHunt';
import { soundEngine } from './utils/sound';
import { AmbientAtmosphere } from './components/AmbientAtmosphere';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { GatewayView } from './components/GatewayView';
import { TreasureMapView } from './components/TreasureMapView';
import { FinaleTab, GrandFinaleView } from './components/GrandFinaleView';
import { VaultOpeningCeremony } from './components/VaultOpeningCeremony';
import { CustomizeModal } from './components/CustomizeModal';
import { OwnerPasscodeModal } from './components/OwnerPasscodeModal';
import { KeyShardRevealOverlay } from './components/KeyShardRevealOverlay';
import { CinematicMovieIntro } from './components/CinematicMovieIntro';
import { ChapterCutsceneOverlay } from './components/ChapterCutsceneOverlay';
import { Cinematic3DWorld } from './components/Cinematic3DWorld';
import { RosePetalShower } from './components/RosePetalShower';

const STORAGE_CONFIG_KEY = 'khazana_hunt_config_v3';

function loadInitialConfig(): HuntConfig {
  const base = createDefaultConfig();
  if (typeof window === 'undefined') return base;

  // Priority 1: Shared link hash (#khazana=...)
  if (window.location.hash) {
    const fromHash = decodeConfigFromHash(window.location.hash, base);
    if (fromHash) return fromHash;
  }

  // Priority 2: Saved localStorage customization
  try {
    const saved = window.localStorage.getItem(STORAGE_CONFIG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<HuntConfig>;
      return {
        ...base,
        ...parsed,
        ownerPin:
          typeof parsed.ownerPin === 'string' && parsed.ownerPin.trim()
            ? parsed.ownerPin.trim()
            : base.ownerPin,
        customShayari:
          typeof parsed.customShayari === 'string'
            ? parsed.customShayari
            : base.customShayari,
        finaleVideoUrl:
          typeof parsed.finaleVideoUrl === 'string' &&
          parsed.finaleVideoUrl.trim() &&
          !parsed.finaleVideoUrl.includes('1_ztTBRGDjRA0_03NMJZNNvuwsYQb2qLr')
            ? parsed.finaleVideoUrl.trim()
            : base.finaleVideoUrl,
        videos:
          Array.isArray(parsed.videos) && parsed.videos.length === base.videos.length
            ? parsed.videos
            : base.videos.map((b, idx) => ({
                ...b,
                customUrl:
                  Array.isArray(parsed.videos) && parsed.videos[idx]?.customUrl
                    ? parsed.videos[idx].customUrl
                    : b.customUrl,
              })),
        vouchers: Array.isArray(parsed.vouchers) && parsed.vouchers.length > 0 ? parsed.vouchers : base.vouchers,
      };
    }
  } catch {
    // Ignore storage read failure
  }
  return base;
}

// Every newly opened visit starts fresh from the Gateway with clean progress
function createFreshProgress(): HuntProgress {
  return {
    ...INITIAL_PROGRESS,
    completedClues: [],
    claimedVouchers: [],
    sealedWishes: [],
    openedEnvelopes: [],
    wheelWins: [],
    flippedBlessings: [],
  };
}

export default function App() {
  const [config, setConfig] = useState<HuntConfig>(loadInitialConfig);
  const [progress, setProgress] = useState<HuntProgress>(createFreshProgress);
  const [activeClueId, setActiveClueId] = useState<ClueId>(1);
  const [finaleTab, setFinaleTab] = useState<FinaleTab>('wishes');
  const [showVaultCeremony, setShowVaultCeremony] = useState(false);
  const [showMovieIntro, setShowMovieIntro] = useState(false);
  const [chapterCutsceneClueId, setChapterCutsceneClueId] = useState<ClueId | null>(null);
  const [showCustomize, setShowCustomize] = useState(false);
  const [showOwnerLock, setShowOwnerLock] = useState(false);
  const [ownerUnlocked, setOwnerUnlocked] = useState(false);
  const [celebratingClueId, setCelebratingClueId] = useState<ClueId | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [petalShowerKey, setPetalShowerKey] = useState(0);
  const [megaGulabActive, setMegaGulabActive] = useState(false);
  const [toastBanner, setToastBanner] = useState<string | null>(null);

  // Immersive full-screen navigation state: hidden while exploring, revealed on scroll-up / gesture
  const [navVisible, setNavVisible] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const lastScrollYRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const wordmarkTapRef = useRef<{ count: number; firstAt: number }>({ count: 0, firstAt: 0 });
  const wordmarkNavTimerRef = useRef<number | null>(null);
  const seenChaptersRef = useRef<Set<ClueId>>(new Set([1]));

  const showToast = useCallback((message: string, durationMs = 4500) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastBanner(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToastBanner(null);
      toastTimerRef.current = null;
    }, durationMs);
  }, []);

  const scheduleAutoHide = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setNavVisible(false);
    }, 4000);
  }, []);

  const isCinematicFullscreen =
    showVaultCeremony || showMovieIntro || chapterCutsceneClueId !== null || celebratingClueId !== null;

  const revealNav = useCallback(() => {
    if (isCinematicFullscreen) return;
    setNavVisible(true);
    scheduleAutoHide();
  }, [scheduleAutoHide, isCinematicFullscreen]);

  const hideNav = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setNavVisible(false);
  }, []);

  const openCreatorGate = useCallback(() => {
    hideNav();
    if (ownerUnlocked) {
      setShowCustomize(true);
    } else {
      setShowOwnerLock(true);
    }
  }, [hideNav, ownerUnlocked]);

  // Secret URL trigger: ?admin=1 opens the Creator Passcode Gate (stripped from URL immediately)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === '1') {
      params.delete('admin');
      const nextSearch = params.toString();
      const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', cleanUrl);
      setShowOwnerLock(true);
    }
  }, []);

  // Track browser Fullscreen state
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    soundEngine.playClick();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Fullscreen may be restricted in embedded preview frames; fail silently
    }
    hideNav();
  }, [hideNav]);

  // Listen to scroll, wheel, touch gestures, and top-edge hover to reveal/hide navigation menu
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      if (showCustomize || showOwnerLock || showVaultCeremony) return;
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;

      if (delta < -10) {
        revealNav();
      } else if (delta > 10) {
        hideNav();
      }
      lastScrollYRef.current = currentY;
    };

    const handleWheel = (e: WheelEvent) => {
      if (showCustomize || showOwnerLock || showVaultCeremony) return;
      if (e.deltaY < -14) {
        revealNav();
      } else if (e.deltaY > 14) {
        hideNav();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (
        showCustomize ||
        showOwnerLock ||
        showVaultCeremony ||
        touchStartYRef.current === null ||
        e.touches.length !== 1
      ) {
        return;
      }
      const deltaY = e.touches[0].clientY - touchStartYRef.current;
      if (deltaY > 28) {
        revealNav();
        touchStartYRef.current = e.touches[0].clientY;
      } else if (deltaY < -28) {
        hideNav();
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const handleTouchEnd = () => {
      touchStartYRef.current = null;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (showCustomize || showOwnerLock || showVaultCeremony) return;
      if (e.clientY <= 12) {
        revealNav();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        soundEngine.playSparkle();
        openCreatorGate();
        return;
      }
      if (e.key === 'Escape' && navVisible && !showCustomize && !showOwnerLock) {
        hideNav();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('keydown', handleKeyDown);
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [showCustomize, showOwnerLock, showVaultCeremony, navVisible, revealNav, hideNav, openCreatorGate]);

  // Sync audio preference (no continuous unwanted BG music during exploration; only level mystery cues & finale Birthday song)
  useEffect(() => {
    soundEngine.setEnabled(progress.soundEnabled);
    soundEngine.stopAmbientMusic();
  }, [progress.soundEnabled]);

  // Do NOT persist progress across reloads so every newly opened session starts fresh!

  // Persist config cleanly (excluding transient blob URLs)
  useEffect(() => {
    try {
      const serializable: HuntConfig = {
        ...config,
        customVoiceNoteUrl: config.customVoiceNoteUrl?.startsWith('blob:')
          ? ''
          : config.customVoiceNoteUrl,
        videos: config.videos.map((v) => ({
          ...v,
          customUrl: v.customUrl.startsWith('blob:') ? '' : v.customUrl,
        })),
      };
      window.localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  const triggerCelebration = useCallback(() => {
    setBurstKey((k) => k + 1);
  }, []);

  const triggerRosePetals = useCallback(() => {
    setPetalShowerKey((k) => k + 1);
  }, []);

  const handleStartHunt = (name: string) => {
    setProgress((prev) => ({
      ...prev,
      recipientName: name,
      phase: 'MAP',
      startedAt: prev.startedAt || new Date().toISOString(),
    }));
    setShowVaultCeremony(false);
    setShowMovieIntro(true);
    hideNav();
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        void document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {
      // Ignore if fullscreen is unavailable
    }
  };

  const handleSelectClue = (id: ClueId) => {
    setActiveClueId(id);
    if (!seenChaptersRef.current.has(id) && !progress.completedClues.includes(id)) {
      seenChaptersRef.current.add(id);
      setChapterCutsceneClueId(id);
    } else {
      soundEngine.playLevelMysteryCue(id);
    }
  };

  const handleSolveClue = (clueId: ClueId) => {
    const wasAlreadySolved = progress.completedClues.includes(clueId);
    setProgress((prev) => {
      if (prev.completedClues.includes(clueId)) return prev;
      return {
        ...prev,
        completedClues: [...prev.completedClues, clueId].sort((a, b) => a - b) as ClueId[],
        goldCoins: prev.goldCoins + 150,
      };
    });
    triggerCelebration();
    if (!wasAlreadySolved) {
      soundEngine.playCoinCollect();
      setCelebratingClueId(clueId);
    }
  };

  const handleClaimVoucher = (voucherId: string) => {
    setProgress((prev) => {
      if (prev.claimedVouchers.includes(voucherId)) return prev;
      return {
        ...prev,
        claimedVouchers: [...prev.claimedVouchers, voucherId],
        goldCoins: prev.goldCoins + 40,
      };
    });
    triggerCelebration();
  };

  const handleAddWish = (wishText: string) => {
    setProgress((prev) => ({
      ...prev,
      goldCoins: prev.goldCoins + 30,
      sealedWishes: [
        {
          id: `wish-${Date.now()}`,
          text: wishText,
          createdAt: new Date().toISOString(),
        },
        ...prev.sealedWishes,
      ],
    }));
  };

  const handleOpenEnvelope = (envelopeId: string) => {
    setProgress((prev) => {
      if (prev.openedEnvelopes.includes(envelopeId)) return prev;
      return {
        ...prev,
        goldCoins: prev.goldCoins + 30,
        openedEnvelopes: [...prev.openedEnvelopes, envelopeId],
      };
    });
  };

  const handleWinWheelTreat = (treat: string) => {
    setProgress((prev) => ({
      ...prev,
      goldCoins: prev.goldCoins + 40,
      wheelWins: [treat, ...prev.wheelWins],
    }));
    triggerCelebration();
  };

  const handleCompleteQuiz = (title: string) => {
    setProgress((prev) => ({
      ...prev,
      goldCoins: prev.goldCoins + 100,
      quizTitle: title,
    }));
    triggerCelebration();
  };

  const handleFlipBlessing = (cardId: string) => {
    setProgress((prev) => {
      if (prev.flippedBlessings.includes(cardId)) return prev;
      soundEngine.playCoinCollect();
      return {
        ...prev,
        goldCoins: prev.goldCoins + 50,
        flippedBlessings: [...prev.flippedBlessings, cardId],
      };
    });
  };

  const handleSaveVoiceNote = (url: string) => {
    setConfig((prev) => ({ ...prev, customVoiceNoteUrl: url }));
  };

  const handleToggleSound = () => {
    setProgress((prev) => {
      const nextEnabled = !prev.soundEnabled;
      soundEngine.setEnabled(nextEnabled);
      if (nextEnabled) {
        if (showVaultCeremony) {
          soundEngine.playBirthdayMelody(undefined, true);
        } else if (prev.phase === 'MAP') {
          soundEngine.playLevelMysteryCue(activeClueId);
        }
      }
      return { ...prev, soundEnabled: nextEnabled };
    });
  };

  const handleOpenGrandVault = () => {
    hideNav();
    setFinaleTab('wishes');
    setProgress((prev) => ({ ...prev, phase: 'FINALE' }));
    setShowVaultCeremony(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Manual full game reset so a new player can enter a fresh name and play from Level 01
  const handleReplayHunt = () => {
    soundEngine.stopBirthdayMelody();
    soundEngine.stopAmbientMusic();
    soundEngine.stopThrillerScore();
    setShowVaultCeremony(false);
    setMegaGulabActive(false);
    setShowMovieIntro(false);
    setChapterCutsceneClueId(null);
    setCelebratingClueId(null);
    seenChaptersRef.current = new Set([1]);
    setProgress((prev) => ({
      ...createFreshProgress(),
      soundEnabled: prev.soundEnabled,
    }));
    setActiveClueId(1);
    hideNav();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Game reset! Enter a new name to begin a fresh KKBG adventure.', 3800);
  };

  const handleNavTo = (target: 'GATEWAY' | 'MAP' | 'VIDEOS' | 'FINALE') => {
    soundEngine.playClick();
    hideNav();
    setShowVaultCeremony(false);
    if (target === 'GATEWAY') {
      soundEngine.stopBirthdayMelody();
      soundEngine.stopAmbientMusic();
      setProgress((prev) => ({ ...prev, phase: 'GATEWAY' }));
      return;
    }
    if (target === 'MAP') {
      soundEngine.stopBirthdayMelody();
      if (!progress.recipientName.trim()) {
        setProgress((prev) => ({ ...prev, phase: 'GATEWAY' }));
        return;
      }
      setProgress((prev) => ({ ...prev, phase: 'MAP' }));
      return;
    }
    if (target === 'VIDEOS') {
      setFinaleTab('videos');
      setProgress((prev) => ({
        ...prev,
        recipientName: prev.recipientName || 'Seeker',
        phase: 'FINALE',
      }));
      return;
    }
    if (target === 'FINALE') {
      setFinaleTab('wishes');
      setProgress((prev) => ({
        ...prev,
        recipientName: prev.recipientName || 'Seeker',
        phase: 'FINALE',
      }));
    }
  };

  // Secret 5-tap gesture on the Khazana wordmark to open Creator Controls
  const handleWordmarkClick = () => {
    const now = Date.now();
    const ref = wordmarkTapRef.current;

    if (wordmarkNavTimerRef.current !== null) {
      window.clearTimeout(wordmarkNavTimerRef.current);
      wordmarkNavTimerRef.current = null;
    }

    if (now - ref.firstAt > 2500) {
      ref.count = 1;
      ref.firstAt = now;
    } else {
      ref.count += 1;
    }

    if (ref.count >= 5) {
      ref.count = 0;
      ref.firstAt = 0;
      soundEngine.playSparkle();
      openCreatorGate();
      return;
    }

    // Keep nav open while rapid-tapping; if no second tap follows, navigate to Gateway
    if (ref.count === 1) {
      wordmarkNavTimerRef.current = window.setTimeout(() => {
        wordmarkNavTimerRef.current = null;
        if (wordmarkTapRef.current.count === 1) {
          wordmarkTapRef.current.count = 0;
          handleNavTo('GATEWAY');
        }
      }, 340);
    } else {
      scheduleAutoHide();
    }
  };

  const celebratingClue = celebratingClueId
    ? CLUE_CATALOG.find((c) => c.id === celebratingClueId) || null
    : null;

  const chapterCutsceneClue = chapterCutsceneClueId
    ? CLUE_CATALOG.find((c) => c.id === chapterCutsceneClueId) || null
    : null;

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-[#07050E] text-[#F7F1E5]">
      <Cinematic3DWorld
        phase={progress.phase}
        activeClueId={activeClueId}
        paused={showVaultCeremony || showMovieIntro}
      />
      <AmbientAtmosphere />
      <ConfettiCanvas burstKey={burstKey} />
      <RosePetalShower showerKey={petalShowerKey} continuous={megaGulabActive} />

      {/* Auto-Hiding Immersive 3-Zone Navigation Bar (hidden during exploration, glides in on scroll-up) */}
      <header
        aria-hidden={!navVisible || isCinematicFullscreen}
        onMouseEnter={() => {
          if (hideTimerRef.current !== null) {
            window.clearTimeout(hideTimerRef.current);
            hideTimerRef.current = null;
          }
        }}
        onMouseLeave={() => {
          if (navVisible) scheduleAutoHide();
        }}
        className={`fixed inset-x-0 top-0 z-40 border-b border-[#EAB954]/25 bg-[#0D0A15]/96 transition-[transform,opacity] duration-200 ease-out ${
          navVisible && !isCinematicFullscreen
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3 sm:gap-8 sm:px-6">
          {/* Zone 1: Single text element wordmark (5 rapid taps opens hidden Creator Gate) */}
          <button
            type="button"
            tabIndex={navVisible && !showVaultCeremony ? 0 : -1}
            onClick={handleWordmarkClick}
            className="font-display text-xl font-semibold tracking-tight text-[#FBF7EF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            KKBG
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="flex items-center gap-4 overflow-x-auto text-xs font-medium text-[#C7D0DF] sm:gap-7 sm:text-sm"
          >
            <button
              type="button"
              tabIndex={navVisible && !showVaultCeremony ? 0 : -1}
              onClick={() => handleNavTo('GATEWAY')}
              className={`transition-colors hover:text-[#FBF7EF] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                progress.phase === 'GATEWAY' ? 'text-[#E0AD48]' : ''
              }`}
            >
              Start
            </button>
            <button
              type="button"
              tabIndex={navVisible && !showVaultCeremony ? 0 : -1}
              onClick={() => handleNavTo('MAP')}
              className={`transition-colors hover:text-[#FBF7EF] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                progress.phase === 'MAP' ? 'text-[#E0AD48]' : ''
              }`}
            >
              Map
            </button>
            <button
              type="button"
              tabIndex={navVisible && !showVaultCeremony ? 0 : -1}
              onClick={() => handleNavTo('VIDEOS')}
              className={`transition-colors hover:text-[#FBF7EF] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                progress.phase === 'FINALE' && finaleTab === 'videos' ? 'text-[#E0AD48]' : ''
              }`}
            >
              Videos
            </button>
            <button
              type="button"
              tabIndex={navVisible && !showVaultCeremony ? 0 : -1}
              onClick={() => handleNavTo('FINALE')}
              className={`transition-colors hover:text-[#FBF7EF] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                progress.phase === 'FINALE' && finaleTab !== 'videos' ? 'text-[#E0AD48]' : ''
              }`}
            >
              Vault
            </button>
            <button
              type="button"
              tabIndex={navVisible && !showVaultCeremony ? 0 : -1}
              onClick={() => {
                soundEngine.playClick();
                handleReplayHunt();
              }}
              className="text-[#F28497] transition-colors hover:text-[#FFF8EB] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              New Game
            </button>
          </nav>

          {/* Zone 3: 1 primary action (Explorer Full-Screen toggle — Creator customization is hidden) */}
          <div className="shrink-0">
            <button
              type="button"
              tabIndex={navVisible && !showVaultCeremony ? 0 : -1}
              onClick={toggleFullscreen}
              className="min-h-[40px] rounded-lg border border-[#E0AD48]/45 bg-[#131E33] px-4 py-2 text-xs font-semibold text-[#FBF7EF] transition-colors hover:border-[#E0AD48] hover:text-[#E0AD48] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
            </button>
          </div>
        </div>
      </header>

      {/* Transient Animated Celebration Toast */}
      <AnimatePresence>
        {toastBanner && !showVaultCeremony && (
          <motion.div
            key={toastBanner}
            role="status"
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-0 z-30 border-b border-[#E0AD48]/35 bg-[#161026]/96 px-4 py-3 text-center text-xs font-medium text-[#FBF7EF] sm:text-sm"
          >
            {toastBanner}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Screen Main Stage */}
      <main className="relative z-20 flex-1">
        <AnimatePresence mode="wait">
          {showVaultCeremony ? (
            <motion.div
              key="ceremony"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <VaultOpeningCeremony
                config={config}
                recipientName={progress.recipientName}
                soundEnabled={progress.soundEnabled}
                onToggleSound={handleToggleSound}
                onConfettiBurst={triggerCelebration}
                onRosePetals={triggerRosePetals}
                onSetMegaGulab={setMegaGulabActive}
                onComplete={() => {
                  setMegaGulabActive(false);
                  setShowVaultCeremony(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onResetGame={handleReplayHunt}
              />
            </motion.div>
          ) : progress.phase === 'GATEWAY' ? (
            <motion.div
              key="gateway"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <GatewayView
                config={config}
                initialName={progress.recipientName}
                onStartHunt={handleStartHunt}
              />
            </motion.div>
          ) : progress.phase === 'MAP' ? (
            <motion.div
              key="map"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <TreasureMapView
                config={config}
                progress={progress}
                activeClueId={activeClueId}
                onSelectClue={handleSelectClue}
                onSolveClue={handleSolveClue}
                onClaimVoucher={handleClaimVoucher}
                onToggleSound={handleToggleSound}
                onOpenFinale={handleOpenGrandVault}
              />
            </motion.div>
          ) : (
            <motion.div
              key="finale"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <GrandFinaleView
                config={config}
                progress={progress}
                initialTab={finaleTab}
                canEdit={ownerUnlocked}
                onClaimVoucher={handleClaimVoucher}
                onAddWish={handleAddWish}
                onOpenEnvelope={handleOpenEnvelope}
                onWinWheelTreat={handleWinWheelTreat}
                onCompleteQuiz={handleCompleteQuiz}
                onFlipBlessing={handleFlipBlessing}
                onSaveVoiceNote={handleSaveVoiceNote}
                onRosePetals={triggerRosePetals}
                onConfettiBurst={triggerCelebration}
                onBackToMap={() => {
                  soundEngine.stopBirthdayMelody();
                  setProgress((prev) => ({
                    ...prev,
                    phase: prev.recipientName ? 'MAP' : 'GATEWAY',
                  }));
                  hideNav();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onReplayCeremony={() => {
                  hideNav();
                  setShowVaultCeremony(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onReplayHunt={handleReplayHunt}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Playable 15-Second Suspense-Thriller Opening Movie */}
      <AnimatePresence>
        {showMovieIntro && (
          <CinematicMovieIntro
            recipientName={progress.recipientName}
            senderName={config.senderName}
            soundEnabled={progress.soundEnabled}
            onToggleSound={handleToggleSound}
            onComplete={() => {
              setShowMovieIntro(false);
              triggerCelebration();
              soundEngine.playLevelMysteryCue(activeClueId);
              showToast(
                `Welcome inside the forbidden palace, ${progress.recipientName}. Conquer all 12 chambers and forge all 9 uniquely named keys!`,
                5200
              );
            }}
          />
        )}
      </AnimatePresence>

      {/* Widescreen Thriller Chapter Cutscene Bumper */}
      <AnimatePresence>
        {chapterCutsceneClue && !showMovieIntro && !showVaultCeremony && (
          <ChapterCutsceneOverlay
            clue={chapterCutsceneClue}
            onFinish={() => setChapterCutsceneClueId(null)}
          />
        )}
      </AnimatePresence>

      {/* Golden Key Shard & Shayari Celebration Overlay after solving each clue */}
      <AnimatePresence>
        {celebratingClue && !showVaultCeremony && !showMovieIntro && (
          <KeyShardRevealOverlay
            clue={celebratingClue}
            completedClues={progress.completedClues}
            recipientName={progress.recipientName}
            onContinue={() => setCelebratingClueId(null)}
          />
        )}
      </AnimatePresence>

      {showOwnerLock && (
        <OwnerPasscodeModal
          expectedPin={config.ownerPin}
          onUnlocked={() => {
            setOwnerUnlocked(true);
            setShowOwnerLock(false);
            setShowCustomize(true);
          }}
          onClose={() => setShowOwnerLock(false)}
        />
      )}

      {showCustomize && (
        <CustomizeModal
          config={config}
          onSave={(next) => setConfig(next)}
          onResetDefaults={() => {
            setConfig(createDefaultConfig());
            if (window.location.hash) {
              window.history.replaceState(null, '', window.location.pathname);
            }
          }}
          onResetProgress={handleReplayHunt}
          onClose={() => setShowCustomize(false)}
        />
      )}
    </div>
  );
}
