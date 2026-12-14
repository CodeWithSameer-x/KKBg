import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronLeft, ChevronRight, Copy, Feather } from 'lucide-react';
import { DEFAULT_SHAYARI, HUNT_IMAGES, interpolateName } from '../../data/defaultHunt';
import { ShayariItem } from '../../types/hunt';
import { soundEngine } from '../../utils/sound';

interface ShayariMehfilProps {
  recipientName: string;
  senderName: string;
  customShayari: string;
}

type CategoryFilter = 'All' | ShayariItem['category'];

export function ShayariMehfil({
  recipientName,
  senderName,
  customShayari,
}: ShayariMehfilProps) {
  const [script, setScript] = useState<'hinglish' | 'hindi'>('hinglish');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [activeIdx, setActiveIdx] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const allShayari = useMemo<ShayariItem[]>(() => {
    const customTrimmed = (customShayari || '').trim();
    const list: ShayariItem[] = [];
    if (customTrimmed) {
      list.push({
        id: 'sh-custom',
        category: 'Janamdin Dua',
        hinglish: customTrimmed,
        hindi: customTrimmed,
      });
    }
    return [...list, ...DEFAULT_SHAYARI];
  }, [customShayari]);

  const filtered = useMemo(() => {
    if (category === 'All') return allShayari;
    return allShayari.filter((s) => s.category === category);
  }, [allShayari, category]);

  const safeIndex = activeIdx < filtered.length ? activeIdx : 0;
  const current = filtered[safeIndex] || allShayari[0];

  const getDisplayLines = (item: ShayariItem) =>
    interpolateName(script === 'hindi' ? item.hindi : item.hinglish, recipientName);

  const handleCopy = async (item: ShayariItem) => {
    try {
      await navigator.clipboard.writeText(getDisplayLines(item));
      soundEngine.playSparkle();
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  return (
    <div className="space-y-8">
      {/* Starlit Palace Terrace Mehfil Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-[#EAB954]/30 bg-[#140F1E]">
        <div className="relative h-48 w-full sm:h-60">
          {!heroImgFailed ? (
            <img
              src={HUNT_IMAGES.mehfilNight}
              alt="Starlit royal palace terrace with glowing brass diyas, silk cushions, and an open poetry journal beneath a crescent moon"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#241835] to-[#0D0A14]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#140F1E] via-[#140F1E]/50 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-6">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-[#EAB954]">
                Mehfil-e-Shayari · Hindi &amp; Urdu
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#FFF8EB] sm:text-3xl">
                Dil Se Likhi Shayari, {recipientName || 'Dost'} Ke Naam
              </h2>
            </div>

            {/* Script Switch */}
            <div className="flex items-center gap-1 rounded-lg border border-white/15 bg-[#0D0A14]/90 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setScript('hinglish');
                }}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  script === 'hinglish'
                    ? 'bg-[#EAB954] text-[#161009]'
                    : 'text-[#D6CBE3] hover:text-[#FFF8EB]'
                }`}
              >
                Urdu / Hinglish
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setScript('hindi');
                }}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  script === 'hindi'
                    ? 'bg-[#EAB954] text-[#161009]'
                    : 'text-[#D6CBE3] hover:text-[#FFF8EB]'
                }`}
              >
                हिन्दी
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {(['All', 'Janamdin Dua', 'Sachchi Dosti', 'Khazana & Yaadein'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setCategory(cat);
              setActiveIdx(0);
            }}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              category === cat
                ? 'border border-[#EAB954]/55 bg-[#231933] text-[#EAB954]'
                : 'border border-white/10 bg-[#140F1E] text-[#D6CBE3] hover:text-[#FFF8EB]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Featured Parchment Mushaira Spotlight */}
      <div className="parchment-sheet rounded-2xl p-7 shadow-2xl sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#201710]/10 pb-4 text-xs text-[#8C5E1A]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Feather className="h-3.5 w-3.5" aria-hidden="true" />
            {current.category}
          </span>
          <span className="font-mono-tabular">
            {String(safeIndex + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.blockquote
            key={`${current.id}-${script}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="my-8 min-h-[128px] whitespace-pre-line text-center font-display text-xl italic leading-relaxed font-medium text-[#201710] sm:text-2xl"
          >
            {getDisplayLines(current)}
          </motion.blockquote>
        </AnimatePresence>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#201710]/10 pt-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playScrollLineChime();
                setActiveIdx((prev) => (prev - 1 + filtered.length) % filtered.length);
              }}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[#201710]/18 px-3.5 py-2 text-xs font-medium text-[#201710] transition-colors hover:bg-[#201710]/5 whitespace-nowrap cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Pichhli
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playScrollLineChime();
                setActiveIdx((prev) => (prev + 1) % filtered.length);
              }}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[#201710] px-4 py-2 text-xs font-medium text-[#FAF2E1] transition-colors hover:bg-[#38291D] whitespace-nowrap cursor-pointer"
            >
              Agli Shayari
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-display text-sm italic text-[#8C5E1A]">
              — {senderName}
            </span>
            <button
              type="button"
              onClick={() => handleCopy(current)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#201710]/15 px-3 py-1.5 text-xs font-medium text-[#3B332C] transition-colors hover:bg-[#201710]/5 whitespace-nowrap cursor-pointer"
            >
              {copiedId === current.id ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#8C5E1A]" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Full Mehfil Reading Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filtered.map((item, idx) => (
          <div
            key={item.id}
            onClick={() => {
              soundEngine.playScrollLineChime();
              setActiveIdx(idx);
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                soundEngine.playScrollLineChime();
                setActiveIdx(idx);
              }
            }}
            className={`rounded-xl border p-6 transition-colors cursor-pointer ${
              idx === safeIndex
                ? 'border-[#EAB954]/55 bg-[#201730]'
                : 'border-white/10 bg-[#140F1E] hover:border-[#EAB954]/30'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs text-[#EAB954]">
              <span>{item.category}</span>
              <span className="font-mono-tabular text-[#A89BB8]">
                {String(idx + 1).padStart(2, '0')}
              </span>
            </div>
            <p className="mt-3 whitespace-pre-line font-display text-base italic leading-relaxed text-[#F7F1E5]">
              {getDisplayLines(item)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
