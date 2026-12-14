import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Camera,
  Check,
  Coins,
  Copy,
  Crown,
  Feather,
  Film,
  Flame,
  Flower2,
  Gift,
  Heart,
  Lock,
  Mail,
  Music,
  RotateCcw,
  RotateCw,
  ScrollText,
  Sparkles,
  Square,
  Ticket,
  UserPlus,
} from 'lucide-react';
import { HuntConfig, HuntProgress } from '../types/hunt';
import { CLUE_CATALOG, HUNT_IMAGES, interpolateName } from '../data/defaultHunt';
import { HiddenVideoPlayer } from './HiddenVideoPlayer';
import { BirthdayWheel } from './extras/BirthdayWheel';
import { OpenWhenEnvelopes } from './extras/OpenWhenEnvelopes';
import { FriendshipQuiz } from './extras/FriendshipQuiz';
import { MemoryPolaroids } from './extras/MemoryPolaroids';
import { VoiceNotePlayer } from './extras/VoiceNotePlayer';
import { FireworksSkyModal } from './extras/FireworksSkyModal';
import { ShayariMehfil } from './extras/ShayariMehfil';
import { RoyalBlessingCards } from './extras/RoyalBlessingCards';
import { FarmaanLine, Royal3DFarmaanScroll } from './Royal3DFarmaanScroll';
import { RoyalDriveVideoPlayer } from './RoyalDriveVideoPlayer';
import { soundEngine } from '../utils/sound';

interface GrandFinaleViewProps {
  config: HuntConfig;
  progress: HuntProgress;
  initialTab?: FinaleTab;
  canEdit?: boolean;
  onClaimVoucher: (voucherId: string) => void;
  onAddWish: (wishText: string) => void;
  onOpenEnvelope: (envelopeId: string) => void;
  onWinWheelTreat: (treat: string) => void;
  onCompleteQuiz: (title: string) => void;
  onFlipBlessing: (cardId: string) => void;
  onSaveVoiceNote: (url: string) => void;
  onRosePetals: () => void;
  onConfettiBurst: () => void;
  onBackToMap: () => void;
  onReplayCeremony: () => void;
  onReplayHunt: () => void;
}

export type FinaleTab =
  | 'videos'
  | 'shayari'
  | 'wishes'
  | 'blessings'
  | 'envelopes'
  | 'wheel'
  | 'polaroids'
  | 'quiz'
  | 'vouchers'
  | 'jar';

export function GrandFinaleView({
  config,
  progress,
  initialTab = 'videos',
  canEdit = false,
  onClaimVoucher,
  onAddWish,
  onOpenEnvelope,
  onWinWheelTreat,
  onCompleteQuiz,
  onFlipBlessing,
  onSaveVoiceNote,
  onRosePetals,
  onConfettiBurst,
  onBackToMap,
  onReplayCeremony,
  onReplayHunt,
}: GrandFinaleViewProps) {
  const [activeTab, setActiveTab] = useState<FinaleTab>(initialTab);
  const [wishDraft, setWishDraft] = useState('');
  const [playingMelody, setPlayingMelody] = useState(() => soundEngine.isBirthdayPlaying());
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [showFireworks, setShowFireworks] = useState(false);

  const farmaanLines = useMemo<FarmaanLine[]>(() => {
    const safeName = progress.recipientName.trim() || 'Best Friend';
    const paragraphs = interpolateName(config.personalLetter, safeName)
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const shayari = interpolateName(config.customShayari || '', safeName).trim();

    const list: FarmaanLine[] = [
      { text: `Happy Birthday, ${safeName}!`, kind: 'headline' },
    ];
    if (shayari) {
      list.push({ text: shayari, kind: 'shayari' });
    }
    paragraphs.forEach((p) => list.push({ text: p, kind: 'body' }));
    return list;
  }, [config.personalLetter, config.customShayari, progress.recipientName]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setPlayingMelody(soundEngine.isBirthdayPlaying());
  }, [progress.soundEnabled]);

  useEffect(() => {
    return () => {
      soundEngine.stopBirthdayMelody();
    };
  }, []);

  const allUnlocked = progress.completedClues.length >= CLUE_CATALOG.length;

  const toggleMelody = () => {
    if (playingMelody) {
      soundEngine.stopBirthdayMelody();
      setPlayingMelody(false);
    } else {
      setPlayingMelody(true);
      soundEngine.playBirthdayMelody(() => setPlayingMelody(false), true);
    }
  };

  const handleSealWish = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = wishDraft.trim();
    if (!trimmed) return;
    soundEngine.playSparkle();
    onAddWish(trimmed);
    setWishDraft('');
  };

  const handleCopyVouchers = async () => {
    const claimedList = config.vouchers
      .filter((v) => progress.claimedVouchers.includes(v.id))
      .map((v) => `- ${v.title} (${v.code})`)
      .join('\n');
    const text = claimedList
      ? `${progress.recipientName}'s Claimed Birthday Khazana Vouchers:\n${claimedList}`
      : `${progress.recipientName}'s Birthday Khazana Vouchers ready to redeem with ${config.senderName}!`;
    try {
      await navigator.clipboard.writeText(text);
      soundEngine.playClick();
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2400);
    } catch {
      // Clipboard blocked in sandbox
    }
  };

  // Keep the entire Birthday Khazana strictly locked until all 9 keys are collected so zero spoilers leak early
  if (!allUnlocked) {
    const remaining = CLUE_CATALOG.length - progress.completedClues.length;
    return (
      <section className="relative z-20 mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-white/10 bg-[#131E33] p-8 text-center sm:p-12">
          <Lock className="mx-auto h-10 w-10 text-[#E0AD48]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-3xl font-semibold text-[#FBF7EF]">
            The Grand Khazana is Still Sealed
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#C7D0DF]">
            You have collected {progress.completedClues.length} of {CLUE_CATALOG.length} golden
            keys. Uncover {remaining} more {remaining === 1 ? 'level' : 'levels'} on your treasure
            map to open the final chest.
          </p>
          <div className="mt-7">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBackToMap();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#E0AD48] px-6 py-2.5 text-sm font-semibold text-[#0B1220] transition-colors hover:bg-[#EBBC5E] whitespace-nowrap cursor-pointer"
            >
              Return to Treasure Map
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="relative z-20 mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:py-10">
      {/* Grand Khazana Proclamation Hero */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="relative min-h-[300px] overflow-hidden rounded-2xl border border-[#EAB954]/35 bg-[#140F1E] lg:col-span-6">
          {!heroImgFailed ? (
            <img
              src={HUNT_IMAGES.grandVault}
              alt="Open antique gold-inlaid treasure chest filled with ribboned parchment scrolls and skeleton keys on midnight velvet"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-[300px] items-center justify-center bg-[#140F1E] p-8">
              <Sparkles className="h-12 w-12 text-[#EAB954]" aria-hidden="true" />
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#09070F]/95 via-[#09070F]/55 to-transparent p-6 pt-14">
            <p className="text-xs text-[#EAB954]">
              {allUnlocked ? 'All Nine Golden Keys United' : 'Hidden Video Archive'}
            </p>
            <p className="mt-1 text-sm text-[#F7F1E5]">
              Keepsake Treasury for {progress.recipientName || 'Best Friend'}
            </p>
          </div>
        </div>

        <div className="royal-surface flex flex-col justify-between rounded-2xl p-6 sm:p-9 lg:col-span-6">
          <div>
            <p className="text-sm text-[#E0AD48]">
              {allUnlocked ? 'Grand Birthday Khazana Unlocked' : 'Unlocked Treasures So Far'}
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-[#FBF7EF]">
              Happy Birthday, {progress.recipientName || 'Best Friend'}.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#C7D0DF]">
              {allUnlocked
                ? `You conquered all twelve levels across every act—trap bridges, sunbeam mirrors, the cursed labyrinth, and aligned all nine uniquely named keys. Everything inside—your Royal Farmaan, special birthday video, gift vouchers, and shayari—belongs to you forever.`
                : `Watch the hidden video reels you have unlocked so far, or head back to the map to uncover the remaining keys.`}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#EAB954]">
            <span className="inline-flex items-center gap-1.5">
              <Crown className="h-4 w-4" aria-hidden="true" />
              {allUnlocked ? 'Royal Title: Maharani of the Khazana' : 'Royal Seeker'}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono-tabular">
              <Coins className="h-4 w-4" aria-hidden="true" />
              {progress.goldCoins} Shahi Mohurs
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={toggleMelody}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#E0AD48] px-4 py-2.5 text-xs font-semibold text-[#0B1220] transition-colors hover:bg-[#EBBC5E] whitespace-nowrap shrink-0 cursor-pointer sm:text-sm"
            >
              {playingMelody ? (
                <>
                  <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                  Stop Birthday Music
                </>
              ) : (
                <>
                  <Music className="h-4 w-4" aria-hidden="true" />
                  Play Birthday Music
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowFireworks(true);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#D64B65]/55 bg-[#D64B65]/15 px-4 py-2.5 text-xs font-medium text-[#FBF7EF] transition-colors hover:bg-[#D64B65]/25 whitespace-nowrap shrink-0 cursor-pointer sm:text-sm"
            >
              <Flame className="h-4 w-4 text-[#F28497]" aria-hidden="true" />
              Sky Fireworks
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playSparkle();
                onRosePetals();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#EAB954]/45 bg-[#22162A] px-4 py-2.5 text-xs font-medium text-[#FFE6A3] transition-colors hover:bg-[#2F1E3A] whitespace-nowrap shrink-0 cursor-pointer sm:text-sm"
            >
              <Flower2 className="h-4 w-4 text-[#F26B88]" aria-hidden="true" />
              Gulab Varsha
            </button>

            {allUnlocked && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onReplayCeremony();
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E0AD48]/45 px-4 py-2.5 text-xs font-medium text-[#E0AD48] transition-colors hover:bg-[#E0AD48]/10 whitespace-nowrap shrink-0 cursor-pointer sm:text-sm"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Replay 9-Key Box
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBackToMap();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-medium text-[#FBF7EF] transition-colors hover:border-[#E0AD48] whitespace-nowrap shrink-0 cursor-pointer sm:text-sm"
            >
              View Map
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onReplayHunt();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#F28497]/45 bg-[#2A1322] px-4 py-2.5 text-xs font-semibold text-[#FFF4F6] transition-colors hover:bg-[#3C1A30] whitespace-nowrap shrink-0 cursor-pointer sm:text-sm"
            >
              <UserPlus className="h-4 w-4 text-[#F28497]" aria-hidden="true" />
              Reset Game · New Name
            </button>
          </div>
        </div>
      </section>

      {/* Segmented Treasury Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div
          role="tablist"
          aria-label="Khazana Treasury Sections"
          className="flex flex-wrap items-center gap-1 rounded-xl border border-[#EAB954]/20 bg-[#140F1E] p-1"
        >
          {[
            { id: 'wishes' as const, label: '3D Royal Farmaan', Icon: ScrollText },
            { id: 'blessings' as const, label: '3D Blessings', Icon: Crown },
            { id: 'videos' as const, label: 'Videos & Voice', Icon: Film },
            { id: 'shayari' as const, label: 'Shayari Mehfil', Icon: Feather },
            { id: 'envelopes' as const, label: 'Open-When Notes', Icon: Mail },
            { id: 'wheel' as const, label: 'Fortune Wheel', Icon: RotateCw },
            { id: 'polaroids' as const, label: 'Polaroid Wall', Icon: Camera },
            { id: 'quiz' as const, label: 'Quiz & Certificate', Icon: Award },
            { id: 'vouchers' as const, label: 'Gift Vouchers', Icon: Ticket },
            { id: 'jar' as const, label: 'Wish Jar', Icon: Heart },
          ].map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab(id);
                }}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#E0AD48] text-[#0B1220]'
                    : 'text-[#C7D0DF] hover:text-[#FBF7EF]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-[#9AA6BC]">
          From {config.senderName} · {progress.completedClues.length} / {CLUE_CATALOG.length} Keys
          Unlocked
        </span>
      </div>

      {/* Tab Panel: Hidden Videos & Voice Note Cassette */}
      {activeTab === 'videos' && (
        <section className="space-y-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {config.videos.map((reel) => {
              const isReelUnlocked = progress.completedClues.includes(reel.clueId);
              return (
                <div
                  key={reel.id}
                  className="rounded-2xl border border-white/10 bg-[#131E33] p-5"
                >
                  <div className="mb-4 flex items-baseline justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#E0AD48]">Clue 0{reel.clueId} Secret Reel</p>
                      <h2 className="mt-1 font-display text-xl font-semibold text-[#FBF7EF]">
                        {reel.title}
                      </h2>
                    </div>
                    <span className="text-xs text-[#9AA6BC]">
                      {isReelUnlocked ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>

                  {isReelUnlocked ? (
                    <HiddenVideoPlayer
                      reel={reel}
                      recipientName={progress.recipientName}
                      senderName={config.senderName}
                    />
                  ) : (
                    <div className="flex aspect-video flex-col items-center justify-center rounded-xl border border-white/8 bg-[#0B1220] p-6 text-center">
                      <Lock className="mb-3 h-7 w-7 text-[#7F8CA3]" aria-hidden="true" />
                      <p className="text-sm font-medium text-[#FBF7EF]">
                        Solve Clue 0{reel.clueId} to unlock this video
                      </p>
                      <button
                        type="button"
                        onClick={onBackToMap}
                        className="mt-4 text-xs font-medium text-[#E0AD48] hover:underline cursor-pointer"
                      >
                        Go to Treasure Map
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <VoiceNotePlayer
            recipientName={progress.recipientName}
            senderName={config.senderName}
            customVoiceNoteUrl={config.customVoiceNoteUrl}
            canEdit={canEdit}
            onSaveVoiceNote={onSaveVoiceNote}
          />
        </section>
      )}

      {/* Tab Panel: Hindi & Urdu Mehfil-e-Shayari */}
      {activeTab === 'shayari' && (
        <ShayariMehfil
          recipientName={progress.recipientName}
          senderName={config.senderName}
          customShayari={config.customShayari}
        />
      )}

      {/* Tab Panel: Open-When Secret Envelopes */}
      {activeTab === 'envelopes' && (
        <OpenWhenEnvelopes
          recipientName={progress.recipientName}
          senderName={config.senderName}
          openedIds={progress.openedEnvelopes}
          onOpenEnvelope={onOpenEnvelope}
        />
      )}

      {/* Tab Panel: Birthday Fortune Wheel */}
      {activeTab === 'wheel' && (
        <BirthdayWheel
          recipientName={progress.recipientName}
          senderName={config.senderName}
          wonTreats={progress.wheelWins}
          onWinTreat={onWinWheelTreat}
        />
      )}

      {/* Tab Panel: Keepsake Polaroid Wall */}
      {activeTab === 'polaroids' && (
        <MemoryPolaroids
          recipientName={progress.recipientName}
          senderName={config.senderName}
          canEdit={canEdit}
        />
      )}

      {/* Tab Panel: Best-Friend Quiz & Downloadable Certificate */}
      {activeTab === 'quiz' && (
        <FriendshipQuiz
          recipientName={progress.recipientName}
          senderName={config.senderName}
          savedTitle={progress.quizTitle}
          onCompleteQuiz={onCompleteQuiz}
        />
      )}

      {/* Tab Panel: 3D Royal Blessing Flip Cards */}
      {activeTab === 'blessings' && (
        <RoyalBlessingCards
          recipientName={progress.recipientName}
          flippedIds={progress.flippedBlessings}
          onFlipCard={onFlipBlessing}
        />
      )}

      {/* Tab Panel: 3D Raja-Maharaja Royal Farmaan Letter + Special Video */}
      {activeTab === 'wishes' && (
        <section className="space-y-10">
          <div className="space-y-8 py-2">
            <Royal3DFarmaanScroll
              recipientName={progress.recipientName}
              senderName={config.senderName}
              lines={farmaanLines}
              onStampCelebration={() => {
                onConfettiBurst();
                onRosePetals();
              }}
            />

            {config.finaleVideoUrl?.trim() && (
              <RoyalDriveVideoPlayer
                videoUrl={config.finaleVideoUrl}
                recipientName={progress.recipientName}
                senderName={config.senderName}
                playOnVisible
                fitScreen
              />
            )}
          </div>

          {/* All Nine Point-by-Point Wishes */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {CLUE_CATALOG.map((item) => (
              <div
                key={item.id}
                className="royal-surface rounded-xl p-6"
              >
                <p className="font-mono-tabular text-xs text-[#E0AD48]">
                  Wish {item.chapter} · {item.title}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#FBF7EF]">
                  {item.wishHeadline}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#C7D0DF]">
                  {item.wishBody}
                </p>
                <p className="mt-4 border-t border-white/8 pt-3 whitespace-pre-line font-display text-sm italic leading-relaxed text-[#E9CA82]">
                  {item.shayariHinglish}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tab Panel: Gift Vouchers */}
      {activeTab === 'vouchers' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[#C7D0DF]">
              Claim any birthday voucher below and send the summary to {config.senderName} whenever you want to redeem it.
            </p>
            <button
              type="button"
              onClick={handleCopyVouchers}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#131E33] px-4 py-2 text-xs font-medium text-[#FBF7EF] transition-colors hover:border-[#E0AD48] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedSummary ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#E0AD48]" aria-hidden="true" />
                  Voucher List Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#E0AD48]" aria-hidden="true" />
                  Copy Claimed Summary
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {config.vouchers.map((voucher) => {
              const claimed = progress.claimedVouchers.includes(voucher.id);
              return (
                <div
                  key={voucher.id}
                  className="flex flex-col justify-between rounded-xl bg-[#FBF7EF] p-6 text-[#1E1915]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#8C5E1A]">
                      <span className="font-mono-tabular font-semibold">{voucher.code}</span>
                      <span>{claimed ? 'Claimed' : 'Ready to redeem'}</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-[#1E1915]">
                      {voucher.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#463C34]">
                      {voucher.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#1E1915]/10 pt-4">
                    <span className="text-xs text-[#6B5D51]">
                      Valid anytime · No expiration
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playSparkle();
                        onClaimVoucher(voucher.id);
                      }}
                      disabled={claimed}
                      className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        claimed
                          ? 'bg-[#1E1915]/10 text-[#4A4038] cursor-default'
                          : 'bg-[#1E1915] text-[#FBF7EF] hover:bg-[#332B25]'
                      }`}
                    >
                      {claimed ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Claimed
                        </>
                      ) : (
                        <>
                          <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                          Claim Voucher
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Tab Panel: Birthday Wish Jar */}
      {activeTab === 'jar' && (
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-white/10 bg-[#131E33] p-6 sm:p-8 lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold text-[#FBF7EF]">
              Seal a Birthday Wish
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#C7D0DF]">
              Write down a dream, goal, or secret wish for your upcoming year. It will stay
              sealed right here in your browser’s keepsake jar.
            </p>

            <form onSubmit={handleSealWish} className="mt-6 space-y-4">
              <label htmlFor="wish-jar-input" className="block text-xs font-medium text-[#E0AD48]">
                Your Wish for This Year
              </label>
              <textarea
                id="wish-jar-input"
                rows={4}
                value={wishDraft}
                onChange={(e) => setWishDraft(e.target.value)}
                placeholder="Write something you hope comes true before your next birthday..."
                className="w-full rounded-lg border border-white/15 bg-[#0B1220] p-3.5 text-sm text-[#FBF7EF] placeholder-[#7B889E] focus:border-[#E0AD48] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#E0AD48] px-5 py-2.5 text-sm font-semibold text-[#0B1220] transition-colors hover:bg-[#EBBC5E] whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Seal into Wish Jar
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#131E33] p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-baseline justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-xl font-semibold text-[#FBF7EF]">
                {progress.recipientName}’s Sealed Wishes
              </h3>
              <span className="font-mono-tabular text-xs text-[#E0AD48]">
                {progress.sealedWishes.length} saved
              </span>
            </div>

            {progress.sealedWishes.length === 0 ? (
              <div className="py-12 text-center text-sm text-[#9AA6BC]">
                Your wish jar is waiting for its first folded note.
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-white/8">
                {progress.sealedWishes.map((wish) => (
                  <li key={wish.id} className="py-4">
                    <p className="font-display text-lg text-[#FBF7EF]">“{wish.text}”</p>
                    <p className="mt-1.5 text-xs text-[#9AA6BC]">
                      Sealed on {new Date(wish.createdAt).toLocaleDateString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
      {/* Dedicated End-of-Journey Manual Reset Banner for Starting Fresh with a New Name */}
      <section className="royal-surface flex flex-col items-center justify-between gap-4 rounded-2xl p-6 text-center sm:flex-row sm:text-left">
        <div>
          <p className="font-mono-tabular text-xs font-semibold text-[#EAB954]">
            FINISHED THE KKBG ADVENTURE?
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold text-[#FFF8EB]">
            Want to Play Again or Let Someone New Enter Their Name?
          </h3>
          <p className="mt-1 text-xs text-[#C6BAD6]">
            Tap below to cleanly reset all 12 levels, 9 unique keys, and scores back to the royal entrance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onReplayHunt();
          }}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#EAB954] px-6 py-2.5 text-sm font-semibold text-[#161009] shadow-[0_0_24px_rgba(234,185,84,0.35)] transition-colors hover:bg-[#F3C96C] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset Game &amp; Enter New Name
        </button>
      </section>

      {showFireworks && (
        <FireworksSkyModal
          recipientName={progress.recipientName}
          onClose={() => setShowFireworks(false)}
        />
      )}
    </div>
  );
}
