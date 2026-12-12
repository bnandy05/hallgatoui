"use client";

import { addDays } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useT } from "@/lib/i18n/I18nProvider";

export interface WeekNavProps {
  weekStart: Date;
  currentWeekStart: Date;
  onChange: (weekStart: Date) => void;
}

/** Previous / this week / next. "This week" is disabled while the current week is shown. */
export function WeekNav({ weekStart, currentWeekStart, onChange }: WeekNavProps) {
  const t = useT();
  const isCurrent = weekStart.getTime() === currentWeekStart.getTime();
  const iconButton = "grid size-9 place-items-center rounded-full transition-colors hover:bg-inset active:bg-strip pointer-coarse:size-11";
  return (
    <div className="inline-flex items-center rounded-full bg-card p-0.5 text-heading shadow-[var(--shadow-paper)]" role="group" aria-label={t.week.pickWeek}>
      <button
        type="button"
        aria-label={t.week.previous}
        onClick={() => onChange(addDays(weekStart, -7))}
        className={iconButton}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        disabled={isCurrent}
        onClick={() => onChange(currentWeekStart)}
        className="min-h-9 rounded-full px-3 text-small font-semibold transition-colors enabled:hover:bg-inset disabled:text-muted pointer-coarse:min-h-11"
      >
        {t.week.thisWeek}
      </button>
      <button
        type="button"
        aria-label={t.week.nextWeek}
        onClick={() => onChange(addDays(weekStart, 7))}
        className={iconButton}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
