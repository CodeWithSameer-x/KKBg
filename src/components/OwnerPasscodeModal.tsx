import { FormEvent, useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { soundEngine } from '../utils/sound';

interface OwnerPasscodeModalProps {
  expectedPin: string;
  onUnlocked: () => void;
  onClose: () => void;
}

export function OwnerPasscodeModal({
  expectedPin,
  onUnlocked,
  onClose,
}: OwnerPasscodeModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = pin.trim();
    const target = (expectedPin || '1736').trim();
    if (cleaned === target) {
      soundEngine.playClueSolved();
      onUnlocked();
    } else {
      soundEngine.playClick();
      setError('Incorrect creator passcode. Access restricted to the gift creator.');
      setPin('');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-lock-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050A14]/85 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E0AD48]/30 bg-[#131E33] p-6 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E0AD48]/15 text-[#E0AD48]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="owner-lock-title" className="font-display text-lg font-semibold text-[#FBF7EF]">
                Creator Control Vault
              </h2>
              <p className="text-xs text-[#9AA6BC]">Owner-only customization access</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close passcode dialog"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9AA6BC] transition-colors hover:bg-white/10 hover:text-[#FBF7EF] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="owner-pin-input" className="block text-xs font-medium text-[#E0AD48]">
              Enter Creator Passcode
            </label>
            <input
              id="owner-pin-input"
              type="password"
              inputMode="numeric"
              autoFocus
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              placeholder="••••"
              className="font-mono-tabular mt-2 min-h-[46px] w-full rounded-lg border border-white/15 bg-[#0B1220] px-4 text-center text-xl tracking-[0.4em] text-[#FBF7EF] placeholder-[#58657D] focus:border-[#E0AD48] focus:outline-none"
            />
            {error && (
              <p role="alert" className="mt-2 text-xs text-[#F28497]">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#E0AD48] px-5 py-2.5 text-sm font-semibold text-[#0B1220] transition-colors hover:bg-[#EBBC5E] cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Unlock Creator Controls
          </button>
        </form>
      </div>
    </div>
  );
}
