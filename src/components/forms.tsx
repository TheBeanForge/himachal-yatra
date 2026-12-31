'use client';
import { MessageSquareTextIcon, PhoneIcon, SendIcon, UserIcon } from 'lucide-react';
import { useState, useTransition } from 'react';
import { askQuestion, type FormState } from '@/app/(site)/actions';
import { Box } from './request-form';
import { Trap } from './trap';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';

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
      className="flex flex-1 flex-col gap-2.5 p-3.5 md:p-5"
    >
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
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Box icon={UserIcon} label="Your name">
              <Input name="name" required maxLength={100} autoComplete="name" placeholder="Full name" />
            </Box>
            <Box icon={PhoneIcon} label="WhatsApp number">
              <Input name="mobile" type="tel" required autoComplete="tel" placeholder="10-digit number" />
            </Box>
          </div>
          <Box icon={MessageSquareTextIcon} label="Your question" className="flex flex-1 flex-col">
            <Textarea
              name="question"
              required
              maxLength={1000}
              placeholder="Places, dates or anything you want to ask"
              className="min-h-36 flex-1 resize-none rounded-xl pt-6 pl-12"
            />
          </Box>
          <Button type="submit" disabled={busy} className="h-13 w-full rounded-xl text-lg">
            <SendIcon aria-hidden className="size-5" />
            {busy ? 'Sending' : 'Send question'}
          </Button>
        </>
      )}
    </form>
  );
}
