"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, MailCheck } from "lucide-react";
import { hardNavigate, safeReturnPath } from "@/lib/account/path";
import { dropForeignCache, login, register, requestMagicLink, requestPasswordReset } from "@/lib/account/client";
import { useT } from "@/lib/i18n/I18nProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { SectionHeading } from "@/components/ui/SectionHeading";

type View = "belepes" | "regisztracio" | "link" | "jelszo" | "elkuldve";
type Sent = { email: string; long: boolean };

function Segment({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  const t = useT();
  const items = [
    { id: "belepes", label: t.auth.signIn },
    { id: "regisztracio", label: t.auth.register },
  ] as const;
  return (
    <div role="group" aria-label={t.auth.signInOrRegister} className="grid grid-cols-2 gap-1 rounded-[var(--radius)] bg-inset p-1">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={view === item.id}
          onClick={() => onChange(item.id)}
          className={`h-9 rounded-[calc(var(--radius)-2px)] text-body font-semibold transition-colors duration-150 ${
            view === item.id ? "bg-card text-heading shadow-[var(--shadow-paper)]" : "text-muted hover:text-heading"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function AuthForm() {
  const t = useT();
  const searchParams = useSearchParams();
  const back = safeReturnPath(searchParams.get("vissza"));
  // ?mod=regisztracio opens the registration form (the demo's "Register" links here).
  const [view, setView] = useState<View>(searchParams.get("mod") === "regisztracio" ? "regisztracio" : "belepes");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);

  function go(next: View) {
    setRevealed(false);
    setView(next);
    setError(null);
    setUnconfirmed(false);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (view === "elkuldve" || busy) return;
    setBusy(true);
    setError(null);
    setUnconfirmed(false);
    const address = email.trim();

    if (view === "belepes") {
      const result = await login(address, password);
      if (result.ok) {
        await dropForeignCache();
        hardNavigate(back);
        return; // stay busy while the page changes
      }
      setError(result.error);
      setUnconfirmed(result.status === 403);
    } else {
      const result =
        view === "regisztracio"
          ? await register(address, password)
          : view === "link"
            ? await requestMagicLink(address)
            : await requestPasswordReset(address);
      if (result.ok) {
        setSent({ email: address, long: view === "regisztracio" });
        setView("elkuldve");
      } else {
        setError(result.error);
      }
    }
    setBusy(false);
  }

  async function resend() {
    setBusy(true);
    setError(null);
    const result = await requestMagicLink(email.trim());
    if (result.ok) {
      setSent({ email: email.trim(), long: false });
      setView("elkuldve");
      setUnconfirmed(false);
    } else {
      setError(result.error);
    }
    setBusy(false);
  }

  if (view === "elkuldve" && sent) {
    return (
      <Card className="flex flex-col gap-4">
        <MailCheck className="count-pop size-7 text-success" aria-hidden="true" />
        <SectionHeading title={t.auth.checkInbox} />
        <p className="text-lead text-muted">
          {t.auth.sentText(sent.email, sent.long ? t.auth.validity48h : t.auth.validity30m)}
        </p>
        <Button variant="secondary" className="self-start" onClick={() => go("belepes")}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t.auth.backToSignIn}
        </Button>
      </Card>
    );
  }

  const current = view === "elkuldve" ? "belepes" : view;
  const showPassword = current === "belepes" || current === "regisztracio";
  const submitLabel = {
    belepes: t.auth.signIn,
    regisztracio: t.auth.register,
    link: t.auth.sendLink,
    jelszo: t.auth.sendLink,
  }[current];
  const titles = { belepes: t.auth.signIn, regisztracio: t.auth.register, link: t.auth.magicLink, jelszo: t.auth.forgotPassword };
  const subs = {
    belepes: t.auth.signInSub,
    regisztracio: t.auth.registerSub,
    link: t.auth.magicLinkSub,
    jelszo: t.auth.forgotPasswordSub,
  };

  return (
    <Card as="form" onSubmit={submit} className="flex flex-col gap-5" noValidate={false}>
      <SectionHeading key={current} className="state-swap" as="h1" title={titles[current]} sub={subs[current]} />

      {showPassword ? (
        <Segment view={current} onChange={go} />
      ) : (
        <button
          type="button"
          onClick={() => go("belepes")}
          className="-mt-2 inline-flex w-fit items-center gap-1.5 text-body font-semibold text-muted hover:text-heading"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t.auth.backToSignIn}
        </button>
      )}

      <div>
        <Label htmlFor="auth-email">{t.auth.email}</Label>
        <Input
          id="auth-email"
          className="min-h-11"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          required
          maxLength={254}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      {showPassword && (
        <div>
          <Label htmlFor="auth-password">{t.auth.password}</Label>
          <div className="relative">
            <Input
              id="auth-password"
              className="min-h-11 pr-12"
              type={revealed ? "text" : "password"}
              name="password"
              autoComplete={current === "belepes" ? "current-password" : "new-password"}
              required
              minLength={current === "regisztracio" ? 10 : undefined}
              maxLength={200}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby={current === "regisztracio" ? "auth-password-hint" : undefined}
            />
            <button type="button" aria-label={revealed ? t.auth.hidePassword : t.auth.showPassword}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-[var(--radius)] text-muted hover:text-heading"
              onClick={() => setRevealed(!revealed)}>
              <span key={String(revealed)} className="state-swap">
                {revealed ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </span>
            </button>
          </div>
          {current === "regisztracio" && (
            <p id="auth-password-hint" className="mt-1.5 text-small text-muted">
              {t.auth.passwordHint}
            </p>
          )}
        </div>
      )}

      {error && (
        <div role="alert" className="form-error flex flex-col items-start gap-2">
          <p className="text-body font-semibold text-danger">{error}</p>
          {unconfirmed && (
            <Button type="button" variant="secondary" size="sm" onClick={resend} disabled={busy}>
              {t.auth.resendConfirmation}
            </Button>
          )}
        </div>
      )}

      <Button type="submit" disabled={busy} className="min-h-11 w-full">
        {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        <span key={current} className="state-swap">{submitLabel}</span>
      </Button>

      {current === "regisztracio" && (
        <p className="text-small text-muted">
          {t.auth.registerAccept}
          <Link href="/feltetelek" className="link-text">
            {t.auth.registerTermsLink}
          </Link>
          {t.auth.registerAnd}
          <Link href="/adatvedelem" className="link-text">
            {t.auth.registerPrivacyLink}
          </Link>
          .
        </p>
      )}

      {current === "belepes" && (
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-body">
          <button type="button" onClick={() => go("link")} className="link-text">
            {t.auth.sendMagicLink}
          </button>
          <button type="button" onClick={() => go("jelszo")} className="link-text">
            {t.auth.forgotPassword}
          </button>
        </div>
      )}
    </Card>
  );
}
