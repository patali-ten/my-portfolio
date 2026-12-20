"use client";

import { useState } from "react";

/**
 * No backend: submitting opens the visitor's email app with the message already written,
 * addressed to `to`. Swap for a form service (e.g. Formspree) later if you want in-page sending.
 */
export default function ContactForm({ to, greeting }: { to: string; greeting: string }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = `${greeting} from ${name.trim()}`;
    const body = `${message.trim()}\n\n${name.trim()}`;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <label>
        <span>Your name</span>
        <input type="text" name="name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>
        <span>Message</span>
        <textarea name="message" rows={5} required value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>
      <div className="contact-send">
        <button type="submit" className="btn">Send message</button>
        <p className="contact-hint">
          Opens your email app, ready to send. Or write to <a href={`mailto:${to}`}>{to}</a>
        </p>
      </div>
    </form>
  );
}
