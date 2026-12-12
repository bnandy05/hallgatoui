"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { CalendarClock, CalendarDays, ChevronRight, Link2, Pencil, Plus } from "lucide-react";
import { format } from "date-fns";
import { useStore } from "@/lib/store";
import { dateLocale } from "@/lib/i18n";
import { useLocale, useT } from "@/lib/i18n/I18nProvider";
import { useDedupedDeadlines } from "@/lib/useDedupedDeadlines";
import { getPlatform, platformName } from "@/lib/platforms";
import { nextSessionFor } from "@/lib/ical/neptun";
import { formatRelative, nextDeadlineFor, urgencyOf, type Urgency } from "@/lib/radar";
import { rulesForCourse } from "@/lib/rules/system";
import { courseStanding } from "@/lib/rules/standing";
import type { Course, CourseLink } from "@/lib/types";
import { AttendanceOverview } from "@/components/attendance/AttendanceOverview";
import { DeadlineDetailDialog } from "@/components/DeadlineItem";
import { CourseDialog } from "@/components/CourseDialog";
import { LinkEditor } from "@/components/LinkEditor";
import { PlatformIcon } from "@/components/PlatformIcon";
import { Dialog } from "@/components/ui/Dialog";
import { IconButton } from "@/components/ui/IconButton";

const URGENCY_TEXT_CLASS: Record<Urgency, string> = {
  overdue: "text-danger",
  critical: "text-danger",
  soon: "text-warning",
  later: "text-muted",
  done: "text-muted",
};

const MAX_LAUNCHERS = 6;

function Launcher({ link }: { link: CourseLink }) {
  const t = useT();
  const customPlatforms = useStore((s) => s.customPlatforms);
  const platform = getPlatform(link.platformId, customPlatforms);
  const name = link.label || platformName(platform, t.platforms.other);
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.courseCard.openPlatform(name)}
      title={name}
      className="course-action grid size-9 place-items-center pointer-coarse:size-11"
    >
      <PlatformIcon platform={platform} size="md" />
    </a>
  );
}

/** One course as an index card pinned to the board: what's next, and its platforms one tap away. */
function CourseCard({ course, now }: { course: Course; now: Date }) {
  const t = useT();
  const locale = useLocale();
  const { visible: deadlines } = useDedupedDeadlines();
  const classSessions = useStore((s) => s.classSessions);
  const rules = useStore((s) => s.requirementRules);
  const allResults = useStore((s) => s.requirementResults);
  const [selected, setSelected] = useState<{ id: string; open: boolean } | null>(null);
  const detail = selected && deadlines.find((d) => d.id === selected.id);
  const [editOpen, setEditOpen] = useState(false);
  const [linksOpen, setLinksOpen] = useState(false);

  const next = nextDeadlineFor(course.id, deadlines, now);
  const nextClass = nextSessionFor(course.id, classSessions, now);
  const open = deadlines.filter((d) => d.courseId === course.id && !d.done).length;
  const meta = [course.code, course.semester].filter(Boolean).join(" · ");
  const extra = course.links.length - MAX_LAUNCHERS;
  // Only once something is recorded: before that every course would read "1–5".
  const standing = useMemo(() => {
    const own = rulesForCourse(rules, course.id);
    const results = allResults.filter((r) => r.courseId === own?.courseId);
    const standing = own && results.some((r) => r.state === "recorded") ? courseStanding(own, results, now, locale) : null;
    // "1–5" with nothing at risk says nothing yet.
    return standing && (standing.grade !== "1–5" || standing.risk) ? standing : null;
  }, [rules, allResults, course.id, now, locale]);

  return (
    <li className="course-card flex min-w-0 flex-col" style={{ "--course": course.color } as CSSProperties}>
      <div className="course-header flex items-start gap-1 px-3 py-3">
        <Link href={`/targy/${course.id}`} className="course-action flex min-h-11 min-w-0 flex-1 items-start gap-2 p-2">
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 font-display text-subhead text-heading [overflow-wrap:anywhere]">{course.name}</span>
            {meta && <span className="mt-1.5 block truncate text-fine tabular-nums text-muted">{meta}</span>}
          </span>
          <span key={open} title={t.courseCard.openDeadlines}
            className={`count-pop min-w-6 shrink-0 rounded-full px-1.5 py-0.5 text-center text-fine font-bold tabular-nums ${open ? "bg-canary text-heading" : "text-muted"}`}>
            <span aria-hidden="true">{open}</span>
            <span className="sr-only">{t.courseCard.openDeadlinesAria(open)}</span>
          </span>
        </Link>
        <IconButton onClick={() => setEditOpen(true)} aria-label={t.courseCard.edit(course.name)} className="mt-0.5">
          <Pencil className="size-4" />
        </IconButton>
      </div>

      <div className="flex flex-1 flex-col px-2.5 py-2">
        {next ? (
          <button type="button" onClick={() => setSelected({ id: next.id, open: true })} aria-haspopup="dialog"
            className="course-action flex min-h-12 items-center gap-2.5 px-2.5 py-2 text-left">
            <CalendarClock className="size-4 shrink-0 text-muted" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-body font-semibold text-heading" title={next.title}>{next.title}</span>
              <span className={`block text-small font-medium ${URGENCY_TEXT_CLASS[urgencyOf(next, now)]}`}>
                {formatRelative(new Date(next.due), now, locale)}
              </span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
          </button>
        ) : (
          <p className="flex min-h-12 items-center gap-2.5 px-2.5 text-small text-muted">
            <CalendarClock className="size-4 shrink-0" aria-hidden="true" />{t.courseCard.noUpcoming}
          </p>
        )}
        {nextClass && (
          <p className="flex items-center gap-2.5 px-2.5 py-1.5 text-small text-muted">
            <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.courseCard.classLabel}: {format(new Date(nextClass.start), "EEE HH:mm", { locale: dateLocale(locale) })}
              {nextClass.room && ` · ${nextClass.room}`}
            </span>
          </p>
        )}
        {standing && (
          <Link href={`/targy/${course.id}#course-requirements`} className="course-action block px-2.5 py-2 text-small">
            <span className="text-muted">{standing.label}: </span>
            <span className="font-semibold tabular-nums text-heading">{standing.grade}</span>
            {!standing.final && standing.grade.includes("–") && <span className="text-muted"> {t.courseCard.possible}</span>}
            {standing.risk && (
              <span className={`block truncate ${standing.danger ? "font-semibold text-danger" : "text-warning"}`} title={standing.risk}>
                {standing.risk}
              </span>
            )}
          </Link>
        )}
        <div className="mt-auto">
          <AttendanceOverview courseId={course.id} now={now} />
        </div>
      </div>

      <div className="mx-3 flex flex-wrap items-center gap-1 border-t border-dashed border-border py-2">
        {course.links.slice(0, MAX_LAUNCHERS).map((link) => (
          <Launcher key={link.id} link={link} />
        ))}
        {extra > 0 && (
          <Link
            href={`/targy/${course.id}`}
            aria-label={t.courseCard.moreLinks(extra, course.name)}
            className="course-action grid size-9 place-items-center text-small font-semibold text-muted pointer-coarse:size-11"
          >
            +{extra}
          </Link>
        )}
        <button
          type="button"
          onClick={() => setLinksOpen(true)}
          aria-label={course.links.length > 0 ? t.courseCard.editLinksFor(course.name) : t.courseCard.addLinkFor(course.name)}
          title={course.links.length > 0 ? t.courseCard.editLinks : t.courseCard.addLink}
          className="course-action ml-auto inline-flex h-9 min-w-9 items-center justify-center gap-1 px-2 text-small font-medium text-muted pointer-coarse:min-h-11 pointer-coarse:min-w-11"
        >
          {course.links.length > 0 ? <Link2 className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {course.links.length === 0 && t.courseCard.link}
        </button>
      </div>

      {detail && (
        <DeadlineDetailDialog
          key={detail.id}
          deadline={detail}
          open={selected.open}
          onClose={() => setSelected({ id: detail.id, open: false })}
        />
      )}
      <CourseDialog open={editOpen} onClose={() => setEditOpen(false)} course={course} />
      <Dialog open={linksOpen} onClose={() => setLinksOpen(false)} title={t.courseCard.linksTitle(course.name)}>
        <LinkEditor courseId={course.id} />
      </Dialog>
    </li>
  );
}

/** Every course as an index card on the felt: launch its platforms without opening it, see what's next. */
export function CourseTable({ courses, now }: { courses: Course[]; now: Date }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-x-5 gap-y-7 pt-2">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} now={now} />
      ))}
    </ul>
  );
}
