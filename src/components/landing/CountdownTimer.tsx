import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { useSiteSettings } from '@/hooks/useSiteSettings';

interface CountdownTimerProps {
  className?: string;
  compact?: boolean;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const CountdownTimer = ({ className, compact = false }: CountdownTimerProps) => {
  const { settings, loading } = useSiteSettings();
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  const calculateTimeLeft = (endDateStr: string): TimeLeft | null => {
    if (!endDateStr) return null;
    
    const endDate = new Date(endDateStr);
    const difference = endDate.getTime() - Date.now();
    
    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    
    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / (1000 * 60)) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  };

  useEffect(() => {
    if (!settings.announcement_countdown_end) {
      setTimeLeft(null);
      return;
    }

    // Initial calculation
    setTimeLeft(calculateTimeLeft(settings.announcement_countdown_end));

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(settings.announcement_countdown_end));
    }, 1000);

    return () => clearInterval(timer);
  }, [settings.announcement_countdown_end]);

  // Don't render if no countdown is set or still loading
  if (loading || !timeLeft) {
    return null;
  }

  const TimeBox = ({ value, label }: { value: number; label: string }) => (
    <div className={cn(
      "flex flex-col items-center",
      compact ? "gap-0" : "gap-1"
    )}>
      <div className={cn(
        "font-bold tabular-nums transition-all",
        compact 
          ? "text-sm text-white/90" 
          : "text-2xl md:text-3xl gradient-text glass px-3 py-2 rounded-lg min-w-[60px]"
      )}>
        {value.toString().padStart(2, '0')}
      </div>
      {!compact && (
        <span className="text-xs text-muted-foreground uppercase tracking-wide">
          {label}
        </span>
      )}
    </div>
  );

  if (compact) {
    return (
      <div className={cn("flex items-center gap-1 text-sm font-medium text-white", className)}>
        <span className="opacity-75">⏰</span>
        <span>{timeLeft.days}d</span>
        <span>:</span>
        <span>{timeLeft.hours.toString().padStart(2, '0')}h</span>
        <span>:</span>
        <span>{timeLeft.minutes.toString().padStart(2, '0')}m</span>
        <span>:</span>
        <span>{timeLeft.seconds.toString().padStart(2, '0')}s</span>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2 md:gap-3", className)}>
      <TimeBox value={timeLeft.days} label="Days" />
      <span className="text-2xl text-muted-foreground font-light">:</span>
      <TimeBox value={timeLeft.hours} label="Hours" />
      <span className="text-2xl text-muted-foreground font-light">:</span>
      <TimeBox value={timeLeft.minutes} label="Mins" />
      <span className="text-2xl text-muted-foreground font-light">:</span>
      <TimeBox value={timeLeft.seconds} label="Secs" />
    </div>
  );
};

export default CountdownTimer;
