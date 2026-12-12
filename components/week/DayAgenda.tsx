"use client";

import { format, isSameDay, startOfDay } from "date-fns";
import { dateLocale } from "@/lib/i18n";
import { useLocale, useT } from "@/lib/i18n/I18nProvider";
import { bucketWeekByDay } from "@/lib/radar";
import type { Deadline } from "@/lib/types";
import { DeadlineChip } from "@/components/week/DeadlineChip";

export interface DayAgendaProps {
  weekStart: Date;
  deadlines: Deadline[];
  now: Date;
  showCourse?: boolean;
}

/**
 * One week as a list of day strips, only the days that have something on them: the day on the
 * left, its slips laid out in a wrapping grid. Reads top to bottom, for long horizons where a
 * seven-column board would be mostly empty felt.
 */
export function DayAgenda({ weekStart, deadlines, now, showCourse = true }: DayAgendaProps) {
  const t = useT();
  const dl = dateLocale(useLocale());
  const todayStart = startOfDay(now);
  const days = bucketWeekByDay(deadlines, weekStart).filter((day) => day.items.length > 0);

  return (
    <div className="agenda-days flex flex-col divide-y divide-border-strong/40">
      {days.map((day) => {
        const today = isSameDay(day.date, now);
        const past = !today && day.date < todayStart;
        return (
          <section
            key={day.date.toISOString()}
            aria-label={`${format(day.date, t.formats.weekdayMonthDay, { locale: dl })}${today ? t.week.todaySuffix : ""}`}
            aria-current={today ? "date" : undefined}
            className={`relative grid grid-cols-[4.75rem_minmax(0,1fr)] gap-3 px-2 py-4 sm:px-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4 ${
              today ? "rounded-[var(--radius-lg)] bg-canary-soft" : ""
            }`}
          >
            {today && <span aria-hidden="true" className="pin -top-[5px] left-[22px]" />}
            <header className="flex min-w-0 flex-col gap-1">
              <span className="font-display text-headline tabular-nums text-heading">{format(day.date, "dd")}</span>
              <span className={`font-display text-title capitalize [overflow-wrap:anywhere] ${past ? "text-muted" : "text-heading"}`}>
                {format(day.date, "EEEE", { locale: dl })}
              </span>
              <span className={`text-fine tabular-nums ${today ? "font-semibold text-heading" : "text-muted"}`}>
                {today ? t.week.today : format(day.date, "MMM", { locale: dl })}
              </span>
            </header>
            <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))] gap-3 pt-1">
              {day.items.map((d) => (
                <DeadlineChip key={d.id} deadline={d} now={now} showCourse={showCourse} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
