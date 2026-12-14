import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { Feather, KeyRound } from 'lucide-react';
import { HuntConfig } from '../types/hunt';
import { HUNT_IMAGES } from '../data/defaultHunt';
import { CountdownTimer } from './CountdownTimer';
import { soundEngine } from '../utils/sound';

interface GatewayViewProps {
  config: HuntConfig;
  initialName: string;
  onStartHunt: (name: string) => void;
}

export function GatewayView({ config, initialName, onStartHunt }: GatewayViewProps) {
  const [nameInput, setNameInput] = useState(initialName || config.defaultFriendName);
  const [error, setError] = useState('');
  const [bgFailed, setBgFailed] = useState(false);
  const [envelopeFailed, setEnvelopeFailed] = useState(false);
  const [cracking, setCracking] = useState(false);

  const handleBreakSeal = (e: FormEvent) => {
    e.preventDefault();
    if (cracking) return;

    const cleaned = nameInput.trim();
    if (!cleaned) {
      setError('Apna naam likho taaki ye shahi mohar khul sake.');
      soundEngine.playClick();
      return;
    }

    setError('');
    setCracking(true);
    soundEngine.playSealBreak();

    window.setTimeout(() => {
      onStartHunt(cleaned);
    }, 260);
  };

  return (
    <section className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-clip px-3 py-6 sm:px-6 sm:py-10">
      {/* Subtle Candlelit Royal Palace Silhouette layered gently over the live 3D WebGL world */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {!bgFailed && (
          <img
            src={HUNT_IMAGES.palaceGateway}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="h-full w-full object-cover object-center opacity-28 scale-[1.02]"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, rgba(7,5,14,0.18) 0%, rgba(7,5,14,0.58) 65%, rgba(7,5,14,0.88) 100%)',
          }}
        />
      </div>

      {/* Main Focal Anchor: Centered Royal Invitation Stage */}
      <div className="relative z-20 mx-auto flex w-full max-w-5xl flex-col items-center">
        {/* Quiet top editorial whisper + live countdown */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center"
        >
          <p className="text-[11px] font-medium tracking-[0.16em] text-[#EAB954] sm:text-xs">
            KKBG · The Forbidden Royal Vault · 3D Mystery Adventure
          </p>
          <h1 className="mx-auto mt-2.5 max-w-3xl font-display text-3xl font-semibold leading-[1.12] tracking-tight text-[#FFF8EB] sm:mt-3 sm:text-5xl lg:text-6xl">
            Kya tum is Shahi Khazane ka raaz khol sakte ho?
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-[#D8CDE3] sm:mt-4 sm:text-base">
            Twelve sealed palace chambers across three thrilling acts guard an ancient locked 3D
            vault. Cross trap bridges, bounce sunbeam lasers, escape the labyrinth, and forge all
            nine uniquely named golden keys.
          </p>
        </motion.div>

        {/* Wax-Sealed Royal Decree Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 grid w-full grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-[#EAB954]/35 bg-[#120D1E]/92 shadow-[0_30px_90px_rgba(0,0,0,0.75)] sm:mt-8 lg:grid-cols-12"
        >
          {/* Left: Macro Royal Crimson Wax-Sealed Envelope Visual */}
          <div className="relative min-h-[200px] overflow-hidden bg-[#120D1B] sm:min-h-[250px] lg:col-span-5">
            {!envelopeFailed ? (
              <img
                src={HUNT_IMAGES.royalEnvelope}
                alt="Handmade ivory parchment envelope sealed with a crimson wax key emblem beside rose petals and a brass compass"
                referrerPolicy="no-referrer"
                onError={() => setEnvelopeFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[250px] flex-col items-center justify-center bg-gradient-to-br from-[#231730] to-[#0E0A16] p-8">
                <KeyRound className="h-10 w-10 text-[#EAB954]" aria-hidden="true" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#140F1E] via-[#140F1E]/25 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#140F1E]/20 lg:to-[#140F1E]" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <div className="flex items-center gap-2 text-xs text-[#EAB954]">
                <Feather className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dastaan-e-Khazana</span>
              </div>
              <p className="mt-1.5 font-display text-sm italic leading-relaxed text-[#F8EED8]">
                “Har band darwaze ke peeche ek gehra raaz chhupa hai,
                <br />
                Jo nau chaabiyan jod le, wahi is khazane ka haqdaar likha hai.”
              </p>
            </div>
          </div>

          {/* Right: Countdown + Antique Parchment Name Signature + Interactive Crimson Wax Seal */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <CountdownTimer
              targetIso={config.birthdayTargetIso}
              celebrationLiveNow={config.celebrationLiveNow}
              label="Royal Vault Eclipse Timer"
            />

            <form onSubmit={handleBreakSeal} className="mt-6 space-y-5">
              <div className="parchment-sheet rounded-xl p-5 sm:p-6">
                <label
                  htmlFor="friend-name-input"
                  className="block text-xs font-semibold tracking-wide text-[#8C5E1A]"
                >
                  Enter Your Seeker Name on the Royal Ledger
                </label>
                <input
                  id="friend-name-input"
                  type="text"
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your name to begin..."
                  autoComplete="given-name"
                  className="mt-2 min-h-[46px] w-full border-b-2 border-[#B88424]/45 bg-transparent pb-2 font-display text-2xl font-medium text-[#201710] placeholder-[#9E8B73] transition-colors focus:border-[#9B2F43] focus:outline-none"
                />
                <p className="mt-2.5 text-xs text-[#6B5843]">
                  The palace locks only answer to the seeker whose name is inscribed above.
                </p>
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-[#F48BA0]">
                  {error}
                </p>
              )}

              {/* Tactile Interactive Crimson Wax Seal CTA */}
              <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                <p className="text-xs leading-relaxed text-[#BEB3CC]">
                  Tap the crimson wax seal to break it open &amp; enter Level 01.
                </p>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  disabled={cracking}
                  className="group relative inline-flex min-h-[54px] items-center gap-3 rounded-full border border-[#F5CC7A]/55 bg-gradient-to-b from-[#C83B57] via-[#A72842] to-[#7D1A2F] px-6 py-2.5 text-sm font-semibold text-[#FFF8EB] shadow-[0_12px_34px_rgba(200,59,87,0.45)] transition-shadow hover:shadow-[0_14px_42px_rgba(234,185,84,0.42)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F5CC7A]/60 bg-[#6A1527]/70 text-[#F5CC7A] transition-transform group-hover:rotate-12">
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>Break Wax Seal &amp; Play</span>
                </motion.button>
              </div>
            </form>
          </div>
        </motion.div>

        {/* Quiet 1-line expedition hint — clean unboxed metadata */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#A99DBB]">
          <span>12 Adventure Levels</span>
          <span aria-hidden="true">·</span>
          <span>9 Unique Legendary Keys</span>
          <span aria-hidden="true">·</span>
          <span>3D Royal Vault Finale</span>
          <span aria-hidden="true">·</span>
          <span>Sound Recommended</span>
        </div>
      </div>
    </section>
  );
}
