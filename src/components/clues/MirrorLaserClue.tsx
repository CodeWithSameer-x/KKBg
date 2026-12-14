import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Gem, RotateCw, Sun } from 'lucide-react';
import { ClueMeta } from '../../types/hunt';
import { soundEngine } from '../../utils/sound';

interface MirrorLaserClueProps {
  clue: ClueMeta;
  recipientName: string;
  isSolved: boolean;
  onSolve: () => void;
  onNextClue: () => void;
}

// 4x4 grid (rows 0..3, cols 0..3)
// Beam enters at (0,0) heading EAST (right).
// Mirrors at (0,2), (2,2), (2,0), (3,0) can bounce beam -> target Ruby Prism at (3,3)!
// Solution orientations:
// (0,2): '\' (East -> South)
// (2,2): '/' (South -> West)
// (2,0): '/' (West -> South)  Wait: West entering '/' reflects South! Let's verify:
//   dir=(dc,dr): East=(1,0), West=(-1,0), South=(0,1), North=(0,-1)
//   '/' mirror reflects (dc,dr) -> (-dr, -dc):
//     East(1,0) -> North(0,-1)
//     South(0,1) -> West(-1,0)
//     West(-1,0) -> South(0,1)
//     North(0,-1) -> East(1,0)
//   '\' mirror reflects (dc,dr) -> (dr, dc):
//     East(1,0) -> South(0,1)
//     South(0,1) -> East(1,0)
//     West(-1,0) -> North(0,-1)
//     North(0,-1) -> West(-1,0)
// Let's trace:
// Start (0,0) heading East(1,0) -> (0,1) -> (0,2)
// At (0,2) with '\': East -> South(0,1) -> (1,2) -> (2,2)
// At (2,2) with '/': South -> West(-1,0) -> (2,1) -> (2,0)
// At (2,0) with '/': West -> South(0,1) -> (3,0)
// At (3,0) with '\': South -> East(1,0) -> (3,1) -> (3,2) -> (3,3) PRISM!
// Verified 100% mathematically!

type MirrorSlash = '/' | '\\';

const MIRROR_CELLS: { key: string; r: number; c: number; initial: MirrorSlash }[] = [
  { key: '0-2', r: 0, c: 2, initial: '/' },
  { key: '2-2', r: 2, c: 2, initial: '\\' },
  { key: '2-0', r: 2, c: 0, initial: '\\' },
  { key: '3-0', r: 3, c: 0, initial: '/' },
];

const BLOCKED_PILLARS = new Set(['1-1', '1-3']);

function traceSunbeam(mirrors: Record<string, MirrorSlash>) {
  const points: { x: number; y: number }[] = [{ x: 0.5, y: 0.5 }];
  let r = 0;
  let c = 0;
  let dr = 0;
  let dc = 1; // Heading East
  let hitPrism = false;

  for (let steps = 0; steps < 28; steps++) {
    r += dr;
    c += dc;
    if (r < 0 || r >= 4 || c < 0 || c >= 4) {
      points.push({ x: c + 0.5, y: r + 0.5 });
      break;
    }
    const key = `${r}-${c}`;
    if (BLOCKED_PILLARS.has(key)) {
      points.push({ x: c + 0.5 - dc * 0.35, y: r + 0.5 - dr * 0.35 });
      break;
    }
    points.push({ x: c + 0.5, y: r + 0.5 });

    if (r === 3 && c === 3) {
      hitPrism = true;
      break;
    }

    const slash = mirrors[key];
    if (slash === '/') {
      const nextDc = -dr;
      const nextDr = -dc;
      dc = nextDc;
      dr = nextDr;
    } else if (slash === '\\') {
      const nextDc = dr;
      const nextDr = dc;
      dc = nextDc;
      dr = nextDr;
    }
  }

  return { points, hitPrism };
}

export function MirrorLaserClue({
  clue,
  recipientName,
  isSolved,
  onSolve,
  onNextClue,
}: MirrorLaserClueProps) {
  const [mirrors, setMirrors] = useState<Record<string, MirrorSlash>>(() => {
    const map: Record<string, MirrorSlash> = {};
    MIRROR_CELLS.forEach((m) => {
      map[m.key] = isSolved
        ? m.key === '0-2' || m.key === '3-0'
          ? '\\'
          : '/'
        : m.initial;
    });
    return map;
  });

  const { points, hitPrism } = useMemo(() => traceSunbeam(mirrors), [mirrors]);

  const toggleMirror = (key: string) => {
    if (isSolved || hitPrism) return;
    soundEngine.playAstrolabeRotate();
    const nextMirrors: Record<string, MirrorSlash> = {
      ...mirrors,
      [key]: mirrors[key] === '/' ? '\\' : '/',
    };
    setMirrors(nextMirrors);

    const nextTrace = traceSunbeam(nextMirrors);
    if (nextTrace.hitPrism) {
      soundEngine.playThrillerBoom();
      window.setTimeout(() => {
        soundEngine.playClueSolved();
        onSolve();
      }, 650);
    }
  };

  if (isSolved) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[#EAB954]">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Sunbeam Aligned · Ruby Prism Shattered · Act III Breached</span>
          </div>
          <span className="text-xs text-[#A89BB8]">Level {clue.chapter} of 12</span>
        </div>

        <div className="parchment-sheet rounded-xl p-6">
          <p className="text-xs font-medium text-[#8C5E1A]">
            Adventure Trial II Conquered · Seeker {recipientName}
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
            Enter Act III · Level 09
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  const polylineStr = points.map((p) => `${p.x * 100},${p.y * 100}`).join(' ');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#D6CBE3]">
        <p>
          Tap the 4 ancient brass mirrors to rotate them and bounce the golden sunbeam into the{' '}
          <span className="font-semibold text-[#F28497]">Ruby Prism</span>.
        </p>
        <span className="font-mono-tabular text-xs text-[#EAB954]">
          {hitPrism ? 'PRISM CHARGED!' : 'Tap mirrors to rotate 90°'}
        </span>
      </div>

      <div className="relative mx-auto aspect-square w-full max-w-[380px] overflow-hidden rounded-2xl border border-[#EAB954]/35 bg-[#0A0712] p-2 shadow-2xl">
        {/* Live Golden Sunbeam SVG Layer */}
        <svg
          viewBox="0 0 400 400"
          className="pointer-events-none absolute inset-2 z-20 h-[calc(100%-16px)] w-[calc(100%-16px)]"
          aria-hidden="true"
        >
          <polyline
            points={polylineStr}
            fill="none"
            stroke="#EAB954"
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.32"
          />
          <polyline
            points={polylineStr}
            fill="none"
            stroke="#FFF4CC"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* 4x4 Interactive Mirror Grid */}
        <div className="relative z-10 grid h-full w-full grid-cols-4 grid-rows-4 gap-1.5">
          {Array.from({ length: 16 }, (_, i) => {
            const r = Math.floor(i / 4);
            const c = i % 4;
            const key = `${r}-${c}`;
            const mirror = mirrors[key];
            const isStart = r === 0 && c === 0;
            const isPrism = r === 3 && c === 3;
            const isPillar = BLOCKED_PILLARS.has(key);

            if (mirror) {
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleMirror(key)}
                  aria-label={`Rotate brass mirror at row ${r + 1} column ${c + 1}`}
                  className="group relative flex items-center justify-center rounded-xl border border-[#EAB954]/60 bg-[#1B132B] transition-colors hover:border-[#FFF2BE] hover:bg-[#271B3D] cursor-pointer"
                >
                  <motion.div
                    animate={{ rotate: mirror === '/' ? -45 : 45 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    className="h-2.5 w-14 rounded-full border border-[#FFF4CC] bg-gradient-to-r from-[#A87118] via-[#FFE9A6] to-[#A87118] shadow-[0_0_14px_rgba(234,185,84,0.75)]"
                  />
                  <RotateCw
                    className="pointer-events-none absolute bottom-1.5 right-1.5 h-3 w-3 text-[#EAB954]/75"
                    aria-hidden="true"
                  />
                </button>
              );
            }

            return (
              <div
                key={key}
                className={`flex flex-col items-center justify-center rounded-xl border ${
                  isStart
                    ? 'border-[#EAB954] bg-[#2C1F0E] text-[#FFE8A3]'
                    : isPrism
                    ? hitPrism
                      ? 'border-[#FF9FB3] bg-[#6B152C] text-[#FFF8EB] shadow-[0_0_28px_rgba(216,75,104,0.8)]'
                      : 'border-[#D84B68]/70 bg-[#28111E] text-[#F28497]'
                    : isPillar
                    ? 'border-white/10 bg-[#1C1628] text-[#574C68]'
                    : 'border-white/5 bg-[#100B1B]/80'
                }`}
              >
                {isStart && (
                  <>
                    <Sun className="h-6 w-6 text-[#EAB954]" aria-hidden="true" />
                    <span className="mt-0.5 text-[9px] font-bold">SOURCE</span>
                  </>
                )}
                {isPrism && (
                  <>
                    <Gem className="h-6 w-6" aria-hidden="true" />
                    <span className="mt-0.5 text-[9px] font-bold">PRISM</span>
                  </>
                )}
                {isPillar && <span className="text-[10px] font-mono-tabular">PILLAR</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
