import { ChangeEvent, FormEvent, useState } from 'react';
import { Check, Copy, RotateCcw, Upload, X } from 'lucide-react';
import { HuntConfig } from '../types/hunt';
import { encodeConfigToHash } from '../data/defaultHunt';
import { soundEngine } from '../utils/sound';

interface CustomizeModalProps {
  config: HuntConfig;
  onSave: (nextConfig: HuntConfig) => void;
  onResetDefaults: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

function toDatetimeLocalValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export function CustomizeModal({
  config,
  onSave,
  onResetDefaults,
  onResetProgress,
  onClose,
}: CustomizeModalProps) {
  const [draft, setDraft] = useState<HuntConfig>(config);
  const [dateInput, setDateInput] = useState(() => toDatetimeLocalValue(config.birthdayTargetIso));
  const [copiedLink, setCopiedLink] = useState(false);

  const handleVideoFileUpload = (index: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setDraft((prev) => {
      const nextVideos = [...prev.videos];
      nextVideos[index] = { ...nextVideos[index], customUrl: objectUrl };
      return { ...prev, videos: nextVideos };
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedDate = dateInput ? new Date(dateInput) : new Date(draft.birthdayTargetIso);
    const cleanedCode = (draft.cryptexCode || 'JOY')
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 3)
      .padEnd(3, 'Y');

    const finalConfig: HuntConfig = {
      ...draft,
      birthdayTargetIso: Number.isNaN(parsedDate.getTime())
        ? draft.birthdayTargetIso
        : parsedDate.toISOString(),
      cryptexCode: cleanedCode,
    };

    soundEngine.playClick();
    onSave(finalConfig);
    onClose();
  };

  const handleCopyShareLink = async () => {
    const encoded = encodeConfigToHash(draft);
    // Always generate a clean player-only gift URL with zero admin query parameters
    const url = `${window.location.origin}${window.location.pathname}#khazana=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      soundEngine.playSparkle();
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050A14]/80 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#131E33] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h2 id="customize-title" className="font-display text-xl font-semibold text-[#FBF7EF]">
              Customize Birthday Khazana
            </h2>
            <p className="text-xs text-[#9AA6BC]">
              Personalize the countdown, clues, letter, and hidden video messages before gifting.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization dialog"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#9AA6BC] transition-colors hover:bg-white/10 hover:text-[#FBF7EF] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          {/* Sender, Owner PIN & Countdown */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="cfg-sender" className="block text-xs font-medium text-[#E0AD48]">
                Your Name (Sender)
              </label>
              <input
                id="cfg-sender"
                type="text"
                value={draft.senderName}
                onChange={(e) => setDraft({ ...draft, senderName: e.target.value })}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#0B1220] px-3.5 text-sm text-[#FBF7EF] focus:border-[#E0AD48] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cfg-pin" className="block text-xs font-medium text-[#E0AD48]">
                Secret Owner PIN
              </label>
              <input
                id="cfg-pin"
                type="text"
                maxLength={8}
                value={draft.ownerPin}
                onChange={(e) => setDraft({ ...draft, ownerPin: e.target.value.trim() })}
                placeholder="1736"
                className="font-mono-tabular mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#0B1220] px-3.5 text-sm text-[#FBF7EF] focus:border-[#E0AD48] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cfg-date" className="block text-xs font-medium text-[#E0AD48]">
                Countdown Target Date
              </label>
              <input
                id="cfg-date"
                type="datetime-local"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                disabled={draft.celebrationLiveNow}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#0B1220] px-3.5 text-sm text-[#FBF7EF] disabled:opacity-45 focus:border-[#E0AD48] focus:outline-none"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 text-sm text-[#D6DCE8]">
            <input
              type="checkbox"
              checked={draft.celebrationLiveNow}
              onChange={(e) => setDraft({ ...draft, celebrationLiveNow: e.target.checked })}
              className="h-4 w-4 accent-[#E0AD48]"
            />
            Show “Birthday Celebration Live” instead of waiting countdown
          </label>

          {/* Riddle & Cryptex */}
          <div className="space-y-4 border-t border-white/10 pt-5">
            <h3 className="font-display text-base font-semibold text-[#FBF7EF]">
              Clue Puzzles
            </h3>

            <div>
              <label htmlFor="cfg-riddle-q" className="block text-xs font-medium text-[#C7D0DF]">
                Clue 01 Riddle Question
              </label>
              <textarea
                id="cfg-riddle-q"
                rows={2}
                value={draft.riddleQuestion}
                onChange={(e) => setDraft({ ...draft, riddleQuestion: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B1220] p-3 text-sm text-[#FBF7EF] focus:border-[#E0AD48] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cfg-riddle-a" className="block text-xs font-medium text-[#C7D0DF]">
                  Clue 01 Secret Answer
                </label>
                <input
                  id="cfg-riddle-a"
                  type="text"
                  value={draft.riddleAnswer}
                  onChange={(e) => setDraft({ ...draft, riddleAnswer: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#0B1220] px-3.5 text-sm text-[#FBF7EF] focus:border-[#E0AD48] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="cfg-cryptex" className="block text-xs font-medium text-[#C7D0DF]">
                  Clue 03 Brass Cryptex (3 Letters)
                </label>
                <input
                  id="cfg-cryptex"
                  type="text"
                  maxLength={3}
                  value={draft.cryptexCode}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      cryptexCode: e.target.value.toUpperCase().replace(/[^A-Z]/g, ''),
                    })
                  }
                  className="font-mono-tabular mt-1.5 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#0B1220] px-3.5 text-sm uppercase tracking-widest text-[#E0AD48] focus:border-[#E0AD48] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Special Finale Video alongside 3D Royal Farmaan (Google Drive / YouTube / MP4) */}
          <div className="space-y-3 border-t border-white/10 pt-5">
            <div>
              <label htmlFor="cfg-finale-video" className="block text-xs font-medium text-[#E0AD48]">
                Grand Finale Special Video (Google Drive Share Link, YouTube, or MP4)
              </label>
              <p className="mt-0.5 text-xs text-[#9AA6BC]">
                Paste any public Google Drive link (e.g. drive.google.com/file/d/.../view) — it will
                automatically extract and play right alongside the 3D Royal Farmaan when the Khazana
                opens.
              </p>
              <input
                id="cfg-finale-video"
                type="text"
                value={draft.finaleVideoUrl}
                onChange={(e) => setDraft({ ...draft, finaleVideoUrl: e.target.value })}
                placeholder="https://drive.google.com/file/d/YOUR_FILE_ID/view?usp=sharing"
                className="mt-2 min-h-[42px] w-full rounded-lg border border-white/15 bg-[#0B1220] px-3.5 text-xs text-[#FBF7EF] placeholder-[#717F96] focus:border-[#E0AD48] focus:outline-none"
              />
            </div>
          </div>

          {/* Hidden Video Messages */}
          <div className="space-y-4 border-t border-white/10 pt-5">
            <div>
              <h3 className="font-display text-base font-semibold text-[#FBF7EF]">
                Hidden Video Messages
              </h3>
              <p className="mt-0.5 text-xs text-[#9AA6BC]">
                Paste a YouTube link, direct MP4 URL, or upload a local video file. Leave blank to
                play the built-in animated Keepsake Film Reel.
              </p>
            </div>

            <div className="space-y-3">
              {draft.videos.map((video, idx) => (
                <div
                  key={video.id}
                  className="rounded-xl border border-white/10 bg-[#0F192B] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#E0AD48]">
                      Clue 0{video.clueId} · {video.title}
                    </span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#C7D0DF] hover:text-[#FBF7EF]">
                      <Upload className="h-3.5 w-3.5 text-[#E0AD48]" aria-hidden="true" />
                      Upload Video File
                      <input
                        type="file"
                        accept="video/*"
                        onChange={(e) => handleVideoFileUpload(idx, e)}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={video.customUrl}
                    onChange={(e) => {
                      const nextVideos = [...draft.videos];
                      nextVideos[idx] = { ...nextVideos[idx], customUrl: e.target.value };
                      setDraft({ ...draft, videos: nextVideos });
                    }}
                    placeholder="https://youtube.com/watch?v=... or direct .mp4 URL (blank = Keepsake Reel)"
                    className="mt-2 min-h-[40px] w-full rounded-lg border border-white/12 bg-[#0B1220] px-3 text-xs text-[#FBF7EF] placeholder-[#717F96] focus:border-[#E0AD48] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Personal Time Capsule Letter & Featured Shayari */}
          <div className="space-y-4 border-t border-white/10 pt-5">
            <div>
              <label htmlFor="cfg-shayari" className="block text-xs font-medium text-[#E0AD48]">
                Featured Hindi / Urdu Birthday Shayari (Use {'{name}'} to insert her name)
              </label>
              <textarea
                id="cfg-shayari"
                rows={4}
                value={draft.customShayari}
                onChange={(e) => setDraft({ ...draft, customShayari: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B1220] p-3.5 text-sm leading-relaxed text-[#FBF7EF] focus:border-[#E0AD48] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cfg-letter" className="block text-xs font-medium text-[#E0AD48]">
                Clue 05 Personal Time-Capsule Letter (Use {'{name}'} to insert her name)
              </label>
              <textarea
                id="cfg-letter"
                rows={5}
                value={draft.personalLetter}
                onChange={(e) => setDraft({ ...draft, personalLetter: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B1220] p-3.5 text-sm leading-relaxed text-[#FBF7EF] focus:border-[#E0AD48] focus:outline-none"
              />
            </div>
          </div>

          {/* Footer Actions inside Form */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 px-3.5 py-2 text-xs font-medium text-[#FBF7EF] transition-colors hover:border-[#E0AD48] whitespace-nowrap cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#E0AD48]" aria-hidden="true" />
                    Share Link Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#E0AD48]" aria-hidden="true" />
                    Copy Share Link
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onResetProgress();
                  onClose();
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs text-[#9AA6BC] transition-colors hover:text-[#FBF7EF] whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Progress
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onResetDefaults();
                  onClose();
                }}
                className="inline-flex min-h-[40px] items-center px-3 py-2 text-xs text-[#9AA6BC] transition-colors hover:text-[#F28497] whitespace-nowrap cursor-pointer"
              >
                Restore Defaults
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] rounded-lg px-4 py-2 text-xs font-medium text-[#C7D0DF] hover:text-[#FBF7EF] whitespace-nowrap cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-lg bg-[#E0AD48] px-5 py-2 text-xs font-semibold text-[#0B1220] transition-colors hover:bg-[#EBBC5E] whitespace-nowrap cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
