"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { DialogActions } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Label } from "@/components/ui/Label";
import { useT } from "@/lib/i18n/I18nProvider";
import { COURSE_COLORS } from "@/lib/colors";
import { parseCourseCodes } from "@/lib/rules/courseCode";
import type { Course, CourseCode, CourseKind } from "@/lib/types";

export interface CourseFormValues {
  name: string;
  code?: string;
  codes?: CourseCode[];
  kind?: CourseKind;
  semester?: string;
  color: string;
  matchKeywords: string[];
}

export interface CourseFormProps {
  initial?: Course;
  defaultColor: string;
  onSubmit: (values: CourseFormValues) => void;
  onCancel: () => void;
}

export function CourseForm({ initial, defaultColor, onSubmit, onCancel }: CourseFormProps) {
  const t = useT();
  const [name, setName] = useState(initial?.name ?? "");
  const [code, setCode] = useState(initial?.code ?? "");
  const [kind, setKind] = useState<CourseKind | "">(initial?.kind ?? "");
  const [semester, setSemester] = useState(initial?.semester ?? "");
  const [color, setColor] = useState(initial?.color ?? defaultColor);
  const [matchKeywords, setMatchKeywords] = useState(
    (initial?.matchKeywords ?? []).join(", ")
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    const keywords = matchKeywords
      .split(",")
      .map((k) => k.trim())
      .filter((k) => k.length > 0);
    onSubmit({
      name: trimmedName,
      code: code.trim() || undefined,
      codes: parseCourseCodes(code),
      kind: kind || undefined,
      semester: semester.trim() || undefined,
      color,
      matchKeywords: keywords,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <Label htmlFor="course-name">{t.courseForm.name}</Label>
        <Input
          id="course-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoFocus
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="course-code">{t.courseForm.code}</Label>
          <Input
            id="course-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="course-semester">{t.courseForm.semester}</Label>
          <Input
            id="course-semester"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            placeholder="2026/27/1"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="course-kind">{t.requirementSystem.courseKind}</Label>
        <Select id="course-kind" value={kind} onChange={(e) => setKind(e.target.value as CourseKind | "")}>
          <option value="">{t.requirementSystem.unspecified}</option>
          <option value="Ea">{t.requirementSystem.lecture}</option>
          <option value="Gy">{t.requirementSystem.practice}</option>
          <option value="Lab">{t.requirementSystem.lab}</option>
        </Select>
        <p className="mt-1 text-small text-muted">{t.requirementSystem.codeHint}</p>
      </div>

      <div>
        <Label>{t.courseForm.color}</Label>
        <div role="group" aria-label={t.courseForm.color} className="flex flex-wrap gap-1">
          {COURSE_COLORS.map((swatch) => (
            <button
              key={swatch}
              type="button"
              aria-label={t.courseForm.pickColor(swatch)}
              onClick={() => setColor(swatch)}
              aria-pressed={color === swatch}
              className="grid size-9 place-items-center rounded-full hover:bg-inset pointer-coarse:size-11"
            >
              <span
                aria-hidden="true"
                className={`size-6 rounded-full ${color === swatch ? "outline-2 outline-offset-2 outline-heading" : ""}`}
                style={{ backgroundColor: swatch }}
              />
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label htmlFor="course-keywords">{t.courseForm.keywords}</Label>
        <Input
          id="course-keywords"
          value={matchKeywords}
          onChange={(e) => setMatchKeywords(e.target.value)}
          placeholder={t.courseForm.keywordsPlaceholder}
        />
        <p className="mt-1 text-fine text-muted">
          {t.courseForm.keywordsHelp}
        </p>
      </div>

      <DialogActions>
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t.common.cancel}
        </Button>
        <Button type="submit">{t.common.save}</Button>
      </DialogActions>
    </form>
  );
}
