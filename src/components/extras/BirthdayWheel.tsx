import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { RotateCw, Sparkles, Trophy } from 'lucide-react';
import { soundEngine } from '../../utils/sound';

interface BirthdayWheelProps {
  recipientName: string;
  senderName: string;
  wonTreats: string[];
  onWinTreat: (treat: string) => void;
}

const WHEEL_SLICES = [
  { label: 'Ice Cream Run', full: 'Surprise Midnight Ice Cream & Dessert Run', color: '#1A2B47' },
  { label: 'Song Note', full: 'Custom Voice-Note Birthday Song Dedication', color: '#271A30' },
  { label: 'Coffee Treat', full: 'Artisan Coffee & Pastry Date — My Treat', color: '#1A2B47' },
  { label: 'Chef Dinner', full: 'Home-Cooked or Favorite Restaurant Dinner', color: '#2B1F1B' },
  { label: 'Movie Pick', full: 'Double Feature Movie Night (You Pick Everything)', color: '#1A2B47' },
  { label: 'Day Outing', full: 'Spontaneous Weekend Adventure Planned for You', color: '#271A30' },
  { label: 'Photo Print', full: 'Framed Printed Keepsake Photo of Our Best Memory', color: '#1A2B47' },
  { label: 'VIP Pass', full: 'One No-Questions-Asked Best Friend Favor', color: '#2B1F1B' },
];

export function BirthdayWheel({
  recipientName,
  senderName,
  wonTreats,
  onWinTreat,
}: BirthdayWheelProps) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [latestWin, setLatestWin] = useState<string | null>(
    wonTreats.length > 0 ? wonTreats[0] : null
  );
  const tickTimeoutsRef = useRef<number[]>([]);

  const sliceAngle = 360 / WHEEL_SLICES.length;

  const spinWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);

    // Clear any prior tick timers
    tickTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    tickTimeoutsRef.current = [];

    const winningIndex = Math.floor(Math.random() * WHEEL_SLICES.length);
    // Align winning slice center under top pointer (0 deg / 12 o'clock)
    const sliceCenterDeg = winningIndex * sliceAngle + sliceAngle / 2;
    const extraSpins = 5 * 360;
    const currentMod = rotation % 360;
    const targetMod = (360 - sliceCenterDeg) % 360;
    const delta = extraSpins + ((targetMod - currentMod + 360) % 360);
    const nextRotation = rotation + delta;

    setRotation(nextRotation);

    // Decelerating mechanical peg tick sounds synced to 4.2s spin duration
    const totalTicks = 28;
    for (let i = 0; i < totalTicks; i++) {
      const t = i / totalTicks;
      // Cubic ease-out timing
      const delayMs = Math.round((1 - Math.pow(1 - t, 2.7)) * 4050);
      const id = window.setTimeout(() => {
        soundEngine.playWheelTick((i % 3) * 35);
      }, delayMs);
      tickTimeoutsRef.current.push(id);
    }

    const doneId = window.setTimeout(() => {
      const prize = WHEEL_SLICES[winningIndex].full;
      setLatestWin(prize);
      setIsSpinning(false);
      soundEngine.playClueSolved();
      onWinTreat(prize);
    }, 4250);
    tickTimeoutsRef.current.push(doneId);
  };

  return (
    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
      {/* Wheel Stage */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#131E33] p-6 sm:p-8 lg:col-span-7">
        <div className="relative flex items-center justify-center">
          {/* Brass Top Pointer */}
          <div
            aria-hidden="true"
            className="absolute -top-3 left-1/2 z-20 -translate-x-1/2"
          >
            <svg width="28" height="32" viewBox="0 0 28 32">
              <path
                d="M14 30 L2 6 C1 3 3 1 6 1 H22 C25 1 27 3 26 6 Z"
                fill="#E0AD48"
                stroke="#0B1220"
                strokeWidth="2"
              />
            </svg>
          </div>

          {/* Rotating Wheel SVG */}
          <motion.div
            animate={{ rotate: rotation }}
            transition={{ duration: 4.2, ease: [0.12, 0.88, 0.16, 1] }}
            className="relative h-72 w-72 sm:h-80 sm:w-80"
          >
            <svg viewBox="0 0 320 320" className="h-full w-full drop-shadow-2xl">
              <circle
                cx="160"
                cy="160"
                r="156"
                fill="#0B1220"
                stroke="#E0AD48"
                strokeWidth="5"
              />

              {WHEEL_SLICES.map((slice, i) => {
                const startRad = ((i * sliceAngle - 90) * Math.PI) / 180;
                const endRad = (((i + 1) * sliceAngle - 90) * Math.PI) / 180;
                const x1 = 160 + 150 * Math.cos(startRad);
                const y1 = 160 + 150 * Math.sin(startRad);
                const x2 = 160 + 150 * Math.cos(endRad);
                const y2 = 160 + 150 * Math.sin(endRad);
                const midDeg = i * sliceAngle + sliceAngle / 2 - 90;

                return (
                  <g key={slice.label}>
                    <path
                      d={`M160,160 L${x1},${y1} A150,150 0 0,1 ${x2},${y2} Z`}
                      fill={slice.color}
                      stroke="rgba(224,173,72,0.35)"
                      strokeWidth="1.2"
                    />
                    <text
                      x="160"
                      y="160"
                      fill="#FBF7EF"
                      fontSize="11.5"
                      fontWeight="600"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      textAnchor="middle"
                      transform={`rotate(${midDeg + 90}, 160, 160) translate(0, -104)`}
                    >
                      {slice.label}
                    </text>
                    {/* Brass outer rim peg */}
                    <circle
                      cx={160 + 148 * Math.cos(startRad)}
                      cy={160 + 148 * Math.sin(startRad)}
                      r="3"
                      fill="#E0AD48"
                    />
                  </g>
                );
              })}

              {/* Center Medallion */}
              <circle
                cx="160"
                cy="160"
                r="26"
                fill="#E0AD48"
                stroke="#0B1220"
                strokeWidth="4"
              />
              <circle cx="160" cy="160" r="10" fill="#0B1220" />
            </svg>
          </motion.div>
        </div>

        <button
          type="button"
          onClick={spinWheel}
          disabled={isSpinning}
          className="mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#E0AD48] px-7 py-2.5 text-sm font-semibold text-[#0B1220] transition-colors hover:bg-[#EBBC5E] disabled:opacity-60 whitespace-nowrap cursor-pointer"
        >
          <RotateCw
            className={`h-4 w-4 ${isSpinning ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {isSpinning ? 'Spinning the Wheel...' : 'Spin Birthday Fortune Wheel'}
        </button>
      </div>

      {/* Results & Won Treats List */}
      <div className="space-y-5 rounded-2xl border border-white/10 bg-[#131E33] p-6 sm:p-8 lg:col-span-5">
        <div>
          <p className="text-xs text-[#E0AD48]">Bonus Birthday Treat Spinner</p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#FBF7EF]">
            Spin for Extra Surprises
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#C7D0DF]">
            Every spin unlocks a real-world birthday treat from {senderName} for {recipientName}.
          </p>
        </div>

        {latestWin && (
          <div className="rounded-xl bg-[#FBF7EF] p-5 text-[#1E1915]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#9B2F43]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Latest Unlocked Treat</span>
            </div>
            <p className="mt-2 font-display text-xl font-semibold text-[#1E1915]">
              {latestWin}
            </p>
          </div>
        )}

        <div className="border-t border-white/10 pt-4">
          <div className="flex items-center justify-between text-xs text-[#9AA6BC]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#FBF7EF]">
              <Trophy className="h-3.5 w-3.5 text-[#E0AD48]" aria-hidden="true" />
              Your Unlocked Treats
            </span>
            <span className="font-mono-tabular text-[#E0AD48]">{wonTreats.length} won</span>
          </div>

          {wonTreats.length === 0 ? (
            <p className="mt-3 text-xs text-[#8D99AF]">
              Give the wheel a spin to claim your first bonus treat.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm text-[#D6DCE8]">
              {wonTreats.map((treat, idx) => (
                <li
                  key={`${treat}-${idx}`}
                  className="rounded-lg border border-white/8 bg-[#0F192B] px-3.5 py-2.5"
                >
                  {treat}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
