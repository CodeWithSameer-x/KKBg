import { PointerEvent as ReactPointerEvent, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Crown, Download, Feather, Sparkles } from 'lucide-react';
import { soundEngine } from '../utils/sound';

export interface FarmaanLine {
  text: string;
  kind: 'headline' | 'shayari' | 'body';
}

interface Royal3DFarmaanScrollProps {
  recipientName: string;
  senderName: string;
  lines: FarmaanLine[];
  revealedCount?: number; // If omitted, reveals all lines immediately
  onStampCelebration?: () => void;
  footerSlot?: React.ReactNode;
}

export function Royal3DFarmaanScroll({
  recipientName,
  senderName,
  lines,
  revealedCount,
  onStampCelebration,
  footerSlot,
}: Royal3DFarmaanScrollProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sheenX: 50, sheenY: 30 });
  const [sealStamped, setSealStamped] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const displayName = recipientName.trim() || 'Best Friend';
  const visibleLimit = revealedCount === undefined ? lines.length : revealedCount;

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTilt({
      rx: -ny * 7.5,
      ry: nx * 9.5,
      sheenX: Math.round((nx + 0.5) * 100),
      sheenY: Math.round((ny + 0.5) * 100),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, sheenX: 50, sheenY: 30 });
  };

  const handleStampSeal = () => {
    setSealStamped(true);
    soundEngine.playWaxStamp();
    onStampCelebration?.();
  };

  // Export the Maharaja Shahi Farmaan as a high-resolution PNG keepsake card
  const handleDownloadFarmaan = () => {
    try {
      setDownloading(true);
      soundEngine.playSparkle();

      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1480;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Deep velvet frame
      ctx.fillStyle = '#120B1C';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Aged Maharaja parchment sheet
      const pGrad = ctx.createLinearGradient(0, 80, 0, 1400);
      pGrad.addColorStop(0, '#F5E4BE');
      pGrad.addColorStop(0.5, '#FBF1DA');
      pGrad.addColorStop(1, '#E6CA94');
      ctx.fillStyle = pGrad;
      ctx.fillRect(72, 90, 936, 1300);

      // Double gold imperial borders
      ctx.strokeStyle = '#9C6818';
      ctx.lineWidth = 8;
      ctx.strokeRect(94, 112, 892, 1256);
      ctx.strokeStyle = '#C99636';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(110, 128, 860, 1224);

      // Carved top & bottom golden rollers
      const rollerGrad = ctx.createLinearGradient(0, 46, 0, 110);
      rollerGrad.addColorStop(0, '#FFF1BA');
      rollerGrad.addColorStop(0.45, '#D49A2E');
      rollerGrad.addColorStop(1, '#6B4208');
      ctx.fillStyle = rollerGrad;
      ctx.fillRect(34, 52, 1012, 54);
      ctx.fillRect(34, 1372, 1012, 54);

      // Header text
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8A1F34';
      ctx.font = 'bold 24px Georgia, serif';
      ctx.fillText('✦  BA-HUKM-E-DIL · SHAHI JANAMDIN FARMAAN  ✦', 540, 215);

      ctx.fillStyle = '#2A1808';
      ctx.font = 'bold 54px Georgia, serif';
      ctx.fillText(`Happy Birthday, ${displayName}!`, 540, 298);

      // Wrap lines cleanly
      let cursorY = 390;
      const drawWrapped = (text: string, font: string, color: string, lineH: number, maxW: number) => {
        ctx.font = font;
        ctx.fillStyle = color;
        const paragraphs = text.split('\n');
        for (const para of paragraphs) {
          const words = para.split(' ');
          let line = '';
          for (const w of words) {
            const test = line ? `${line} ${w}` : w;
            if (ctx.measureText(test).width > maxW && line) {
              ctx.fillText(line, 540, cursorY);
              cursorY += lineH;
              line = w;
            } else {
              line = test;
            }
          }
          if (line) {
            ctx.fillText(line, 540, cursorY);
            cursorY += lineH;
          }
        }
        cursorY += 20;
      };

      for (const item of lines) {
        if (item.kind === 'headline') continue;
        if (cursorY > 1170) break;
        if (item.kind === 'shayari') {
          drawWrapped(`“${item.text}”`, 'italic 30px Georgia, serif', '#783B12', 44, 760);
        } else {
          drawWrapped(item.text, '26px Georgia, serif', '#342314', 40, 770);
        }
      }

      // Royal Signature & Crimson Wax Seal
      ctx.fillStyle = '#8A1F34';
      ctx.font = 'bold 22px Georgia, serif';
      ctx.fillText('BEST WISHES FROM', 460, 1236);
      ctx.fillStyle = '#5E350B';
      ctx.font = 'italic bold 40px Georgia, serif';
      ctx.fillText(senderName || 'Mohammad Sameer', 460, 1284);

      ctx.beginPath();
      ctx.arc(870, 1255, 58, 0, Math.PI * 2);
      ctx.fillStyle = '#9E1B32';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#EAB954';
      ctx.stroke();
      ctx.fillStyle = '#FFE7A3';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.fillText('SHAHI', 870, 1252);
      ctx.fillText('MOHAR', 870, 1274);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `Shahi-Farmaan-${displayName.replace(/\s+/g, '-')}.png`;
      a.click();
    } finally {
      window.setTimeout(() => setDownloading(false), 600);
    }
  };

  return (
    <div
      style={{ perspective: '1300px' }}
      className="mx-auto w-full max-w-2xl px-1 sm:px-2"
    >
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        animate={{
          rotateX: tilt.rx,
          rotateY: tilt.ry,
        }}
        transition={{ type: 'spring', stiffness: 180, damping: 20 }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative"
      >
        {/* TOP 3D CARVED MAHARAJA GOLD ROLLER WITH FINIAL KNOBS & SWAYING SILK TASSELS */}
        <div
          style={{ transform: 'translateZ(26px)' }}
          className="relative z-30 mx-auto flex h-10 w-[104%] -translate-x-[2%] items-center justify-between"
        >
          {/* Left Carved Brass Lotus Knob + Crimson Silk Tassel */}
          <div className="relative flex items-center">
            <div className="h-9 w-7 rounded-l-full border-2 border-[#6B4209] bg-gradient-to-b from-[#FFF3C0] via-[#D89D32] to-[#633C06] shadow-[0_6px_16px_rgba(0,0,0,0.75)]" />
            <div className="h-10 w-3 rounded-sm border-y-2 border-[#7C4E0E] bg-gradient-to-b from-[#FFDE8A] via-[#B47818] to-[#563305]" />
            {/* Swaying Royal Crimson Tassel */}
            <motion.div
              aria-hidden="true"
              animate={{ rotate: [-4, 4, -4] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: 'top center' }}
              className="pointer-events-none absolute left-2 top-8 flex flex-col items-center"
            >
              <div className="h-5 w-0.5 bg-[#EAB954]" />
              <div className="h-2.5 w-2.5 rounded-full bg-[#EAB954] shadow-md" />
              <div className="h-8 w-3 rounded-b-full bg-gradient-to-b from-[#C82342] via-[#96162E] to-[#580B1A] shadow-lg" />
            </motion.div>
          </div>

          {/* Cylindrical Embossed Gold Scroll Bar */}
          <div className="relative flex h-8 flex-1 items-center justify-center border-y-2 border-[#6B4209] bg-gradient-to-b from-[#FFF4C4] via-[#DCA237] via-50% to-[#694008] shadow-[0_10px_24px_rgba(0,0,0,0.65)]">
            <div className="h-5 w-24 rounded-full border border-[#FFF2BE]/60 bg-gradient-to-r from-[#8E1830] via-[#C82546] to-[#8E1830] flex items-center justify-center">
              <Crown className="h-3.5 w-3.5 text-[#FFE79E]" aria-hidden="true" />
            </div>
          </div>

          {/* Right Carved Brass Lotus Knob + Crimson Silk Tassel */}
          <div className="relative flex items-center">
            <div className="h-10 w-3 rounded-sm border-y-2 border-[#7C4E0E] bg-gradient-to-b from-[#FFDE8A] via-[#B47818] to-[#563305]" />
            <div className="h-9 w-7 rounded-r-full border-2 border-[#6B4209] bg-gradient-to-b from-[#FFF3C0] via-[#D89D32] to-[#633C06] shadow-[0_6px_16px_rgba(0,0,0,0.75)]" />
            <motion.div
              aria-hidden="true"
              animate={{ rotate: [4, -4, 4] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: 'top center' }}
              className="pointer-events-none absolute right-2 top-8 flex flex-col items-center"
            >
              <div className="h-5 w-0.5 bg-[#EAB954]" />
              <div className="h-2.5 w-2.5 rounded-full bg-[#EAB954] shadow-md" />
              <div className="h-8 w-3 rounded-b-full bg-gradient-to-b from-[#C82342] via-[#96162E] to-[#580B1A] shadow-lg" />
            </motion.div>
          </div>
        </div>

        {/* 3D UNROLLING ROYAL MAHARAJA PARCHMENT BODY */}
        <motion.div
          initial={{ scaleY: 0.08, opacity: 0.7 }}
          animate={{ scaleY: 1, opacity: 1 }}
          transition={{ duration: 1.05, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          style={{ originY: 0, transformStyle: 'preserve-3d' }}
          className="relative -my-1.5 overflow-hidden border-x-[6px] border-[#9E6B1A] bg-gradient-to-b from-[#EBD4A5] via-[#FAF0D7] via-45% to-[#E5C68E] px-5 py-8 text-[#24160A] shadow-[0_32px_90px_rgba(0,0,0,0.82)] sm:px-10 sm:py-10"
        >
          {/* Dynamic 3D Specular Gold Light Sheen following pointer tilt */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle at ${tilt.sheenX}% ${tilt.sheenY}%, rgba(255,250,224,0.58) 0%, rgba(234,185,84,0.12) 38%, rgba(82,45,10,0.14) 100%)`,
            }}
          />

          {/* Top & Bottom Cylindrical Curl Depth Shadows beneath the 3D Rollers */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-[#4A2B09]/45 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#4A2B09]/45 to-transparent"
          />

          {/* Ornate Mughal-Rajput Gold Foil Filigree Inner Arch Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-lg border-2 border-[#B37C20]/65"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[18px] rounded-md border border-[#8E1C34]/35"
          />

          {/* Four Royal Corner Gold Rosettes */}
          {[
            'left-2.5 top-2.5',
            'right-2.5 top-2.5',
            'left-2.5 bottom-2.5',
            'right-2.5 bottom-2.5',
          ].map((pos) => (
            <span
              key={pos}
              aria-hidden="true"
              className={`pointer-events-none absolute ${pos} flex h-5 w-5 items-center justify-center rounded-full border border-[#8C5B10] bg-gradient-to-br from-[#FFF1BA] to-[#B57B1B] text-[9px] text-[#7D182C] shadow`}
            >
              ✦
            </span>
          ))}

          {/* INNER CONTENT ELEVATED IN 3D Z-SPACE */}
          <div style={{ transform: 'translateZ(18px)' }} className="relative z-10 text-center">
            {/* Maharaja Crown & Mughal Crest SVG */}
            <div className="mx-auto flex flex-col items-center">
              <svg
                viewBox="0 0 180 56"
                className="h-12 w-40 drop-shadow-[0_4px_8px_rgba(120,70,12,0.35)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="maharajaGold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFF0B0" />
                    <stop offset="50%" stopColor="#CC8E24" />
                    <stop offset="100%" stopColor="#7C4E0A" />
                  </linearGradient>
                </defs>
                {/* Decorative Mughal Arch Wing Flourishes */}
                <path
                  d="M12 42 Q44 38 64 26 Q78 16 90 10 Q102 16 116 26 Q136 38 168 42"
                  fill="none"
                  stroke="url(#maharajaGold)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                {/* Imperial Crown */}
                <path
                  d="M66 40 L72 20 L83 31 L90 14 L97 31 L108 20 L114 40 Z"
                  fill="url(#maharajaGold)"
                  stroke="#6A3F06"
                  strokeWidth="1.5"
                />
                <circle cx="90" cy="12" r="3.5" fill="#B51D3B" />
                <circle cx="72" cy="18" r="2.6" fill="#B51D3B" />
                <circle cx="108" cy="18" r="2.6" fill="#B51D3B" />
                <rect x="65" y="40" width="50" height="6" rx="3" fill="#8E1830" stroke="#CC8E24" strokeWidth="1.4" />
              </svg>

              <p className="mt-1 font-mono-tabular text-[10px] font-bold tracking-[0.26em] text-[#8E1830] sm:text-[11px]">
                BA-HUKM-E-DIL · SHAHI JANAMDIN FARMAAN
              </p>
              <div className="mt-2 h-px w-44 bg-gradient-to-r from-transparent via-[#9E6B1A] to-transparent" />
            </div>

            {/* Royal Decree Wishes & Urdu Shayari */}
            <div className="mt-5 space-y-4">
              {lines.map((item, idx) => {
                const isShown = idx < visibleLimit;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={isShown ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {item.kind === 'headline' ? (
                      <h2 className="font-display text-2xl font-bold tracking-tight text-[#2B1508] sm:text-4xl">
                        {item.text}
                      </h2>
                    ) : item.kind === 'shayari' ? (
                      <blockquote className="mx-auto max-w-lg rounded-xl border-2 border-[#B37C20]/45 bg-[#F4E3BC]/75 px-4 py-3.5 shadow-inner sm:px-6">
                        <div className="mb-1.5 flex items-center justify-center gap-1.5 text-[10px] font-bold tracking-[0.2em] text-[#8E1830]">
                          <Feather className="h-3 w-3" aria-hidden="true" />
                          <span>DARBAAR-E-DOSTI SHAYARI</span>
                        </div>
                        <p className="whitespace-pre-line font-display text-base italic leading-relaxed text-[#4E230B] sm:text-lg">
                          “{item.text}”
                        </p>
                      </blockquote>
                    ) : (
                      <p className="mx-auto max-w-lg text-sm leading-relaxed text-[#382311] sm:text-[15px]">
                        {item.text}
                      </p>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Royal Signature + Interactive 3D Embossed Crimson Wax Seal (Shahi Mohar) */}
            <div className="mt-7 flex flex-col items-center justify-between gap-5 border-t border-[#9E6B1A]/35 pt-6 sm:flex-row sm:px-4">
              <div className="text-center sm:text-left">
                <p className="font-mono-tabular text-[10px] font-bold tracking-[0.22em] text-[#8E1830]">
                  BEST WISHES FROM
                </p>
                <p className="mt-1 font-display text-2xl italic font-bold text-[#5E350B] sm:text-[26px]">
                  {senderName || 'Mohammad Sameer'}
                </p>
                <button
                  type="button"
                  onClick={handleDownloadFarmaan}
                  disabled={downloading}
                  className="mt-2.5 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#8E5B12]/45 bg-[#EBD3A2]/80 px-3 py-1.5 text-xs font-semibold text-[#3C220A] transition-colors hover:bg-[#DFC080] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {downloading ? 'Saving Farmaan...' : 'Download Royal Farmaan'}
                </button>
              </div>

              {/* Interactive 3D Embossed Wax Seal Button */}
              <motion.button
                type="button"
                onClick={handleStampSeal}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.92 }}
                aria-label="Tap to stamp the Royal Shahi Mohar wax seal"
                className="group relative flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full border-4 border-[#D69A32] bg-gradient-to-br from-[#CC2244] via-[#95122D] to-[#5E0819] text-[#FFE8A3] shadow-[0_10px_26px_rgba(110,12,30,0.55),inset_0_3px_10px_rgba(255,210,140,0.45)] cursor-pointer"
              >
                {sealStamped && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 0.8, opacity: 0.9 }}
                    animate={{ scale: 1.65, opacity: 0 }}
                    transition={{ duration: 0.85, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#EAB954]"
                  />
                )}
                <Crown className="h-5 w-5 text-[#FFE79B]" aria-hidden="true" />
                <span className="mt-0.5 font-mono-tabular text-[9px] font-bold tracking-[0.14em]">
                  {sealStamped ? 'SHAHI SEALED' : 'TAP MOHAR'}
                </span>
                <span className="mt-0.5 text-[8px] opacity-85">
                  {sealStamped ? '✦ Ashirwad ✦' : 'Royal Stamp'}
                </span>
              </motion.button>
            </div>

            {sealStamped && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#8E1830]/12 px-3.5 py-1 text-xs font-semibold text-[#8E1830]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Shahi Mohar Stamped — Long Live Queen {displayName}!
              </motion.p>
            )}

            {/* Optional Action Footer (Explore Vault / Manual New Game Reset) */}
            {footerSlot && <div className="mt-6">{footerSlot}</div>}
          </div>
        </motion.div>

        {/* BOTTOM 3D CARVED MAHARAJA GOLD ROLLER */}
        <div
          style={{ transform: 'translateZ(26px)' }}
          className="relative z-30 mx-auto flex h-9 w-[104%] -translate-x-[2%] items-center justify-between"
        >
          <div className="flex items-center">
            <div className="h-8 w-6 rounded-l-full border-2 border-[#6B4209] bg-gradient-to-b from-[#FFF3C0] via-[#D89D32] to-[#633C06] shadow-lg" />
            <div className="h-9 w-2.5 rounded-sm border-y-2 border-[#7C4E0E] bg-gradient-to-b from-[#FFDE8A] via-[#B47818] to-[#563305]" />
          </div>
          <div className="h-7 flex-1 border-y-2 border-[#6B4209] bg-gradient-to-b from-[#FFF4C4] via-[#DCA237] to-[#694008] shadow-[0_12px_28px_rgba(0,0,0,0.75)]" />
          <div className="flex items-center">
            <div className="h-9 w-2.5 rounded-sm border-y-2 border-[#7C4E0E] bg-gradient-to-b from-[#FFDE8A] via-[#B47818] to-[#563305]" />
            <div className="h-8 w-6 rounded-r-full border-2 border-[#6B4209] bg-gradient-to-b from-[#FFF3C0] via-[#D89D32] to-[#633C06] shadow-lg" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
