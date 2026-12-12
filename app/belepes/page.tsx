import { Suspense, type CSSProperties } from "react";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import { format } from "date-fns";
import { getLocale, getT } from "@/lib/i18n/server";
import { buildDemoData } from "@/lib/demo";
import { AuthForm } from "@/components/auth/AuthForm";
import { DemoEntry } from "@/components/demo/DemoEntry";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t.meta.signIn };
}

/** A miniature of the sample semester. Keep the actual course names and translations. */
async function SampleBoard() {
  const { courses, deadlines } = buildDemoData(new Date(2026, 8, 21), await getLocale());
  const notes = deadlines.filter(d => d.id === "demo-dl-3" || d.id === "demo-dl-4");
  return (
    <div aria-hidden="true" className="sample-board relative mb-8 hidden h-64 lg:block">
      {notes.map((item, index) => {
        const course = courses.find(c => c.id === item.courseId);
        return (
          <div key={item.id} className={index === 0
            ? "slip absolute! left-1 top-4 w-[59%] -rotate-6 bg-canary p-5"
            : "slip absolute! right-1 top-32 w-[55%] rotate-6 bg-card p-5"}>
            <span className="pin -top-1 left-1/2" style={{ "--pin-color": item.critical ? "var(--pin)" : course?.color } as CSSProperties} />
            <div className="flex items-center justify-between gap-2 text-small font-semibold">
              {course?.name}
              <span className="tabular-nums">{format(item.due, "HH:mm")}</span>
            </div>
            <div className="mt-2 border-t border-current/20 pt-2 font-display text-subhead">{item.title}</div>
          </div>
        );
      })}
      <div className="absolute bottom-1 left-[18%] -rotate-12 bg-sky px-5 py-1 text-accent-2">
        <Check className="size-8" strokeWidth={3} />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto my-auto grid w-full max-w-[460px] items-center gap-8 lg:max-w-[980px] lg:grid-cols-[1fr_460px] lg:gap-20">
      <div className="relative min-w-0 lg:col-start-2 lg:row-start-1">
        <span aria-hidden="true" className="pin -top-1 left-1/2 z-[1]" />
        <Suspense fallback={<div className="h-80 rounded-[var(--radius-slip)] bg-strip/80" />}>
          <AuthForm />
        </Suspense>
      </div>
      <div className="min-w-0 lg:col-start-1 lg:row-start-1">
        <SampleBoard />
        <DemoEntry />
      </div>
    </div>
  );
}
