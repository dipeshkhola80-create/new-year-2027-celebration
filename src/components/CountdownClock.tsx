import { useEffect, useState } from 'react';

interface TimeLeft {
  isPast: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getSafeTimeLeft(): TimeLeft {
  const now = Date.now();
  const target = new Date(2027, 0, 1, 0, 0, 0).getTime();
  const diff = target - now;
  const abs = Math.abs(diff);

  return {
    isPast: diff <= 0,
    days: Math.floor(abs / 86_400_000),
    hours: Math.floor((abs % 86_400_000) / 3_600_000),
    minutes: Math.floor((abs % 3_600_000) / 60_000),
    seconds: Math.floor((abs % 60_000) / 1_000),
  };
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

interface CountdownClockProps {
  onCelebrate?: () => void;
}

export function CountdownClock({ onCelebrate }: CountdownClockProps) {
  const [time, setTime] = useState<TimeLeft>(() => getSafeTimeLeft());
  const [celebratedMidnight, setCelebratedMidnight] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      const next = getSafeTimeLeft();
      setTime((prev) => {
        if (!prev.isPast && next.isPast && !celebratedMidnight) {
          setCelebratedMidnight(true);
          onCelebrate?.();
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [celebratedMidnight, onCelebrate]);

  const segments = [
    { label: 'Days', value: pad(time.days) },
    { label: 'Hours', value: pad(time.hours) },
    { label: 'Minutes', value: pad(time.minutes) },
    { label: 'Seconds', value: pad(time.seconds) },
  ];

  const timezoneLabel = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local time';

  return (
    <div id="countdown" className="w-full scroll-mt-24">
      <div className="max-w-6xl mx-auto px-6">
        <div className="border-y border-white/10 py-8 md:py-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="space-y-1.5">
            <p className="text-xs text-[#E6C27A] tracking-wide font-medium">
              {time.isPast ? 'We made it to 2027' : 'Counting down to midnight'}
            </p>
            <h2 className="text-2xl md:text-3xl font-display font-semibold tracking-tight text-[#F5F2EB]">
              {time.isPast ? 'Time spent in 2027' : 'Until January 1, 2027'}
            </h2>
            <p className="text-xs text-[#9CA3AF]">
              Synced to your clock <span aria-hidden="true">·</span> {timezoneLabel.replace(/_/g, ' ')}
            </p>
          </div>

          <div
            className="grid grid-cols-4 gap-4 sm:gap-8 md:gap-10"
            role="timer"
            aria-live="off"
          >
            {segments.map((seg, idx) => (
              <div
                key={seg.label}
                className={`flex flex-col ${idx > 0 ? 'border-l border-white/10 pl-4 sm:pl-8 md:pl-10' : ''}`}
              >
                <span className="font-mono tabular-nums text-3xl sm:text-4xl md:text-5xl font-medium text-[#F5F2EB] tracking-tight leading-none">
                  {seg.value}
                </span>
                <span className="mt-2 text-xs text-[#9CA3AF]">{seg.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
