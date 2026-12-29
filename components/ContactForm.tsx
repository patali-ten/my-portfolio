"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { contactForm as t } from "@/content/portfolio";

/**
 * Sends in the page through Web3Forms (no backend of our own). The access key comes from
 * NEXT_PUBLIC_WEB3FORMS_KEY; Web3Forms keys are meant to be public and only deliver to the address they were made for.
 * Fields are checked before sending, each with its own message under it; the outcome is announced in a polite live region.
 * The "sent" line fades out after 4s (or goes at once when the visitor types again); error lines stay until the next
 * submit or edit.
 */
const ENDPOINT = "https://api.web3forms.com/submit";
const KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY?.trim();
const SENT_FOR = 4000, FADE = 400;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Field = "name" | "email" | "message";
type Status = "idle" | "sending" | "sent" | "error";

export default function ContactForm({ to }: { to: string }) {
  const [values, setValues] = useState<Record<Field, string>>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [checked, setChecked] = useState(false); // after the first send, fields re-check as they are typed in
  const [status, setStatus] = useState<Status>("idle");
  const [fading, setFading] = useState(false);
  const timers = useRef<number[]>([]);
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => clearTimers, []);

  // show the "sent" line, then fade it out and remove it; under reduced motion it just goes
  const showSent = () => {
    clearTimers();
    setFading(false);
    setStatus("sent");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    timers.current.push(window.setTimeout(() => {
      if (still) { setStatus("idle"); return; }
      setFading(true);
      timers.current.push(window.setTimeout(() => { setFading(false); setStatus("idle"); }, FADE));
    }, SENT_FOR));
  };
  const refs = { name: useRef<HTMLInputElement>(null), email: useRef<HTMLInputElement>(null), message: useRef<HTMLTextAreaElement>(null) };

  const check = (v: Record<Field, string>) => {
    const e: Partial<Record<Field, string>> = {};
    if (!v.name.trim()) e.name = t.missing.name;
    if (!v.email.trim()) e.email = t.missing.email;
    else if (!EMAIL.test(v.email.trim())) e.email = t.missing.emailBad;
    if (!v.message.trim()) e.message = t.missing.message;
    return e;
  };

  const set = (f: Field) => (ev: { target: { value: string } }) => {
    const next = { ...values, [f]: ev.target.value };
    setValues(next);
    if (checked) setErrors(check(next));
    if (status === "sent" || status === "error") { clearTimers(); setFading(false); setStatus("idle"); }
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    clearTimers();
    setFading(false);
    const form = e.currentTarget;
    const found = check(values);
    setChecked(true);
    setErrors(found);
    const first = (["name", "email", "message"] as Field[]).find((f) => found[f]);
    if (first) { refs[first].current?.focus(); return; }

    // the honeypot: people never see or reach it, so a tick means a bot. Act as if it went, send nothing.
    if ((form.elements.namedItem("botcheck") as HTMLInputElement | null)?.checked) {
      showSent();
      return;
    }
    if (!KEY) {
      if (process.env.NODE_ENV === "development") {
        console.warn("[ContactForm] NEXT_PUBLIC_WEB3FORMS_KEY is not set, so messages cannot be sent. Add it to .env.local (and to the Vercel project's environment variables), then restart the dev server.");
      }
      setStatus("error");
      return;
    }

    setStatus("sending");
    const name = values.name.trim();
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: KEY,
          name,
          email: values.email.trim(),
          message: values.message.trim(),
          subject: t.subject.replace("{name}", name),
          from_name: t.fromName,
          botcheck: false,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) throw new Error(data?.message ?? `HTTP ${res.status}`);
      setValues({ name: "", email: "", message: "" });
      setChecked(false);
      setErrors({});
      showSent();
    } catch {
      setStatus("error");
    }
  };

  const field = (f: Field) => ({
    id: `cf-${f}`,
    name: f,
    value: values[f],
    onChange: set(f),
    required: true,
    "aria-invalid": errors[f] ? true : undefined,
    "aria-describedby": errors[f] ? `cf-${f}-err` : undefined,
  });
  const err = (f: Field) => errors[f] && <span className="contact-err" id={`cf-${f}-err`}>{errors[f]}</span>;

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      <div className="contact-field">
        <label htmlFor="cf-name">{t.labels.name}</label>
        <input ref={refs.name} type="text" autoComplete="name" {...field("name")} />
        {err("name")}
      </div>
      <div className="contact-field">
        <label htmlFor="cf-email">{t.labels.email}</label>
        <input ref={refs.email} type="email" autoComplete="email" inputMode="email" spellCheck={false} {...field("email")} />
        {err("email")}
      </div>
      <div className="contact-field">
        <label htmlFor="cf-message">{t.labels.message}</label>
        <textarea ref={refs.message} rows={5} {...field("message")} />
        {err("message")}
      </div>
      {/* honeypot: off-screen, out of the tab order and hidden from screen readers */}
      <input type="checkbox" name="botcheck" className="contact-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="contact-send">
        <button type="submit" className="btn" disabled={status === "sending"} aria-disabled={status === "sending"}>
          {status === "sending" && <span className="contact-spin" aria-hidden="true" />}
          {status === "sending" ? t.sending : t.send}
        </button>
        <p className="contact-status" role="status" aria-live="polite">
          {status === "sending" && <span className="sr-only">{t.sending}</span>}
          {status === "sent" && <span className={fading ? "contact-ok fade" : "contact-ok"}>{t.success}</span>}
          {status === "error" && (
            <span className="contact-bad">
              {t.error} <a href={`mailto:${to}`}>{to}</a>
            </span>
          )}
        </p>
      </div>
    </form>
  );
}
