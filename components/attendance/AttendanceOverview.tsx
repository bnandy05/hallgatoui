"use client";

import Link from "next/link";
import { CalendarCheck, ChevronRight, Clock3 } from "lucide-react";
import { useAttendance } from "@/lib/useAttendance";
import { attendanceSummary } from "@/lib/attendance";
import { useT } from "@/lib/i18n/I18nProvider";

/** A punch for each used absence. Unknown and large limits stay numeric. */
export function AbsenceCount({ summary }: { summary: ReturnType<typeof attendanceSummary> }) {
  const t = useT().attendance;
  const { tone, limit, absences, remaining, unrecorded } = summary;
  const ink = tone === "danger" ? "text-danger" : tone === "warning" ? "text-warning" : "text-heading";
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-small tabular-nums">
      <span className={`inline-flex items-center gap-2 font-semibold ${ink}`}>
        {limit !== undefined && limit > 0 && limit <= 6 && (
          <span aria-hidden="true" className="inline-flex gap-1">
            {Array.from({ length: limit }, (_, i) => (
              <span key={i} className={`size-2 rounded-full border ${i < absences ? "border-current bg-current" : "border-border-strong"}`} />
            ))}
          </span>
        )}
        {t.absences(absences, limit)}
      </span>
      {remaining !== undefined && (
        <span className={`text-fine ${tone === "normal" ? "text-muted" : ink}`}>
          <span aria-hidden="true">{t.allowance(remaining)}</span>
          <span className="sr-only">{t.remaining(remaining)}</span>
        </span>
      )}
      {unrecorded > 0 && (
        <span className="inline-flex items-center gap-1 rounded-[var(--radius-badge)] bg-canary-soft px-1.5 py-0.5 text-fine font-medium text-heading">
          <Clock3 className="size-3" aria-hidden="true" />
          <span aria-hidden="true">{t.pendingCount(unrecorded)}</span>
          <span className="sr-only">{t.missing(unrecorded)}</span>
        </span>
      )}
    </span>
  );
}

export function AttendanceOverview({ courseId, now }: { courseId: string; now: Date }) {
  const groups = useAttendance(courseId);
  const t = useT().attendance;
  return (
    <Link
      href={`/targy/${courseId}#course-attendance`}
      className="course-action flex min-h-11 items-center gap-2.5 px-2.5 py-2"
    >
      <CalendarCheck aria-hidden="true" className="size-4 shrink-0 text-muted" />
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className={groups.length ? "sr-only" : "text-small"}>{t.open}</span>
        {groups.map((group) => (
          <span key={group.target.id} className="block">
            {groups.length > 1 && <span className="block text-fine text-muted [overflow-wrap:anywhere]">{group.target.label}</span>}
            <AbsenceCount summary={attendanceSummary(group, now)} />
          </span>
        ))}
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
    </Link>
  );
}
