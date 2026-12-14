import { AnimatePresence, motion } from 'motion/react';
import { Mail, MailOpen } from 'lucide-react';
import { soundEngine } from '../../utils/sound';

interface OpenWhenEnvelopesProps {
  recipientName: string;
  senderName: string;
  openedIds: string[];
  onOpenEnvelope: (id: string) => void;
}

interface EnvelopeNote {
  id: string;
  prompt: string;
  sealWord: string;
  message: string;
}

const ENVELOPES: EnvelopeNote[] = [
  {
    id: 'env-laugh',
    prompt: 'Open when you need an instant laugh',
    sealWord: 'Giggle',
    message:
      'Remember every single time we promised we would behave like serious adults and lasted approximately four seconds before losing it? Consider this your official reminder that I am always one text away with terrible jokes.',
  },
  {
    id: 'env-2am',
    prompt: 'Open when it is 2 AM and your mind is racing',
    sealWord: 'Calm',
    message:
      'Take one slow deep breath, {name}. You do not have to solve next month tonight. Drink a sip of water, drop your shoulders, and remember how many hard days you have already outlasted with grace.',
  },
  {
    id: 'env-doubt',
    prompt: 'Open when you forget how brilliant you are',
    sealWord: 'Shine',
    message:
      'If you could see yourself for even five minutes through the eyes of the people who love you, you would never doubt your worth again. You bring steadiness, kindness, and rare spark everywhere you go.',
  },
  {
    id: 'env-win',
    prompt: 'Open when you achieve something huge',
    sealWord: 'Cheers',
    message:
      'I KNEW IT! Zero surprise here—just pure, loud, unapologetic pride. Save a seat for me because we are celebrating this win properly with cake and zero modesty.',
  },
  {
    id: 'env-miss',
    prompt: 'Open when you miss hanging out',
    sealWord: 'Close',
    message:
      'Even when schedules get wild or miles get in the way, we pick right back up mid-sentence like zero days passed. Send me a voice note right now—let us plan our next catch-up.',
  },
  {
    id: 'env-rain',
    prompt: 'Open on a quiet, rainy afternoon',
    sealWord: 'Cozy',
    message:
      'Make something warm to drink, wrap up in your softest blanket, and let yourself do absolutely nothing productive for an hour. Rest is part of the treasure too, {name}.',
  },
];

export function OpenWhenEnvelopes({
  recipientName,
  senderName,
  openedIds,
  onOpenEnvelope,
}: OpenWhenEnvelopesProps) {
  const safeName = recipientName.trim() || 'Best Friend';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="text-xs text-[#E0AD48]">Six Wax-Sealed Keepsake Notes</p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#FBF7EF]">
            “Open When...” Secret Envelopes
          </h2>
        </div>
        <span className="font-mono-tabular text-xs text-[#9AA6BC]">
          {openedIds.length} / {ENVELOPES.length} unsealed
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {ENVELOPES.map((env) => {
          const isOpen = openedIds.includes(env.id);
          const body = env.message.replace(/\{name\}/g, safeName);

          return (
            <div
              key={env.id}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#131E33]"
            >
              <AnimatePresence mode="wait">
                {!isOpen ? (
                  <motion.button
                    key="closed"
                    type="button"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    whileHover={{ y: -2 }}
                    onClick={() => {
                      soundEngine.playSealBreak();
                      onOpenEnvelope(env.id);
                    }}
                    className="flex h-full min-h-[220px] w-full flex-col items-center justify-center gap-4 p-6 text-center transition-colors hover:bg-[#192742] cursor-pointer"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D64B65]/50 bg-[#D64B65]/20 text-[#F28497]">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-display text-lg font-medium text-[#FBF7EF]">
                        {env.prompt}
                      </p>
                      <p className="mt-2 text-xs text-[#E0AD48]">
                        Tap to break the “{env.sealWord}” wax seal
                      </p>
                    </div>
                  </motion.button>
                ) : (
                  <motion.article
                    key="open"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="flex h-full min-h-[220px] flex-col justify-between bg-[#FBF7EF] p-6 text-[#1E1915]"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs font-medium text-[#9B2F43]">
                        <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{env.prompt}</span>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#362E27]">{body}</p>
                    </div>
                    <p className="mt-5 border-t border-[#1E1915]/10 pt-3 font-display text-sm italic text-[#8C5E1A]">
                      Always in your corner — {senderName}
                    </p>
                  </motion.article>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
