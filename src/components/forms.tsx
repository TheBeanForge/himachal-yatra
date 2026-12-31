'use client';
import { useActionState } from 'react';
import { askQuestion, type FormState } from '@/app/(site)/actions';
const Trap = () => <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>;
const none: FormState = {};
const Note = ({ s }: { s: FormState }) => s.error ? <p className="err" role="alert">{s.error}</p> : null;
const Done = ({ s }: { s: FormState }) => <p className="ok" role="status">{s.done!.title}</p>;
export function AskForm() {
  const [s, act, busy] = useActionState(askQuestion, none);
  return <form action={act} className="stack"><h2 style={{ fontSize: 'calc(27px * var(--fit))' }}>Ask us anything</h2>{s.done ? <Done s={s} /> : <><Trap /><Note s={s} /><label className="f">Your name<input name="name" required autoComplete="name" /></label><label className="f">WhatsApp number<input name="mobile" type="tel" required autoComplete="tel" /></label><label className="f">Your question<textarea name="question" rows={4} required maxLength={1000} /></label><button className="btn" disabled={busy}>Send question</button></>}</form>;
}
