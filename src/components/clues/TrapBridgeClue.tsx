import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Eye, Flame, ShieldAlert } from 'lucide-react';
import { ClueMeta } from '../../types/hunt';
import { soundEngine } from '../../utils/sound';

interface TrapBridgeClueProps {
  clue: ClueMeta;
  recipientName: string;
  isSolved: boolean;
  onSolve: () => void;
  onNextClue: () => void;
}

// 5 rows (bottom row 0 -> top row 4), each row has 3 ancient bridge slabs; one safe column per row
const SAFE_PATH = [1, 0, 2, 1, 2];

export function TrapBridgeClue({
  clue,
  recipientName,
  isSolved,
  onSolve,
  onNextClue,
}: TrapBridgeClueProps) {
  const [stepRow, setStepRow] = useState(isSolved ? SAFE_PATH.length : 0);
  const [previewing, setPreviewing] = useState(!isSolved);
  const [crackedTile, setCrackedTile] = useState<string | null>(null);
  const [status, setStatus] = useState('Memorize the glowing golden stones before the torch fades!');

  useEffect(() => {
    if (isSolved || !previewing) return;
    soundEngine.playSparkle();
    const timer = window.setTimeout(() => {
      setPreviewing(false);
      setStatus('Step from Row 1 to Row 5 across the safe stones without triggering a trap!');
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [previewing, isSolved]);

  const handleStep = (row: number, col: number) => {
    if (isSolved || previewing || row !== stepRow) return;

    if (SAFE_PATH[row] === col) {
      soundEngine.playAstrolabeAlign();
      const nextRow = stepRow + 1;
      setStepRow(nextRow);
      if (nextRow >= SAFE_PATH.length) {
        setStatus('Bridge conquered! The obsidian gate into Act II swings open.');
        soundEngine.playClueSolved();
        window.setTimeout(() => onSolve(), 450);
      } else {
        setStatus(`Safe footing! Advance to Row ${nextRow + 1} of ${SAFE_PATH.length}.`);
      }
    } else {
      soundEngine.playLockpickMiss();
      setCrackedTile(`${row}-${col}`);
      setStatus('Trap stone collapsed! Stepping back to the start — watch the runes closely.');
      window.setTimeout(() => {
        setCrackedTile(null);
        setStepRow(0);
        setPreviewing(true);
      }, 800);
    }
  };

  if (isSolved) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[#EAB954]">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Bridge of Traps Crossed · Act II Gate Unlocked</span>
          </div>
          <span className="text-xs text-[#A89BB8]">Level {clue.chapter} of 12</span>
        </div>

        <div className="parchment-sheet rounded-xl p-6">
          <p className="text-xs font-medium text-[#8C5E1A]">
            Adventure Trial I Conquered · Seeker {recipientName}
          </p>
          <h3 className="mt-2 font-display text-2xl font-semibold text-[#201710]">
            {clue.wishHeadline}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#463626]">{clue.wishBody}</p>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onNextClue}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#EAB954] px-5 py-2.5 text-sm font-semibold text-[#161009] transition-colors hover:bg-[#F3C96C] whitespace-nowrap cursor-pointer"
          >
            Enter Act II · Level 05
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  // Render rows from top (Row 5 / Exit) down to bottom (Row 1 / Start)
  const displayRows = [4, 3, 2, 1, 0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#D6CBE3]">
        <p className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#EAB954]" aria-hidden="true" />
          <span>{status}</span>
        </p>
        <div className="flex items-center gap-2.5">
          <span className="font-mono-tabular text-xs text-[#EAB954]">
            Row {Math.min(stepRow + 1, 5)} / 5
          </span>
          <button
            type="button"
            disabled={previewing}
            onClick={() => {
              soundEngine.playClick();
              setPreviewing(true);
            }}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#EAB954]/40 bg-[#1B1427] px-3 py-1 text-xs font-medium text-[#EAB954] transition-colors hover:border-[#EAB954] disabled:opacity-45 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Flash Safe Runes
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-[#EAB954]/30 bg-gradient-to-b from-[#160F24] via-[#0B0814] to-[#06040A] p-4 sm:p-6">
        <div className="mb-3 flex items-center justify-center gap-2 text-[11px] font-mono-tabular tracking-[0.2em] text-[#EAB954]">
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          <span>ACT II GATEWAY AHEAD</span>
        </div>

        <div className="mx-auto max-w-md space-y-2.5">
          {displayRows.map((row) => {
            const isCurrentRow = row === stepRow && !previewing;
            const isPassedRow = row < stepRow;
            return (
              <div key={row} className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {[0, 1, 2].map((col) => {
                  const isSafe = SAFE_PATH[row] === col;
                  const showSafeGlow = (previewing && isSafe) || (isPassedRow && isSafe);
                  const isCracked = crackedTile === `${row}-${col}`;

                  return (
                    <motion.button
                      key={col}
                      type="button"
                      disabled={!isCurrentRow}
                      onClick={() => handleStep(row, col)}
                      animate={
                        isCracked
                          ? { x: [0, -6, 6, -4, 0], scale: [1, 0.9, 0.94] }
                          : showSafeGlow
                          ? { scale: [1, 1.03, 1] }
                          : {}
                      }
                      transition={{ duration: 0.3 }}
                      aria-label={`Bridge Row ${row + 1}, Stone ${col + 1}`}
                      className={`relative flex min-h-[54px] items-center justify-center rounded-xl border text-xs font-semibold transition-all sm:min-h-[60px] ${
                        isCracked
                          ? 'border-[#D84B68] bg-[#4A1221] text-[#FF9FB3]'
                          : showSafeGlow
                          ? 'border-[#EAB954] bg-gradient-to-b from-[#3E2C12] to-[#24190A] text-[#FFE8A3] shadow-[0_0_20px_rgba(234,185,84,0.4)]'
                          : isCurrentRow
                          ? 'border-[#EAB954]/55 bg-[#1B152A] text-[#FFF8EB] hover:border-[#EAB954] hover:bg-[#271E3C] cursor-pointer'
                          : 'border-white/10 bg-[#120E1D]/75 text-[#6E6480] cursor-default'
                      }`}
                    >
                      {isCracked
                        ? 'CRACK!'
                        : isPassedRow && isSafe
                        ? '✦ SAFE'
                        : previewing && isSafe
                        ? '✦ RUNE'
                        : isCurrentRow
                        ? `Step ${row + 1}`
                        : `•`}
                    </motion.button>
                  );
                })}
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-center text-[11px] text-[#9E92B0]">
          Start from the bottom row and climb safely to the top gate.
        </p>
      </div>
    </div>
  );
}
