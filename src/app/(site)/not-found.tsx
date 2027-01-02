import Link from 'next/link';
import { Hero } from '@/components/parts';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <>
      <title>Page not found | Himachal Safar</title>
      <Hero
        img="/assets/photos/peaks.webp"
        title="Page not found"
        text="This page has moved or does not exist. Try one of these."
      />
      <section className="page-sec flex flex-wrap gap-2.5 !mt-3 md:gap-3">
        <Button asChild className="no-underline">
          <Link href="/trips">See all packages</Link>
        </Button>
        <Button asChild variant="outline" className="no-underline">
          <Link href="/cabs">Book a cab</Link>
        </Button>
        <Button asChild variant="outline" className="no-underline">
          <Link href="/contact">Contact us</Link>
        </Button>
      </section>
    </>
  );
}
