import { useEffect, useMemo, useState } from 'react';
import { Check, Compass, Crown, Flame, Gem, Gift, KeyRound, Star, Ticket } from 'lucide-react';
import { ClueMeta, HuntConfig, VideoReelConfig, VoucherItem } from '../../types/hunt';
import { HiddenVideoPlayer } from '../HiddenVideoPlayer';
import { soundEngine } from '../../utils/sound';

interface MemoryMatchClueProps {
  clue: ClueMeta;
  config: HuntConfig;
  reel: VideoReelConfig;
  voucher: VoucherItem | undefined;
  isVoucherClaimed: boolean;
  onClaimVoucher: (voucherId: string) => void;
  recipientName: string;
  isSolved: boolean;
  onSolve: () => void;
  onNextClue: () => void;
}

interface RelicCard {
  uid: number;
  pairId: string;
  label: string;
}

const RELIC_TYPES = [
  { pairId: 'compass', label: 'Compass', Icon: Compass },
  { pairId: 'crown', label: 'Crown', Icon: Crown },
  { pairId: 'key', label: 'Golden Key', Icon: KeyRound },
  { pairId: 'ruby', label: 'Royal Ruby', Icon: Gem },
  { pairId: 'lantern', label: 'Lantern', Icon: Flame },
  { pairId: 'star', label: 'Starlight', Icon: Star },
] as const;

function buildDeck(): RelicCard[] {
  const doubled: RelicCard[] = [];
  RELIC_TYPES.forEach((item, idx) => {
    doubled.push({ uid: idx * 2, pairId: item.pairId, label: item.label });
    doubled.push({ uid: idx * 2 + 1, pairId: item.pairId, label: item.label });
  });
  // Deterministic Fisher-Yates shuffle on mount
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export function MemoryMatchClue({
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
}: MemoryMatchClueProps) {
  const deck = useMemo(() => buildDeck(), []);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    if (!isSolved && matchedPairs.length === RELIC_TYPES.length) {
      soundEngine.playClueSolved();
      onSolve();
    }
  }, [matchedPairs.length, isSolved, onSolve]);

  const handleCardClick = (uid: number, pairId: string) => {
    if (isChecking || isSolved) return;
    if (flipped.includes(uid) || matchedPairs.includes(pairId)) return;

    soundEngine.playClick();
    const nextFlipped = [...flipped, uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstUid, secondUid] = nextFlipped;
      const firstCard = deck.find((c) => c.uid === firstUid);
      const secondCard = deck.find((c) => c.uid === secondUid);
      if (firstCard && secondCard && firstCard.pairId === secondCard.pairId) {
        soundEngine.playSparkle();
        setMatchedPairs((prev) => [...prev, firstCard.pairId]);
        setFlipped([]);
      } else {
        setIsChecking(true);
        window.setTimeout(() => {
          setFlipped([]);
          setIsChecking(false);
        }, 620);
      }
    }
  };

  if (isSolved) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[#E0AD48]">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Constellation Aligned · Hidden Video Reel II & Voucher Unlocked</span>
          </div>
          <span className="text-xs text-[#9AA6BC]">Level 05 of 12</span>
        </div>

        <HiddenVideoPlayer
          reel={reel}
          recipientName={recipientName}
          senderName={config.senderName}
        />

        {voucher && (
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E0AD48]/35 bg-[#FBF7EF] p-6 text-[#1E1915] sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#9B2F43]">
                <Ticket className="h-4 w-4" aria-hidden="true" />
                <span>Bonus Treasure Voucher · Code {voucher.code}</span>
              </div>
              <h4 className="mt-1.5 font-display text-xl font-semibold text-[#1E1915]">
                {voucher.title}
              </h4>
              <p className="mt-1 text-sm text-[#4A4038]">{voucher.description}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playSparkle();
                onClaimVoucher(voucher.id);
              }}
              disabled={isVoucherClaimed}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isVoucherClaimed
                  ? 'bg-[#1E1915]/10 text-[#4A4038] cursor-default'
                  : 'bg-[#1E1915] text-[#FBF7EF] hover:bg-[#332B25]'
              }`}
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              {isVoucherClaimed ? 'Voucher Claimed' : 'Claim Voucher'}
            </button>
          </div>
        )}

        <p className="text-sm leading-relaxed text-[#C7D0DF]">{clue.wishBody}</p>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNextClue();
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#E0AD48] px-5 py-2.5 text-sm font-semibold text-[#0B1220] transition-colors hover:bg-[#EBBC5E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Continue to Level 06 · Midnight Study
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#C7D0DF]">
        <span>Match all six starlight relic pairs to unlock Hidden Video Reel II.</span>
        <span className="font-mono-tabular text-xs text-[#E0AD48]">
          {matchedPairs.length} / {RELIC_TYPES.length} pairs · {moves} moves
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {deck.map((card) => {
          const isFaceUp = flipped.includes(card.uid) || matchedPairs.includes(card.pairId);
          const isMatched = matchedPairs.includes(card.pairId);
          const relicDef = RELIC_TYPES.find((r) => r.pairId === card.pairId)!;
          const IconComponent = relicDef.Icon;

          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardClick(card.uid, card.pairId)}
              aria-label={isFaceUp ? `${card.label} relic` : 'Hidden starlight tile'}
              className={`flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-xl border p-3 transition-transform duration-200 cursor-pointer ${
                isMatched
                  ? 'border-[#E0AD48] bg-[#E0AD48]/15 text-[#FBF7EF]'
                  : isFaceUp
                  ? 'border-[#E0AD48]/70 bg-[#1B2B47] text-[#FBF7EF]'
                  : 'border-white/12 bg-[#0F192B] text-[#7D8AA3] hover:border-white/30 hover:scale-[1.02]'
              }`}
            >
              {isFaceUp ? (
                <>
                  <IconComponent className="h-6 w-6 text-[#E0AD48]" aria-hidden="true" />
                  <span className="text-xs font-medium text-[#FBF7EF]">{card.label}</span>
                </>
              ) : (
                <Star className="h-5 w-5 opacity-45" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
