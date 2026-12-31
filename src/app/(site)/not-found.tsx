import Link from 'next/link';
import { Hero } from '@/components/parts';

export default function NotFound() {
  return (
    <>
      <title>Page not found | Himachal Safar</title>
      <Hero
        img="/assets/photos/peaks.webp"
        title="Page not found"
        text="This page has moved or does not exist. Try one of these."
      />
      <section className="page-sec wrap !mt-2">
        <Link className="btn" href="/trips">
          See all trips
        </Link>
        <Link className="btn soft" href="/cabs">
          Book a cab
        </Link>
        <Link className="btn soft" href="/contact">
          Contact us
        </Link>
      </section>
    </>
  );
}
