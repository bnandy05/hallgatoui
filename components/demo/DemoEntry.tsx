"use client";

import { Compass } from "lucide-react";
import { enterDemo } from "@/lib/demoMode";
import { useT } from "@/lib/i18n/I18nProvider";
import { Button } from "@/components/ui/Button";

/** Under the sign-in form: look around with sample data before registering. */
export function DemoEntry() {
  const t = useT();
  return (
    <div className="flex flex-col items-start gap-3 px-1 lg:px-0">
      <h2 className="font-display text-headline lg:text-display-sm text-heading">{t.demo.signInTitle}</h2>
      <p className="max-w-[40ch] text-body text-muted lg:text-lead">{t.demo.signInText}</p>
      <Button type="button" variant="secondary" className="mt-2" onClick={enterDemo}>
        <Compass className="h-4 w-4" aria-hidden="true" />
        {t.demo.start}
      </Button>
    </div>
  );
}
