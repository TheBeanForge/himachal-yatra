import Link from 'next/link';
import { Hero } from '@/components/parts';
export default function NotFound() { return <><title>Page not found | Himachal Safar</title><Hero img="/photos/peaks.webp" title="This road is closed" text="We could not find that page. These ones are open." /><section className="sec wrap"><Link className="btn" href="/trips">See all trips</Link><Link className="btn soft" href="/find-my-trip">Find my trip</Link><Link className="btn soft" href="/contact">Contact us</Link></section></>; }
