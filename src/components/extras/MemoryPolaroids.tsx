import { ChangeEvent, useState } from 'react';
import { motion } from 'motion/react';
import { Camera, RotateCw, Upload } from 'lucide-react';
import { HUNT_IMAGES } from '../../data/defaultHunt';
import { soundEngine } from '../../utils/sound';

interface MemoryPolaroidsProps {
  recipientName: string;
  senderName: string;
  canEdit?: boolean;
}

interface PolaroidItem {
  id: string;
  image: string;
  caption: string;
  dateLabel: string;
  backNote: string;
}

export function MemoryPolaroids({
  recipientName,
  senderName,
  canEdit = false,
}: MemoryPolaroidsProps) {
  const safeName = recipientName.trim() || 'Best Friend';

  const [cards, setCards] = useState<PolaroidItem[]>([
    {
      id: 'pol-1',
      image: HUNT_IMAGES.keepsakePostcard,
      caption: 'Candlelight & Cake Moments',
      dateLabel: 'Keepsake 01',
      backNote: `Here is to every birthday candle you blow out, ${safeName}—and every quiet dream you whisper before the smoke curls up.`,
    },
    {
      id: 'pol-2',
      image: HUNT_IMAGES.lanternChamber,
      caption: 'Late-Night Conversations',
      dateLabel: 'Keepsake 02',
      backNote:
        'Some of my favorite hours in life were simply talking about everything and nothing until way past midnight.',
    },
    {
      id: 'pol-3',
      image: HUNT_IMAGES.treasureMap,
      caption: 'Every Adventure Ahead',
      dateLabel: 'Keepsake 03',
      backNote:
        'Wherever the compass points next year—new places, new goals, spontaneous plans—I am cheering from the front row.',
    },
    {
      id: 'pol-4',
      image: HUNT_IMAGES.grandVault,
      caption: 'Rare as Gold',
      dateLabel: 'Keepsake 04',
      backNote: `Real friendship is the rarest khazana in the world. Thank you for being mine. — ${senderName}`,
    },
  ]);

  const [flippedIds, setFlippedIds] = useState<string[]>([]);

  const toggleFlip = (id: string) => {
    soundEngine.playClick();
    setFlippedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    soundEngine.playSparkle();
    setCards((prev) => [
      {
        id: `pol-custom-${Date.now()}`,
        image: url,
        caption: `Birthday Memory with ${safeName}`,
        dateLabel: 'Added Today',
        backNote: `A fresh birthday moment captured and tucked safely into ${safeName}’s Khazana scrapbook.`,
      },
      ...prev,
    ]);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#E0AD48]">Flip Any Polaroid to Read the Back</p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#FBF7EF]">
            Keepsake Polaroid Wall
          </h2>
        </div>

        {canEdit && (
          <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#E0AD48]/45 bg-[#131E33] px-4 py-2 text-xs font-semibold text-[#FBF7EF] transition-colors hover:border-[#E0AD48] hover:text-[#E0AD48] whitespace-nowrap">
            <Upload className="h-3.5 w-3.5 text-[#E0AD48]" aria-hidden="true" />
            Add a Photo Memory
            <input
              type="file"
              accept="image/*"
              onChange={handleAddPhoto}
              className="sr-only"
            />
          </label>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card, idx) => {
          const isFlipped = flippedIds.includes(card.id);
          const slightTilt = idx % 2 === 0 ? -1.2 : 1.2;

          return (
            <motion.button
              key={card.id}
              type="button"
              onClick={() => toggleFlip(card.id)}
              whileHover={{ y: -4, rotate: 0 }}
              style={{ rotate: `${slightTilt}deg` }}
              aria-label={isFlipped ? `Show front of ${card.caption}` : `Flip ${card.caption} to read back note`}
              className="group flex min-h-[310px] flex-col justify-between rounded-xl bg-[#FBF7EF] p-3.5 pb-5 text-left text-[#1E1915] shadow-xl transition-shadow hover:shadow-2xl cursor-pointer"
            >
              {!isFlipped ? (
                <>
                  <div className="relative aspect-square w-full overflow-hidden rounded-md bg-[#131E33]">
                    <img
                      src={card.image}
                      alt={card.caption}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-3.5 flex items-end justify-between gap-2">
                    <div>
                      <p className="font-display text-base font-semibold leading-snug text-[#1E1915]">
                        {card.caption}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#786A5D]">{card.dateLabel}</p>
                    </div>
                    <RotateCw
                      className="h-4 w-4 shrink-0 text-[#8C5E1A] opacity-70 transition-transform group-hover:rotate-45"
                      aria-hidden="true"
                    />
                  </div>
                </>
              ) : (
                <div className="flex h-full flex-col justify-between rounded-md border border-[#1E1915]/10 bg-[#F6EFE0] p-4">
                  <div className="flex items-center justify-between text-[11px] text-[#8C5E1A]">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      Back of Polaroid
                    </span>
                    <span>{card.dateLabel}</span>
                  </div>
                  <p className="my-4 font-display text-base leading-relaxed text-[#2C241E]">
                    “{card.backNote}”
                  </p>
                  <span className="text-[11px] text-[#786A5D]">Tap to flip back</span>
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
