import { useEffect } from 'react';
import { motion } from 'motion/react';
import { ClueMeta } from '../types/hunt';
import { soundEngine } from '../utils/sound';

interface ChapterCutsceneOverlayProps {
  clue: ClueMeta;
  onFinish: () => void;
}

const CHAPTER_THRILLER_LINES: Record<number, string> = {
  1: '“Har khazane ka pehla taala ek paheli ke peeche chhupa hota hai...”',
  2: '“Sone ki chamak ke neeche Zarrin Key aur ek chhupa tape saans le raha hai...”',
  3: '“Teen akshar, ek brass cryptex... aur aath purane suraag...”',
  4: '“Tootte pattharon ka pul... ek galat qadam aur khaai mein gir jaoge...”',
  5: '“Aasmaan ke sitaare jodoge toh Sitaara Key aur doosra tape khul jayega...”',
  6: '“Andhere kamre mein sirf tumhari laaltain hi Chiragh Key dikha sakti hai...”',
  7: '“Teen shahi ghere, ek sitaara... Falak Key tumhara intezaar kar rahi hai...”',
  8: '“Chaar shahi aaine aur suraj ki kiran... Ruby Prism tod kar Act III mein jao...”',
  9: '“Khamosh mehal mein chaar fanoos gunguna rahe hain... unki dhun pakdo...”',
  10: '“Obsidian taala — dhadkan tez hogi, Saaya Key ke liye haath kaampne mat dena...”',
  11: '“Paanch shama bujhengi... aur nauwi Taqdeer Key tumhare haath aayegi...”',
  12: '“Aakhri andheri bhool-bhulaiya... iske paar 3D Khazane ka sandook rakha hai...”',
};

export function ChapterCutsceneOverlay({ clue, onFinish }: ChapterCutsceneOverlayProps) {
  useEffect(() => {
    soundEngine.playLevelMysteryCue(clue.id);
    const timer = window.setTimeout(() => {
      onFinish();
    }, 2450);
    return () => window.clearTimeout(timer);
  }, [clue.id, onFinish]);

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label={`Level ${clue.chapter}: ${clue.title}. Click to continue immediately.`}
      onClick={onFinish}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          onFinish();
        }
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#06040A]/96 text-[#FFF8EB] cursor-pointer select-none overflow-hidden"
    >
      {/* Top Cinema Letterbox Bar */}
      <motion.div
        initial={{ y: -64 }}
        animate={{ y: 0 }}
        exit={{ y: -64 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="flex h-[10vh] items-center justify-center bg-black text-[10px] font-mono-tabular tracking-[0.28em] text-[#EAB954]/80"
      >
        {clue.act.toUpperCase()}
      </motion.div>

      {/* Centered Thriller Chapter Title Card */}
      <div className="relative flex flex-1 flex-col items-center justify-center px-6 text-center">
        {/* Sweeping Anamorphic Golden Lens Flare */}
        <motion.div
          aria-hidden="true"
          initial={{ x: '-65%', opacity: 0 }}
          animate={{ x: '65%', opacity: [0, 0.8, 0] }}
          transition={{ duration: 1.5, ease: 'easeInOut' }}
          className="pointer-events-none absolute h-1.5 w-[90vw] max-w-4xl"
          style={{
            background:
              'linear-gradient(90deg, rgba(234,185,84,0) 0%, rgba(255,244,200,0.9) 50%, rgba(234,185,84,0) 100%)',
            filter: 'blur(3px)',
          }}
        />

        <motion.div
          aria-hidden="true"
          initial={{ scale: 0.55, opacity: 0 }}
          animate={{ scale: 1.2, opacity: 0.7 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          className="pointer-events-none absolute h-80 w-80 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(234,185,84,0.3) 0%, rgba(216,75,104,0.14) 48%, rgba(0,0,0,0) 74%)',
          }}
        />

        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.45em' }}
          animate={{ opacity: 1, letterSpacing: '0.24em' }}
          transition={{ duration: 0.6 }}
          className="relative z-10 font-mono-tabular text-xs font-semibold text-[#EAB954]"
        >
          LEVEL {clue.chapter} OF 12 · {clue.mechanicLabel.toUpperCase()}
        </motion.p>

        <motion.h2
          initial={{ scale: 1.18, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.52, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mt-3 font-display text-3xl font-bold tracking-wide text-[#FFF8EB] sm:text-5xl"
        >
          {clue.title}
        </motion.h2>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.7, delay: 0.22 }}
          className="relative z-10 mt-4 h-px w-44 bg-gradient-to-r from-transparent via-[#EAB954] to-transparent"
        />

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.34 }}
          className="relative z-10 mt-4 max-w-lg font-display text-base italic text-[#EAD7AF] sm:text-xl"
        >
          {CHAPTER_THRILLER_LINES[clue.id] || '“Agla raaz tumhara intezaar kar raha hai...”'}
        </motion.p>
      </div>

      {/* Bottom Cinema Letterbox Bar */}
      <motion.div
        initial={{ y: 64 }}
        animate={{ y: 0 }}
        exit={{ y: 64 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="flex h-[10vh] items-center justify-center bg-black text-[11px] font-mono-tabular tracking-[0.2em] text-[#7F7390]"
      >
        TAP ANYWHERE TO ENTER CHAMBER
      </motion.div>
    </motion.div>
  );
}
