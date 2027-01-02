'use client';
import { Button } from '@/components/ui/button';

export default function Err({ reset }: { reset: () => void }) {
  return (
    <section className="page-sec flex flex-col items-start gap-3 !mt-8">
      <h1>Something went wrong</h1>
      <p className="text-lg text-muted-foreground">Please try again in a minute.</p>
      <Button onClick={reset}>Try again</Button>
    </section>
  );
}
