import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  targetIso: string;
  celebrationLiveNow: boolean;
  label?: string;
  compact?: boolean;
}

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  completed: boolean;
}

function getTimeParts(targetIso: string): TimeParts {
  const targetMs = new Date(targetIso).getTime();
  const diff = targetMs - Date.now();
  if (Number.isNaN(targetMs) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, completed: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, completed: false };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function CountdownTimer({
  targetIso,
  celebrationLiveNow,
  label = 'Royal Vault Eclipse Countdown',
  compact = false,
}: CountdownTimerProps) {
  const [parts, setParts] = useState<TimeParts>(() => getTimeParts(targetIso));

  useEffect(() => {
    setParts(getTimeParts(targetIso));
    const timer = window.setInterval(() => {
      setParts(getTimeParts(targetIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetIso]);

  const isLive = celebrationLiveNow || parts.completed;

  if (compact) {
    return (
      <div className="flex items-center gap-2 text-xs text-[#D6CBE3]">
        <Clock className="h-3.5 w-3.5 shrink-0 text-[#EAB954]" aria-hidden="true" />
        {isLive ? (
          <span className="font-medium text-[#FFF8EB]">Vault Gates Open</span>
        ) : (
          <span className="font-mono-tabular text-[#FFF8EB]">
            {parts.days > 0 ? `${parts.days}d ` : ''}
            {pad2(parts.hours)}:{pad2(parts.minutes)}:{pad2(parts.seconds)}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="border-y border-[#EAB954]/20 py-4">
      <div className="mb-3 flex items-center justify-between gap-4 text-xs text-[#BEB3CC]">
        <span>{label}</span>
        <span className="text-[#EAB954]">{isLive ? 'Vault unlocked' : 'Live timer'}</span>
      </div>

      {isLive ? (
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="font-display text-2xl font-semibold text-[#EAB954]">
            The Royal Palace Gates Are Open.
          </p>
          <span className="text-sm text-[#D6CBE3]">All nine chambers await the chosen seeker.</span>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
          {[
            { value: pad2(parts.days), unit: 'Days' },
            { value: pad2(parts.hours), unit: 'Hours' },
            { value: pad2(parts.minutes), unit: 'Minutes' },
            { value: pad2(parts.seconds), unit: 'Seconds' },
          ].map((item) => (
            <div
              key={item.unit}
              className="rounded-xl border border-[#EAB954]/20 bg-[#0D0A14]/90 px-2.5 py-2.5 text-center"
            >
              <div className="font-mono-tabular text-2xl font-semibold tracking-tight text-[#FFF8EB] sm:text-3xl">
                {item.value}
              </div>
              <div className="mt-0.5 text-[11px] text-[#A89BB8]">{item.unit}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
