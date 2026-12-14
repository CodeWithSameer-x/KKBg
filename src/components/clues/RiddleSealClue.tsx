import { FormEvent, useState } from 'react';
import { Check, HelpCircle, KeyRound, LockOpen } from 'lucide-react';
import { ClueMeta, HuntConfig } from '../../types/hunt';
import { HUNT_IMAGES } from '../../data/defaultHunt';
import { soundEngine } from '../../utils/sound';

interface RiddleSealClueProps {
  clue: ClueMeta;
  config: HuntConfig;
  recipientName: string;
  isSolved: boolean;
  onSolve: () => void;
  onNextClue: () => void;
}

export function RiddleSealClue({
  clue,
  config,
  recipientName,
  isSolved,
  onSolve,
  onNextClue,
}: RiddleSealClueProps) {
  const [answer, setAnswer] = useState('');
  const [hintTier, setHintTier] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = answer.trim().toLowerCase();
    const expected = config.riddleAnswer.trim().toLowerCase();
    if (!cleaned) {
      setFeedback('Enter a word to test the crimson seal.');
      return;
    }
    if (cleaned === expected || cleaned.includes(expected)) {
      setFeedback('');
      soundEngine.playClueSolved();
      onSolve();
    } else {
      soundEngine.playClick();
      setFeedback('Not quite that word—try another answer or reveal a hint below.');
    }
  };

  const revealNextHint = () => {
    soundEngine.playClick();
    setHintTier((prev) => Math.min(3, prev + 1));
  };

  if (isSolved) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[#E0AD48]">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Crimson Seal Broken · Key Shard I Collected</span>
          </div>
          <span className="text-xs text-[#9AA6BC]">Level 01 of 12</span>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0B1220] md:col-span-5">
            {!imgFailed ? (
              <img
                src={HUNT_IMAGES.palaceGateway}
                alt="Candlelit ancient royal palace archway leading into the midnight treasury"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full min-h-[220px] w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[220px] items-center justify-center bg-[#0F192B] p-6 text-center">
                <KeyRound className="h-8 w-8 text-[#E0AD48]" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-[#FBF7EF] p-6 text-[#1E1915] md:col-span-7">
            <div>
              <p className="text-xs font-medium text-[#8C5E1A]">
                Chamber 01 Decoded · Seeker {recipientName}
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-[#1E1915]">
                {clue.wishHeadline}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#3B332C]">
                {clue.wishBody}
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-[#1E1915]/10 pt-4 text-xs text-[#6B5D51]">
              <span>Royal Palace Archive</span>
              <span>Reward: Key Shard I</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNextClue();
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#E0AD48] px-5 py-2.5 text-sm font-semibold text-[#0B1220] transition-colors hover:bg-[#EBBC5E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Continue to Clue 02
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="parchment-sheet rounded-xl p-6 sm:p-8">
        <p className="text-xs font-semibold text-[#9B2F43]">
          Wax-Sealed Riddle · Addressed to {recipientName}
        </p>
        <blockquote className="mt-3 font-display text-xl italic leading-relaxed font-medium text-[#201710] sm:text-2xl">
          “{config.riddleQuestion}”
        </blockquote>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label htmlFor="riddle-answer" className="block text-sm font-medium text-[#F7F1E5]">
          Your Answer
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="riddle-answer"
            type="text"
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (feedback) setFeedback('');
            }}
            placeholder="Type the secret word..."
            className="min-h-[46px] flex-1 rounded-xl border border-[#EAB954]/25 bg-[#0D0A14] px-4 py-2.5 text-base text-[#FFF8EB] placeholder-[#7F7390] focus:border-[#EAB954] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#EAB954] px-6 py-2.5 text-sm font-semibold text-[#161009] shadow-lg transition-colors hover:bg-[#F3C96C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LockOpen className="h-4 w-4" aria-hidden="true" />
            Break Seal
          </button>
        </div>
        {feedback && (
          <p role="alert" className="text-xs text-[#F48BA0]">
            {feedback}
          </p>
        )}
      </form>

      <div className="border-t border-white/10 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#9AA6BC]">
            Need a clue? Hints unlocked: {hintTier} / 3
          </span>
          {hintTier < 3 && (
            <button
              type="button"
              onClick={revealNextHint}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E0AD48] transition-colors hover:text-[#F5CC7A] cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Show Hint {hintTier + 1}
            </button>
          )}
        </div>

        {hintTier > 0 && (
          <ol className="mt-3 space-y-2 text-sm text-[#D6DCE8]">
            {config.riddleHints.slice(0, hintTier).map((hint, idx) => (
              <li key={idx} className="rounded-lg bg-[#0F192B] px-4 py-2.5 border border-white/8">
                <span className="font-mono-tabular mr-2 text-xs text-[#E0AD48]">
                  Hint 0{idx + 1}:
                </span>
                {hint}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
