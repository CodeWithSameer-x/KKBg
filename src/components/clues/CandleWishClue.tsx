import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Mic, MicOff } from 'lucide-react';
import { ClueMeta, HuntConfig, VideoReelConfig } from '../../types/hunt';
import { HiddenVideoPlayer } from '../HiddenVideoPlayer';
import { soundEngine } from '../../utils/sound';

interface CandleWishClueProps {
  clue: ClueMeta;
  config: HuntConfig;
  reel: VideoReelConfig;
  recipientName: string;
  isSolved: boolean;
  onSolve: () => void;
  onNextClue: () => void;
}

const SANCTUM_SEALS = [
  'Courage',
  'Wisdom',
  'Honor',
  'Mystery',
  'Destiny',
];

export function CandleWishClue({
  clue,
  config,
  reel,
  recipientName,
  isSolved,
  onSolve,
  onNextClue,
}: CandleWishClueProps) {
  const [blown, setBlown] = useState<boolean[]>(
    isSolved ? [true, true, true, true, true] : [false, false, false, false, false]
  );
  const [countdown, setCountdown] = useState<number | null>(null);
  const [micActive, setMicActive] = useState(false);
  const [micNote, setMicNote] = useState('');
  const [breathLevel, setBreathLevel] = useState(0);

  const blownRef = useRef(blown);
  const countdownRef = useRef(countdown);
  const micCleanupRef = useRef<(() => void) | null>(null);
  const lastBlowAtRef = useRef(0);

  useEffect(() => {
    blownRef.current = blown;
  }, [blown]);

  useEffect(() => {
    countdownRef.current = countdown;
  }, [countdown]);

  const stopMic = () => {
    micCleanupRef.current?.();
    micCleanupRef.current = null;
    setMicActive(false);
    setBreathLevel(0);
  };

  useEffect(() => {
    return () => {
      micCleanupRef.current?.();
    };
  }, []);

  const blownCount = blown.filter(Boolean).length;

  const blowCandle = (idx: number) => {
    if (blownRef.current[idx] || isSolved || countdownRef.current !== null) return;
    soundEngine.playCandleBlow();
    const next = [...blownRef.current];
    next[idx] = true;
    blownRef.current = next;
    setBlown(next);

    if (next.every(Boolean)) {
      stopMic();
      setCountdown(5);
    }
  };

  const toggleMicBlow = async () => {
    if (micActive) {
      stopMic();
      return;
    }
    setMicNote('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      const data = new Uint8Array(analyser.fftSize);
      let rafId = 0;

      const detect = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        const pct = Math.min(100, Math.round(rms * 380));
        setBreathLevel(pct);

        const now = performance.now();
        if (rms > 0.14 && now - lastBlowAtRef.current > 650) {
          lastBlowAtRef.current = now;
          const nextLit = blownRef.current.findIndex((b) => !b);
          if (nextLit !== -1) {
            blowCandle(nextLit);
          }
        }
        rafId = requestAnimationFrame(detect);
      };

      rafId = requestAnimationFrame(detect);
      micCleanupRef.current = () => {
        cancelAnimationFrame(rafId);
        stream.getTracks().forEach((t) => t.stop());
        void audioCtx.close().catch(() => {});
      };
      setMicActive(true);
      setMicNote('Mic ready! Blow gently toward your screen to extinguish each candle.');
    } catch {
      setMicNote('Microphone unavailable — simply tap each glowing flame to blow it out.');
    }
  };

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setCountdown(null);
      soundEngine.playVaultOpen();
      onSolve();
      return;
    }
    const timer = window.setTimeout(() => {
      soundEngine.playClick();
      setCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [countdown, onSolve]);

  if (isSolved) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 text-sm font-medium text-[#EAB954]">
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Key IX: Taqdeer Key Forged · Archive Reel IV Unlocked</span>
          </div>
          <span className="text-xs text-[#A89BB8]">Level 11 of 12</span>
        </div>

        <HiddenVideoPlayer
          reel={reel}
          recipientName={recipientName}
          senderName={config.senderName}
        />

        <div className="parchment-sheet rounded-xl p-6">
          <p className="text-xs font-medium text-[#8C5E1A]">
            All Nine Unique Keys Forged · One Final Labyrinth Remains
          </p>
          <h3 className="mt-2 font-display text-2xl font-semibold text-[#201710]">
            {clue.wishHeadline}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#463626]">
            {clue.wishBody}
          </p>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onNextClue()}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#EAB954] px-6 py-2.5 text-sm font-semibold text-[#161009] shadow-lg transition-colors hover:bg-[#F3C96C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Enter Final Level 12 · Cursed Labyrinth
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#D6CBE3]">
          Extinguish all five ancient sanctum flames, {recipientName} — blow into your mic or tap
          each sacred torch to unlock the Khazana.
        </p>

        <div className="flex items-center gap-3">
          <span className="font-mono-tabular text-xs text-[#EAB954]">
            {blownCount} / 5 blown out
          </span>
          <button
            type="button"
            onClick={toggleMicBlow}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              micActive
                ? 'bg-[#D84B68] text-[#FFF8EB]'
                : 'border border-[#EAB954]/40 bg-[#1B1427] text-[#EAB954] hover:border-[#EAB954]'
            }`}
          >
            {micActive ? (
              <>
                <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                Stop Mic
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                Blow Into Mic
              </>
            )}
          </button>
        </div>
      </div>

      {micNote && (
        <div className="flex items-center justify-between gap-4 rounded-lg border border-[#EAB954]/25 bg-[#120D1B] px-4 py-2.5 text-xs text-[#E8D7B2]">
          <span>{micNote}</span>
          {micActive && (
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-[#EAB954] transition-[width] duration-75"
                style={{ width: `${breathLevel}%` }}
              />
            </div>
          )}
        </div>
      )}

      {countdown !== null ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-[#EAB954]/40 bg-[#0D0A14] p-8 text-center">
          <p className="text-xs tracking-widest text-[#EAB954]">
            Final Khazana Unlocking Countdown
          </p>
          <motion.div
            key={countdown}
            initial={{ scale: 1.35, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="font-mono-tabular mt-3 text-7xl font-bold text-[#FFF8EB]"
          >
            0{countdown}
          </motion.div>
          <p className="mt-4 max-w-md text-sm text-[#D6CBE3]">
            All five sanctum seals extinguished. Forging Master Key IX &amp; awakening the Royal
            Khazana...
          </p>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-2xl border border-[#EAB954]/25 bg-gradient-to-b from-[#171122] via-[#110C1A] to-[#0B0812] px-4 py-9 sm:px-8">
          {/* Warm ambient torchlight glow across the obsidian altar */}
          {blownCount < 5 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-8 h-44 w-96 -translate-x-1/2 rounded-full transition-opacity duration-500"
              style={{
                opacity: (5 - blownCount) * 0.16,
                background:
                  'radial-gradient(ellipse, rgba(246,195,86,0.55) 0%, rgba(216,75,104,0.12) 55%, rgba(0,0,0,0) 80%)',
              }}
            />
          )}

          {/* Five Interactive Ancient Sanctum Brass Torches */}
          <div className="relative z-10 mx-auto grid max-w-2xl grid-cols-5 gap-2 sm:gap-4">
            {SANCTUM_SEALS.map((sealLabel, idx) => {
              const isOut = blown[idx];
              return (
                <button
                  key={sealLabel}
                  type="button"
                  onClick={() => blowCandle(idx)}
                  aria-label={
                    isOut
                      ? `${sealLabel} sanctum flame extinguished`
                      : `Extinguish sanctum flame for ${sealLabel}`
                  }
                  className="group flex flex-col items-center rounded-xl p-2 transition-colors hover:bg-white/5 cursor-pointer"
                >
                  {/* Realistic Flickering Flame OR Rising Smoke Wisp */}
                  <div className="mb-1 flex h-14 items-end justify-center">
                    {isOut ? (
                      <motion.svg
                        initial={{ opacity: 0.9, y: 6 }}
                        animate={{ opacity: 0.35, y: -6 }}
                        transition={{ duration: 1.4, ease: 'easeOut' }}
                        viewBox="0 0 24 44"
                        className="h-11 w-6"
                        aria-hidden="true"
                      >
                        <path
                          d="M12 40 C8 32, 16 26, 11 18 C8 12, 15 6, 12 2"
                          fill="none"
                          stroke="#B8AFC7"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </motion.svg>
                    ) : (
                      <div className="animate-candle-flame relative flex items-end justify-center">
                        <svg
                          viewBox="0 0 36 52"
                          className="h-12 w-9 drop-shadow-[0_0_16px_rgba(246,195,86,0.9)] transition-transform group-hover:scale-110"
                          aria-hidden="true"
                        >
                          <defs>
                            <radialGradient id={`flame-${idx}`} cx="50%" cy="68%" r="55%">
                              <stop offset="0%" stopColor="#FFFDF2" />
                              <stop offset="45%" stopColor="#F9D06B" />
                              <stop offset="85%" stopColor="#E57A25" />
                              <stop offset="100%" stopColor="rgba(229,122,37,0)" />
                            </radialGradient>
                          </defs>
                          <path
                            d="M18 4 C25 18, 30 28, 30 36 C30 44, 24.5 49, 18 49 C11.5 49, 6 44, 6 36 C6 28, 11 18, 18 4 Z"
                            fill={`url(#flame-${idx})`}
                          />
                          <path
                            d="M18 22 C21 29, 23 34, 23 38 C23 42, 20.8 44.5, 18 44.5 C15.2 44.5, 13 42, 13 38 C13 34, 15 29, 18 22 Z"
                            fill="#FFFCE6"
                          />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Wick */}
                  <div className="h-2 w-0.5 bg-[#332722]" />

                  {/* Carved Antique Brass Torch Pillar */}
                  <div
                    className={`h-24 w-7 rounded-t-md border transition-colors sm:w-9 ${
                      isOut
                        ? 'border-white/10 bg-[#231D30]'
                        : 'border-[#EAB954]/70 bg-gradient-to-b from-[#D49B35] via-[#7A5114] to-[#2F1E09]'
                    }`}
                  />

                  <span className="mt-3 text-center text-[11px] font-medium leading-tight text-[#E9D7B0]">
                    {sealLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Carved Obsidian & Gold Royal Palace Altar Pedestal */}
          <div className="relative z-10 mx-auto mt-1 h-9 max-w-xl rounded-t-xl border-t-2 border-[#EAB954]/70 bg-gradient-to-b from-[#241B35] to-[#110C1A] shadow-xl" />
          <div className="relative z-10 mx-auto h-3.5 max-w-2xl rounded-b-xl border-t border-[#EAB954]/45 bg-gradient-to-r from-[#7A5114] via-[#EAB954] to-[#7A5114]" />
        </div>
      )}
    </div>
  );
}
