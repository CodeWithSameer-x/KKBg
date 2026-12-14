import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Compass,
  Crown,
  Sparkles,
} from 'lucide-react';
import { ClueMeta } from '../../types/hunt';
import { soundEngine } from '../../utils/sound';

interface PalaceMazeClueProps {
  clue: ClueMeta;
  recipientName: string;
  isSolved: boolean;
  onSolve: () => void;
  onOpenFinale: () => void;
}

// 7 rows x 9 cols maze: 1 = wall, 0 = corridor, 2 = relic gem, 3 = Vault Portal
const MAZE_GRID: number[][] = [
  [0, 0, 1, 2, 0, 0, 1, 0, 2],
  [1, 0, 1, 0, 1, 0, 1, 0, 1],
  [0, 0, 0, 0, 1, 0, 0, 0, 0],
  [0, 1, 1, 0, 1, 1, 1, 1, 0],
  [2, 1, 0, 0, 0, 0, 0, 1, 0],
  [0, 1, 0, 1, 1, 1, 0, 1, 0],
  [0, 0, 0, 1, 3, 0, 0, 0, 0],
];

const TOTAL_RELICS = 3;

export function PalaceMazeClue({
  clue,
  recipientName,
  isSolved,
  onSolve,
  onOpenFinale,
}: PalaceMazeClueProps) {
  const [pos, setPos] = useState({ r: 0, c: 0 });
  const [collected, setCollected] = useState<string[]>(isSolved ? ['0-3', '0-8', '4-0'] : []);
  const [hintMsg, setHintMsg] = useState(
    'Navigate the shadowed catacombs, collect all 3 Golden Seals, and reach the Royal Vault Portal.'
  );

  const tryMove = useCallback(
    (dr: number, dc: number) => {
      if (isSolved) return;
      setPos((prev) => {
        const nr = prev.r + dr;
        const nc = prev.c + dc;
        if (nr < 0 || nr >= MAZE_GRID.length || nc < 0 || nc >= MAZE_GRID[0].length) {
          soundEngine.playLockpickMiss();
          return prev;
        }
        const cell = MAZE_GRID[nr][nc];
        if (cell === 1) {
          soundEngine.playLockpickMiss();
          return prev;
        }

        soundEngine.playClick();
        const key = `${nr}-${nc}`;

        if (cell === 2) {
          setCollected((old) => {
            if (old.includes(key)) return old;
            soundEngine.playCoinCollect();
            const next = [...old, key];
            if (next.length >= TOTAL_RELICS) {
              setHintMsg('All 3 Seals collected! Head to the Glowing Vault Portal at the bottom.');
            } else {
              setHintMsg(`Seal ${next.length} of ${TOTAL_RELICS} recovered! Keep exploring.`);
            }
            return next;
          });
        }

        if (cell === 3) {
          setCollected((currentRelics) => {
            if (currentRelics.length >= TOTAL_RELICS) {
              soundEngine.playVaultOpen();
              window.setTimeout(() => onSolve(), 350);
            } else {
              soundEngine.playLockpickMiss();
              setHintMsg(
                `The Vault Portal requires all 3 Seals first (${currentRelics.length}/3 found)!`
              );
            }
            return currentRelics;
          });
        }

        return { r: nr, c: nc };
      });
    },
    [isSolved, onSolve]
  );

  // Keyboard Arrow / WASD support
  useEffect(() => {
    if (isSolved) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        tryMove(-1, 0);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        tryMove(1, 0);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        tryMove(0, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        tryMove(0, 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSolved, tryMove]);

  if (isSolved) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[#EAB954]">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Catacombs Conquered · Forbidden 3D Khazana Chamber Reached!</span>
          </div>
          <span className="text-xs text-[#A89BB8]">Level {clue.chapter} of 12</span>
        </div>

        <div className="parchment-sheet rounded-xl p-6">
          <p className="text-xs font-medium text-[#8C5E1A]">
            Final Labyrinth Cleared · Seeker {recipientName}
          </p>
          <h3 className="mt-2 font-display text-2xl font-semibold text-[#201710]">
            {clue.wishHeadline}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#463626]">{clue.wishBody}</p>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onOpenFinale()}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#EAB954] px-6 py-2.5 text-sm font-semibold text-[#161009] shadow-lg transition-colors hover:bg-[#F3C96C] whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Approach 3D Khazana Box &amp; Align All 9 Keys
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#D6CBE3]">
        <p>{hintMsg}</p>
        <span className="font-mono-tabular text-xs text-[#EAB954]">
          Seals: {collected.length} / {TOTAL_RELICS}
        </span>
      </div>

      {/* Fog-of-War Palace Labyrinth Grid */}
      <div className="mx-auto max-w-lg rounded-2xl border border-[#EAB954]/30 bg-[#07050D] p-3 shadow-2xl sm:p-4">
        <div className="grid grid-cols-9 gap-1 sm:gap-1.5">
          {MAZE_GRID.map((rowArr, r) =>
            rowArr.map((cell, c) => {
              const key = `${r}-${c}`;
              const isPlayer = pos.r === r && pos.c === c;
              const dist = Math.hypot(pos.r - r, pos.c - c);
              const isVisible = dist <= 2.35 || cell === 3 || (cell === 2 && !collected.includes(key));
              const isAdjacent = Math.abs(pos.r - r) + Math.abs(pos.c - c) === 1;
              const hasRelic = cell === 2 && !collected.includes(key);
              const isExit = cell === 3;

              return (
                <button
                  key={key}
                  type="button"
                  disabled={!isAdjacent || cell === 1}
                  onClick={() => {
                    if (isAdjacent) tryMove(r - pos.r, c - pos.c);
                  }}
                  aria-label={`Maze cell ${r + 1},${c + 1}`}
                  className={`flex aspect-square items-center justify-center rounded-md border transition-all ${
                    !isVisible
                      ? 'border-transparent bg-[#050309] opacity-55'
                      : cell === 1
                      ? 'border-white/5 bg-[#1D152C]'
                      : isPlayer
                      ? 'border-[#FFF3C0] bg-[#EAB954] text-[#161009] shadow-[0_0_16px_rgba(234,185,84,0.85)]'
                      : isExit
                      ? collected.length >= TOTAL_RELICS
                        ? 'border-[#FFE699] bg-[#9E1B32] text-[#FFE699] shadow-[0_0_16px_rgba(216,75,104,0.75)]'
                        : 'border-[#D84B68]/50 bg-[#2C1220] text-[#F28497]'
                      : hasRelic
                      ? 'border-[#EAB954]/70 bg-[#2A1F12] text-[#FFE699]'
                      : isAdjacent
                      ? 'border-[#EAB954]/35 bg-[#161026] hover:bg-[#23193B] cursor-pointer'
                      : 'border-white/5 bg-[#0F0B1A]'
                  }`}
                >
                  {isPlayer ? (
                    <Compass className="h-4 w-4" aria-hidden="true" />
                  ) : isExit ? (
                    <Crown className="h-4 w-4" aria-hidden="true" />
                  ) : hasRelic ? (
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })
          )}
        </div>

        {/* Mobile-friendly D-Pad Controls */}
        <div className="mt-4 flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => tryMove(-1, 0)}
            aria-label="Move North"
            className="flex h-10 w-12 items-center justify-center rounded-lg border border-[#EAB954]/40 bg-[#1B1427] text-[#FFF8EB] hover:bg-[#2B1F3F] cursor-pointer"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => tryMove(0, -1)}
              aria-label="Move West"
              className="flex h-10 w-12 items-center justify-center rounded-lg border border-[#EAB954]/40 bg-[#1B1427] text-[#FFF8EB] hover:bg-[#2B1F3F] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => tryMove(1, 0)}
              aria-label="Move South"
              className="flex h-10 w-12 items-center justify-center rounded-lg border border-[#EAB954]/40 bg-[#1B1427] text-[#FFF8EB] hover:bg-[#2B1F3F] cursor-pointer"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => tryMove(0, 1)}
              aria-label="Move East"
              className="flex h-10 w-12 items-center justify-center rounded-lg border border-[#EAB954]/40 bg-[#1B1427] text-[#FFF8EB] hover:bg-[#2B1F3F] cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 text-[11px] text-[#9E92B0]">
            Tap adjacent corridors, use the arrows above, or press WASD / Arrow keys.
          </p>
        </div>
      </div>
    </div>
  );
}
