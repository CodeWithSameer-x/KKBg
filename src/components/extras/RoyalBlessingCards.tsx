import { motion } from 'motion/react';
import { Crown, Feather, Flame, Heart, Sparkles, Star } from 'lucide-react';
import { soundEngine } from '../../utils/sound';

interface RoyalBlessingCardsProps {
  recipientName: string;
  flippedIds: string[];
  onFlipCard: (id: string) => void;
}

const ROYAL_CARDS = [
  {
    id: 'blessing-crown',
    urduTitle: 'Taj-e-Khushi',
    subtitle: 'Crown of Endless Joy',
    Icon: Crown,
    dua: 'Har subah teri muskaan se chamke, aur har gham tere darwaze se pehle hi laut jaye.',
    wish: 'May laughter find you effortlessly every single day of this new year.',
  },
  {
    id: 'blessing-star',
    urduTitle: 'Sitaara-e-Kamyabi',
    subtitle: 'Star of Fearless Dreams',
    Icon: Star,
    dua: 'Jo khwaab tune chupke se dekhe hain, woh sab is saal haqeeqat ban kar samne aayein.',
    wish: 'May every goal you chase turn into your proudest victory.',
  },
  {
    id: 'blessing-peace',
    urduTitle: 'Chirag-e-Sukoon',
    subtitle: 'Lantern of Deep Peace',
    Icon: Flame,
    dua: 'Duniya ke shor mein bhi tere dil ko hamesha gehra sukoon aur itminaan mile.',
    wish: 'May calm mornings, warm tea, and gentle hearts always surround you.',
  },
  {
    id: 'blessing-bond',
    urduTitle: 'Khazana-e-Dosti',
    subtitle: 'Unbreakable Friendship',
    Icon: Heart,
    dua: 'Waqt badle ya mausam, hamari dosti ka ye mahal hamesha roshan rahega.',
    wish: 'No matter where life travels, you always have a lifelong partner-in-crime.',
  },
  {
    id: 'blessing-journey',
    urduTitle: 'Safar-e-Khwaab',
    subtitle: 'Grand New Adventures',
    Icon: Sparkles,
    dua: 'Naye shehar, nayi kahaniyan aur be-hisaab haseen lamhe tera intezaar kar rahe hain.',
    wish: 'Here is to spontaneous trips, starry nights, and unforgettable stories.',
  },
  {
    id: 'blessing-noor',
    urduTitle: 'Noor-e-Janamdin',
    subtitle: 'Royal Birthday Blessing',
    Icon: Feather,
    dua: 'Khuda kare teri zindagi ka har panna sone ke hurfon mein likha jaye.',
    wish: 'You deserve every ounce of magic this world has to offer, today and always.',
  },
];

export function RoyalBlessingCards({
  recipientName,
  flippedIds,
  onFlipCard,
}: RoyalBlessingCardsProps) {
  const safeName = recipientName.trim() || 'Best Friend';

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#EAB954]">
            SHAHI DARBAAR · 3D BLESSING DECK
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#FFF8EB]">
            Tap Each Royal Card to Flip Your Birthday Blessings
          </h2>
        </div>
        <span className="font-mono-tabular text-xs text-[#EAB954]">
          {flippedIds.length} / {ROYAL_CARDS.length} Revealed (+50 Mohurs each)
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ROYAL_CARDS.map((card) => {
          const flipped = flippedIds.includes(card.id);
          const Icon = card.Icon;
          return (
            <div
              key={card.id}
              style={{ perspective: '1000px' }}
              className="h-[240px] w-full"
            >
              <motion.button
                type="button"
                onClick={() => {
                  soundEngine.playCardFlip();
                  onFlipCard(card.id);
                }}
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                aria-label={
                  flipped
                    ? `${card.urduTitle} blessing revealed`
                    : `Flip ${card.urduTitle} royal blessing card`
                }
                className="relative h-full w-full text-left cursor-pointer"
              >
                {/* FRONT OF 3D CARD: Velvet & Gold Maharaja Emblem */}
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-[#EAB954]/55 bg-gradient-to-b from-[#231433] via-[#150D22] to-[#0E0817] p-5 text-center shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
                >
                  <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#EAB954]/25" />
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#EAB954]/70 bg-[#2C1940] shadow-[0_0_24px_rgba(234,185,84,0.3)]">
                    <Icon className="h-6 w-6 text-[#EAB954]" aria-hidden="true" />
                  </div>
                  <p className="mt-4 font-display text-xl font-semibold text-[#FFF8EB]">
                    {card.urduTitle}
                  </p>
                  <p className="mt-1 text-xs text-[#C6BAD6]">{card.subtitle}</p>
                  <span className="mt-4 font-mono-tabular text-[10px] tracking-[0.2em] text-[#EAB954]">
                    TAP TO FLIP IN 3D
                  </span>
                </div>

                {/* BACK OF 3D CARD: Maharaja Parchment Dua */}
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                  className="parchment-sheet absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#B88424] p-5 text-center shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
                >
                  <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-[#8E1830]">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{card.urduTitle.toUpperCase()}</span>
                  </div>

                  <p className="font-display text-sm italic leading-relaxed text-[#4C230A]">
                    “{card.dua}”
                  </p>

                  <p className="border-t border-[#9E6B1A]/25 pt-2.5 text-xs leading-relaxed text-[#382311]">
                    {card.wish} — <span className="font-semibold">{safeName}</span>
                  </p>
                </div>
              </motion.button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
