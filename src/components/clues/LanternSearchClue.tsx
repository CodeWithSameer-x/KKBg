import { useEffect, useRef, useState } from 'react';
import { Check, Compass, Flame, KeyRound, ScrollText, Sparkles } from 'lucide-react';
import { ClueMeta, HuntConfig } from '../../types/hunt';
import { HUNT_IMAGES } from '../../data/defaultHunt';
import { soundEngine } from '../../utils/sound';

interface LanternSearchClueProps {
  clue: ClueMeta;
  config: HuntConfig;
  recipientName: string;
  isSolved: boolean;
  onSolve: () => void;
  onNextClue: () => void;
}

interface HiddenToken {
  id: string;
  label: string;
  x: number; // percent 0-100
  y: number; // percent 0-100
  Icon: typeof KeyRound;
}

const HIDDEN_TOKENS: HiddenToken[] = [
  { id: 'brass-key', label: 'Brass Key', x: 24, y: 74, Icon: KeyRound },
  { id: 'star-locket', label: 'Star Locket', x: 54, y: 29, Icon: Sparkles },
  { id: 'wax-scroll', label: 'Sealed Scroll', x: 75, y: 72, Icon: ScrollText },
  { id: 'pocket-compass', label: 'Pocket Compass', x: 43, y: 58, Icon: Compass },
];

export function LanternSearchClue({
  clue,
  config,
  recipientName,
  isSolved,
  onSolve,
  onNextClue,
}: LanternSearchClueProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [lanternPos, setLanternPos] = useState({ x: 50, y: 50 });
  const [foundIds, setFoundIds] = useState<string[]>(
    isSolved ? HIDDEN_TOKENS.map((t) => t.id) : []
  );
  const [hintTargetId, setHintTargetId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!isSolved && foundIds.length === HIDDEN_TOKENS.length) {
      soundEngine.playClueSolved();
      onSolve();
    }
  }, [foundIds.length, isSolved, onSolve]);

  const remaining = HIDDEN_TOKENS.filter((t) => !foundIds.includes(t.id));

  // Compute nearest remaining token distance for a Warmer / Colder compass reading
  let nearestDist = 100;
  for (const token of remaining) {
    const dx = lanternPos.x - token.x;
    const dy = lanternPos.y - token.y;
    const d = Math.hypot(dx, dy);
    if (d < nearestDist) nearestDist = d;
  }

  const warmthLabel =
    remaining.length === 0
      ? 'All relics discovered'
      : nearestDist < 12
      ? 'Very Warm — Relic right here'
      : nearestDist < 24
      ? 'Getting Warmer'
      : 'Searching the shadows';

  const handlePointerMove = (clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setLanternPos({ x, y });
  };

  const handleTokenClick = (tokenId: string) => {
    if (foundIds.includes(tokenId)) return;
    soundEngine.playSparkle();
    setFoundIds((prev) => [...prev, tokenId]);
    if (hintTargetId === tokenId) setHintTargetId(null);
  };

  const showHint = () => {
    if (remaining.length === 0) return;
    soundEngine.playClick();
    setHintTargetId(remaining[0].id);
    setLanternPos({ x: remaining[0].x, y: remaining[0].y });
  };

  if (isSolved) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[#E0AD48]">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>All Four Relics Found · Ancient Palace Chronicle Unlocked</span>
          </div>
          <span className="text-xs text-[#9AA6BC]">Level 06 of 12</span>
        </div>

        <article className="rounded-xl bg-[#FBF7EF] p-6 text-[#1E1915] sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E1915]/10 pb-4 text-xs text-[#8C5E1A]">
            <span>Royal Chronicler&apos;s Ledger · Chamber V</span>
            <span>Addressed to Seeker {recipientName}</span>
          </div>
          <h3 className="mt-5 font-display text-2xl font-semibold text-[#1E1915]">
            {clue.wishHeadline}
          </h3>
          <div className="mt-4 max-w-2xl space-y-4 text-base leading-relaxed text-[#2F2822]">
            <p>
              To {recipientName}, Keeper of Five Golden Shards:
            </p>
            <p>
              You carried your lantern through the darkened study and recovered the Brass Key, Star
              Locket, Sealed Scroll, and Pocket Compass without faltering. Half the fortress has now
              yielded to your name.
            </p>
            <p>
              Ahead lies the Celestial Astrolabe, and beyond it the Thriller Sanctum—guarded by
              echoing lanterns, obsidian vault tumblers, and the Five Sanctum Flames. Press onward:
              the true secret sealed inside the 3D Royal Khazana is unlike any treasure you have ever
              seen.
            </p>
          </div>
          <p className="mt-8 font-display text-lg italic text-[#8C5E1A]">
            — The Midnight Archivist
          </p>
        </article>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNextClue();
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#E0AD48] px-5 py-2.5 text-sm font-semibold text-[#0B1220] transition-colors hover:bg-[#EBBC5E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Continue to Level 07 · Celestial Astrolabe
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#C7D0DF]">
        <span>Move your golden lantern across the midnight study to find 4 hidden keepsakes.</span>
        <span className="font-mono-tabular text-xs text-[#E0AD48]">
          {foundIds.length} / {HIDDEN_TOKENS.length} found · {warmthLabel}
        </span>
      </div>

      {/* Interactive Lantern Spotlight Scene */}
      <div
        ref={stageRef}
        onPointerMove={(e) => handlePointerMove(e.clientX, e.clientY)}
        onPointerDown={(e) => handlePointerMove(e.clientX, e.clientY)}
        className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/15 bg-[#09101D] select-none touch-none cursor-crosshair"
      >
        {!imgFailed ? (
          <img
            src={HUNT_IMAGES.lanternChamber}
            alt="Candlelit midnight study filled with vintage leather books, brass telescope, and keepsake boxes"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover pointer-events-none"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#1B2A44] via-[#101A2C] to-[#080E18]" />
        )}

        {/* Darkness mask with radial lantern beam cutout */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle 125px at ${lanternPos.x}% ${lanternPos.y}%, rgba(224,173,72,0.08) 0%, rgba(7,11,20,0.45) 55%, rgba(7,11,20,0.93) 100%)`,
          }}
        />

        {/* Hidden Golden Relic Buttons */}
        {HIDDEN_TOKENS.map((token) => {
          const isFound = foundIds.includes(token.id);
          const dist = Math.hypot(lanternPos.x - token.x, lanternPos.y - token.y);
          const isLit = isFound || dist < 18 || hintTargetId === token.id;
          const IconComp = token.Icon;

          return (
            <button
              key={token.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleTokenClick(token.id);
              }}
              aria-label={`Collect hidden ${token.label}`}
              style={{ left: `${token.x}%`, top: `${token.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-200 cursor-pointer ${
                isFound
                  ? 'border-[#E0AD48] bg-[#E0AD48] text-[#0B1220] opacity-95 scale-100'
                  : isLit
                  ? 'border-[#E0AD48] bg-[#0B1220]/85 text-[#E0AD48] opacity-100 scale-105 shadow-[0_0_24px_rgba(224,173,72,0.65)]'
                  : 'border-transparent bg-transparent text-transparent opacity-10'
              }`}
            >
              {isFound ? (
                <Check className="h-5 w-5" />
              ) : (
                <IconComp className="h-5 w-5" />
              )}
            </button>
          );
        })}
      </div>

      {/* Found checklist + Hint */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          {HIDDEN_TOKENS.map((token) => {
            const done = foundIds.includes(token.id);
            return (
              <span
                key={token.id}
                className={done ? 'text-[#E0AD48] line-through' : 'text-[#9AA6BC]'}
              >
                {token.label}
              </span>
            );
          })}
        </div>

        <button
          type="button"
          onClick={showHint}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E0AD48] transition-colors hover:text-[#F5CC7A] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          Guide Lantern to Next Relic
        </button>
      </div>
    </div>
  );
}
