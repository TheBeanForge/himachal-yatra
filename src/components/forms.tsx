'use client';
import { useState, useTransition } from 'react';
import { askQuestion, type FormState } from '@/app/(site)/actions';
import { Trap } from './trap';

export function AskForm() {
  const [s, setS] = useState<FormState>({});
  const [busy, start] = useTransition();
  // Sent by hand, so a mistake never clears what was typed.
  return (
    <form
      method="post"
      onSubmit={e => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        start(async () => {
          const r = await askQuestion({}, f).catch(() => ({
            error: 'This did not send. Please check your internet and try again, or call us.',
          }));
          setS(r);
        });
      }}
      className="stack"
    >
      <div>
        <h2 className="text-2xl">Send a question</h2>
        <p className="mt-0.5 text-md text-muted-foreground">We reply on WhatsApp.</p>
      </div>
      {s.done ? (
        <p className="ok" role="status">
          {s.done.title}
        </p>
      ) : (
        <>
          <Trap />
          {s.error && (
            <p className="err" role="alert">
              {s.error}
            </p>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="f">
              Your name
              <input name="name" required autoComplete="name" />
            </label>
            <label className="f">
              WhatsApp number
              <input name="mobile" type="tel" required autoComplete="tel" />
            </label>
          </div>
          <label className="f">
            Your question
            <textarea name="question" rows={4} required maxLength={1000} />
          </label>
          <button className="btn" disabled={busy}>
            {busy ? 'Sending' : 'Send question'}
          </button>
        </>
      )}
    </form>
  );
}
