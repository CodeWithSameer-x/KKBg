import { useState } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, LockOpen } from 'lucide-react';
import { ClueMeta, HuntConfig } from '../../types/hunt';
import { soundEngine } from '../../utils/sound';

interface CryptexDialClueProps {
  clue: ClueMeta;
  config: HuntConfig;
  recipientName: string;
  isSolved: boolean;
  onSolve: () => void;
  onNextClue: () => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function CryptexDialClue({
  clue,
  config,
  recipientName,
  isSolved,
  onSolve,
  onNextClue,
}: CryptexDialClueProps) {
  const target = (config.cryptexCode || 'JOY').toUpperCase().slice(0, 3).padEnd(3, 'A');
  const [indices, setIndices] = useState<[number, number, number]>([0, 0, 0]);
  const [errorMsg, setErrorMsg] = useState('');
  const [reasonIndex, setReasonIndex] = useState(0);

  const rotateDial = (dialIdx: 0 | 1 | 2, delta: number) => {
    soundEngine.playLockTumbler();
    setErrorMsg('');
    setIndices((prev) => {
      const next: [number, number, number] = [...prev];
      next[dialIdx] = (next[dialIdx] + delta + 26) % 26;
      return next;
    });
  };

  const currentCode = indices.map((i) => ALPHABET[i]).join('');

  const handleTestCode = () => {
    if (currentCode === target) {
      setErrorMsg('');
      soundEngine.playClueSolved();
      onSolve();
    } else {
      soundEngine.playClick();
      setErrorMsg(`"${currentCode}" did not release the brass pins. Read the three dial clues carefully.`);
    }
  };

  if (isSolved) {
    const reasons = config.reasonsList.length > 0 ? config.reasonsList : ['You are truly one of a kind.'];
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[#E0AD48]">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Cryptex Unlocked ({target}) · Key Shard III Collected</span>
          </div>
          <span className="text-xs text-[#9AA6BC]">Level 03 of 12</span>
        </div>

        {/* Interactive Flip-Through Royal Cipher Tablet Deck */}
        <div className="rounded-xl bg-[#FBF7EF] p-6 text-[#1E1915] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8C5E1A]">
            <span>Royal Tablet {reasonIndex + 1} of {reasons.length}</span>
            <span>Palace Scribe Archive · {recipientName}</span>
          </div>

          <p className="mt-5 min-h-[84px] font-display text-2xl font-medium leading-snug text-[#1E1915]">
            “{reasons[reasonIndex]}”
          </p>

          <div className="mt-6 flex items-center justify-between border-t border-[#1E1915]/10 pt-4">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setReasonIndex((prev) => (prev - 1 + reasons.length) % reasons.length);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#1E1915]/15 px-3.5 py-1.5 text-xs font-medium text-[#1E1915] transition-colors hover:bg-[#1E1915]/5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </button>

            <span className="font-mono-tabular text-xs text-[#6B5D51]">
              {String(reasonIndex + 1).padStart(2, '0')} / {String(reasons.length).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setReasonIndex((prev) => (prev + 1) % reasons.length);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#1E1915] px-3.5 py-1.5 text-xs font-medium text-[#FBF7EF] transition-colors hover:bg-[#332B25] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Next Card
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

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
            Continue to Level 04 · Bridge of Traps
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2.5 rounded-xl bg-[#0F192B] p-5 border border-white/10">
        <p className="text-xs font-medium text-[#E0AD48]">Cryptex Cylinder Clues</p>
        {config.cryptexClues.map((line, i) => (
          <p key={i} className="text-sm text-[#D6DCE8]">
            {line}
          </p>
        ))}
      </div>

      {/* 3 Brass Rotating Dials */}
      <div className="flex flex-col items-center gap-5 rounded-xl border border-[#E0AD48]/25 bg-[#0B1220] py-7 px-4">
        <div className="flex items-center justify-center gap-4 sm:gap-6">
          {([0, 1, 2] as const).map((dialIdx) => {
            const letter = ALPHABET[indices[dialIdx]];
            const prevLetter = ALPHABET[(indices[dialIdx] + 25) % 26];
            const nextLetter = ALPHABET[(indices[dialIdx] + 1) % 26];
            return (
              <div key={dialIdx} className="flex flex-col items-center gap-2">
                <span className="text-xs text-[#9AA6BC]">Dial {dialIdx + 1}</span>
                <button
                  type="button"
                  onClick={() => rotateDial(dialIdx, -1)}
                  aria-label={`Previous letter on dial ${dialIdx + 1}`}
                  className="flex h-10 w-16 items-center justify-center rounded-lg border border-white/12 bg-[#152238] text-[#C7D0DF] transition-colors hover:border-[#E0AD48] hover:text-[#FBF7EF] cursor-pointer"
                >
                  <ChevronUp className="h-5 w-5" />
                </button>

                <div className="flex w-20 flex-col items-center rounded-xl border border-[#E0AD48]/50 bg-gradient-to-b from-[#1E2B44] via-[#273652] to-[#1A253A] py-3">
                  <span className="font-mono-tabular text-xs text-[#7F8CA3]">{prevLetter}</span>
                  <span className="font-mono-tabular my-1 text-3xl font-bold text-[#E0AD48]">
                    {letter}
                  </span>
                  <span className="font-mono-tabular text-xs text-[#7F8CA3]">{nextLetter}</span>
                </div>

                <button
                  type="button"
                  onClick={() => rotateDial(dialIdx, 1)}
                  aria-label={`Next letter on dial ${dialIdx + 1}`}
                  className="flex h-10 w-16 items-center justify-center rounded-lg border border-white/12 bg-[#152238] text-[#C7D0DF] transition-colors hover:border-[#E0AD48] hover:text-[#FBF7EF] cursor-pointer"
                >
                  <ChevronDown className="h-5 w-5" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={handleTestCode}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#E0AD48] px-6 py-2.5 text-sm font-semibold text-[#0B1220] transition-colors hover:bg-[#EBBC5E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LockOpen className="h-4 w-4" aria-hidden="true" />
            Unlock Cryptex ({currentCode})
          </button>
          {errorMsg && (
            <p role="alert" className="text-center text-xs text-[#F28497]">
              {errorMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
