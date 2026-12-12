"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, CalendarClock, CalendarPlus, ListFilter, Plus, Sparkles } from "lucide-react";
import { addDays, format } from "date-fns";
import { useStore } from "@/lib/store";
import { dateLocale } from "@/lib/i18n";
import { useLocale, useT } from "@/lib/i18n/I18nProvider";
import { useDataReady } from "@/lib/useDataReady";
import { useMinuteNow } from "@/lib/useMinuteNow";
import { useDemoMode } from "@/lib/useDemoMode";
import { visibleSessions } from "@/lib/ical/neptun";
import { useDedupedDeadlines } from "@/lib/useDedupedDeadlines";
import { formatRelative, isCritical, weekRangeLabel, weekStartOf, weekSummary, weekWorkload } from "@/lib/radar";
import type { Deadline } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CourseDialog } from "@/components/CourseDialog";
import { FirstCalendar } from "@/components/calendar/FirstCalendar";
import { DeadlineDetailDialog } from "@/components/DeadlineItem";
import { DiscoveryBanner } from "@/components/DiscoveryBanner";
import { TimetableBanner } from "@/components/TimetableBanner";
import { Pill } from "@/components/ui/Pill";
import { CourseTable } from "@/components/week/CourseTable";
import { WeekBoard } from "@/components/week/WeekBoard";
import { WeekNav } from "@/components/week/WeekNav";
import { StudentActions } from "@/components/week/StudentActions";
import { WorkloadNote } from "@/components/week/WorkloadNote";

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function HomeSkeleton() {
  return (
    <div aria-hidden="true" className="board-skeleton grid gap-2 xl:grid-cols-7">
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} className="flex h-20 items-center gap-3 rounded-[var(--radius-lg)] bg-strip/80 p-3 xl:h-60 xl:flex-col xl:items-start" style={{ animationDelay: `${i * 65}ms` }}>
          <div className="h-7 w-16 rounded-[var(--radius)] bg-border/60" />
          <div className="h-14 w-full max-w-56 rounded-[var(--radius-slip)] bg-card/70" />
        </div>
      ))}
    </div>
  );
}

/** The one notice that owns the top of the page: the next open deadline, pinned beside the week. */
function NextNotice({ deadline, now, onOpen }: { deadline: Deadline; now: Date; onOpen: () => void }) {
  const t = useT();
  const locale = useLocale();
  const dl = dateLocale(locale);
  const course = useStore((s) => s.courses.find((c) => c.id === deadline.courseId));
  const critical = isCritical(deadline, now);
  const due = new Date(deadline.due);
  return (
      <button
        type="button"
        onClick={onOpen}
        className="slip group flex w-full shrink-0 flex-col gap-1.5 bg-card px-5 pb-4 pt-5 text-left lg:w-[24rem]"
      >
        <span
          aria-hidden="true"
          className="pin -top-[4px] left-4"
          style={{ "--pin-color": critical ? "var(--pin)" : (course?.color ?? "var(--border-strong)") } as CSSProperties}
        />
        <span className="flex items-baseline justify-between gap-3">
          <span className="text-small font-semibold text-muted-dim">{t.home.next}</span>
          <span className={`font-display text-subhead tabular-nums ${critical ? "text-danger" : "text-heading"}`}>
            {formatRelative(due, now, locale)}
          </span>
        </span>
        <span className="line-clamp-2 font-display text-subhead text-heading [overflow-wrap:anywhere] group-hover:underline">
          {deadline.title.replace(/(\d+\.) /g, "$1\u00a0")}
        </span>
        <span className="max-w-full truncate text-small text-muted">
          {[course?.name, format(due, "EEEE HH:mm", { locale: dl })].filter(Boolean).join(" · ")}
        </span>
      </button>
  );
}

export default function WeekHome() {
  const t = useT();
  const locale = useLocale();
  const hydrated = useDataReady();
  const demo = useDemoMode();
  const courses = useStore((s) => s.courses);
  const hasFeeds = useStore((s) => s.feeds.length > 0);
  const { visible: deadlines } = useDedupedDeadlines();
  const loadDemo = useStore((s) => s.loadDemo);
  const allSessions = useStore((s) => s.classSessions);
  const timetableSources = useStore((s) => s.timetableSources);
  const classSessions = useMemo(() => visibleSessions(allSessions, timetableSources), [allSessions, timetableSources]);
  const firstCalendar = hydrated && !demo && !hasFeeds && timetableSources.length === 0 && deadlines.length === 0;
  const [openOnly, setOpenOnly] = useState(false);
  const boardDeadlines = useMemo(() => openOnly ? deadlines.filter(d => !d.done) : deadlines, [deadlines, openOnly]);
  const showClasses = useStore((s) => s.showClasses);
  const setShowClasses = useStore((s) => s.setShowClasses);
  const now = useMinuteNow();
  const currentWeekStart = useMemo(() => weekStartOf(now), [now]);
  const [selectedWeek, setSelectedWeek] = useState<Date | null>(null);
  const weekStart = selectedWeek ?? currentWeekStart;
  function setWeekStart(start: Date) {
    setSelectedWeek(start.getTime() === currentWeekStart.getTime() ? null : start);
  }
  const [courseOpen, setCourseOpen] = useState(false);
  const [nextDetail, setNextDetail] = useState<{ id: string; open: boolean } | null>(null);
  const detailDeadline = deadlines.find((deadline) => deadline.id === nextDetail?.id);

  const isCurrent = weekStart.getTime() === currentWeekStart.getTime();
  const summary = useMemo(() => weekSummary(deadlines, now), [deadlines, now]);
  const workload = useMemo(() => weekWorkload(deadlines, weekStart), [deadlines, weekStart]);
  const sortedCourses = useMemo(
    () => [...courses].sort((a, b) => a.name.localeCompare(b.name, locale)),
    [courses, locale]
  );
  const next = useMemo(
    () =>
      deadlines
        .filter((d) => !d.done && new Date(d.due).getTime() >= now.getTime())
        .sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime())[0],
    [deadlines, now]
  );
  const nextWeekStart = addDays(weekStart, 7);
  const scheduled = deadlines.filter((d) => {
    const due = new Date(d.due).getTime();
    return due >= weekStart.getTime() && due < nextWeekStart.getTime();
  });
  const completed = scheduled.filter((d) => d.done).length;
  const shownWeekCount = scheduled.length - completed;
  const nextWeekCount = deadlines.filter((d) => {
    const due = new Date(d.due).getTime();
    return !d.done && due >= nextWeekStart.getTime() && due < addDays(nextWeekStart, 7).getTime();
  }).length;

  const range = capitalize(weekRangeLabel(weekStart, dateLocale(locale), t.formats.weekRange));
  const sub = !hydrated ? (
    " "
  ) : isCurrent ? (
    summary.total === 0 ? (
      t.home.noOpenThisWeek
    ) : (
      <>
        {t.home.openUntilWeekEnd(summary.total)}
        {summary.critical > 0 && (
          <>
            {t.home.ofWhich}
            <span className="font-semibold text-danger">{t.home.criticalCount(summary.critical)}</span>
          </>
        )}
        .
      </>
    )
  ) : (
    t.home.openThisWeek(shownWeekCount)
  );
  const subWithWork =
    hydrated && workload.estimated > 0 ? (
      <>
        {sub} <WorkloadNote workload={workload} />
      </>
    ) : (
      sub
    );

  return (
    <div className="flex flex-col gap-12 sm:gap-14">
      <section className="flex flex-col gap-5" aria-labelledby="week-heading">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          <div className="min-w-0">
            <SectionHeading as="h1" id="week-heading" title={<span className="state-swap inline-block" key={range}>{range}</span>} sub={subWithWork} />
            {hydrated && scheduled.length > 0 && (
              <div className="mt-3 flex items-center gap-3 text-small font-medium tabular-nums text-muted">
                <span className="flex h-1.5 w-28 gap-0.5 sm:w-40" aria-hidden="true">
                  {scheduled.length <= 16 ? Array.from({ length: scheduled.length }, (_, i) => (
                    <span key={i} className={`flex-1 rounded-full transition-colors ${i < completed ? "bg-success" : "bg-border-strong/50"}`} />
                  )) : (
                    <span className="w-full overflow-hidden rounded-full bg-border-strong/50">
                      <span className="block h-full bg-success" style={{ width: `${100 * completed / scheduled.length}%` }} />
                    </span>
                  )}
                </span>
                {t.home.completedThisWeek(completed, scheduled.length)}
              </div>
            )}
          </div>
          {hydrated && isCurrent && next && (
            <NextNotice deadline={next} now={now} onOpen={() => setNextDetail({ id: next.id, open: true })} />
          )}
        </div>

        {hydrated && (
          <>
            <DiscoveryBanner />
            <TimetableBanner />
            {isCurrent && <StudentActions now={now} sessions={classSessions} deadlines={deadlines} />}
          </>
        )}

        {!firstCalendar && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-strong/50 pt-4">
            <WeekNav weekStart={weekStart} currentWeekStart={currentWeekStart} onChange={setWeekStart} />
            <div className="flex flex-wrap gap-2">
              {hydrated && (deadlines.length > 0 || openOnly) && (
                <Pill title={t.home.openOnlyTitle} active={openOnly} onClick={() => setOpenOnly(!openOnly)} className="min-h-9 pointer-coarse:min-h-11">
                  <ListFilter aria-hidden="true" className="size-4" />
                  {t.home.openOnly}
                </Pill>
              )}
              {hydrated && classSessions.length > 0 && (
                <Pill active={showClasses} onClick={() => setShowClasses(!showClasses)} title={t.home.classesToggleTitle} className="min-h-9 pointer-coarse:min-h-11">
                  <CalendarClock aria-hidden="true" className="size-4" />
                  {t.home.classesToggle}
                </Pill>
              )}
            </div>
          </div>
        )}

        {!hydrated ? (
          <HomeSkeleton />
        ) : firstCalendar ? (
          <FirstCalendar />
        ) : (
          <>
            <div data-tour="week-board">
              <WeekBoard
                weekStart={weekStart}
                deadlines={boardDeadlines}
                sessions={showClasses ? classSessions : undefined}
                now={now}
                gutter
                emptyDay={openOnly ? t.home.noOpenDay : t.home.emptyDay}
                label={t.home.boardLabel(range)}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 text-body">
              {deadlines.length === 0 ? (
                <p className="text-muted">
                  {t.home.noDeadlinesYet}
                  {!hasFeeds && (
                    <>{" "}<Link href="/beallitasok#naptarak" className="link-text">{t.home.connectCalendar}</Link>{t.home.connectCalendarAfter}</>
                  )}
                </p>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => setWeekStart(nextWeekStart)}
                className="next-week-link inline-flex items-center gap-1.5 py-2 font-semibold text-heading hover:underline"
              >
                {t.home.nextWeek(nextWeekCount)}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </section>

      {hydrated && (
        <section className="flex flex-col gap-6" aria-labelledby="courses-heading">
          <SectionHeading
            id="courses-heading"
            title={t.home.courses}
            actions={
              sortedCourses.length > 0 && (
                <Button type="button" variant="secondary" size="sm" onClick={() => setCourseOpen(true)}>
                  <Plus className="h-4 w-4" />
                  {t.home.newCourse}
                </Button>
              )
            }
          />
          {sortedCourses.length === 0 ? (
            <EmptyState
              icon={CalendarPlus}
              title={t.home.noCourses}
              text={t.home.noCoursesText}
              action={
                <>
                  <Button variant={firstCalendar ? "secondary" : "primary"} onClick={() => setCourseOpen(true)}>
                    <Plus className="h-4 w-4" />
                    {t.home.newCourse}
                  </Button>
                  <Button variant="ghost" onClick={() => loadDemo(locale)}>
                    <Sparkles className="h-4 w-4" />
                    {t.home.tryDemo}
                  </Button>
                </>
              }
            />
          ) : (
            <div data-tour="courses">
              <CourseTable courses={sortedCourses} now={now} />
            </div>
          )}
        </section>
      )}

      <CourseDialog open={courseOpen} onClose={() => setCourseOpen(false)} />
      {detailDeadline && nextDetail && (
        <DeadlineDetailDialog
          key={detailDeadline.id}
          deadline={detailDeadline}
          open={nextDetail.open}
          onClose={() => setNextDetail({ id: nextDetail.id, open: false })}
        />
      )}
    </div>
  );
}
