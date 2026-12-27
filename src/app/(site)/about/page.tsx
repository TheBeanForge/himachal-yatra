import Link from 'next/link';
import { Hero, JsonLd } from '@/components/parts';
import { getSettings } from '@/lib/content';
import { agencyLd, crumbs, pageMeta } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/about');
export default async function About() {
  const s = await getSettings();
  return <><JsonLd data={crumbs([['About us', '/about']])} /><JsonLd data={await agencyLd()} /><Hero img="/photos/hut.webp" alt="A stone hut on a snowy ridge" title="We live where you go on holiday" text={`Himachal Safar is a travel desk in ${s.agency_location || 'Bilaspur, Himachal Pradesh'}, planning private trips since 2016.`} crumbs={[['About us']]} />
    <section className="sec grid wide" style={{ ['--min' as string]: '340px' }}><div><h2>Who you are travelling with</h2></div><div className="stack" style={{ fontSize: 18 }}>{s.founders && <p>Himachal Safar was founded by {s.founders.replace('&', 'and')}. They know the mountain roads of Himachal in every season.</p>}{s.founder_message && <p style={{ whiteSpace: 'pre-line' }}>{s.founder_message}</p>}<p>There is no middleman. The people who plan your route are the ones who answer your message, from the first question to the last drop.</p></div></section>
    <section className="sec deep"><h2 style={{ marginBottom: 28 }}>How we keep you safe on the road</h2><div className="grid wide" style={{ ['--min' as string]: '230px', gap: 30 }}>{[['We check the road first', 'Snow, landslides and closures are checked before we confirm, not after you arrive.'], ['Drivers who know the hills', 'They drive these bends, passes and snow routes in every season.'], ['The right cab for the road', 'We send an SUV for Spiti and Ladakh, never a sedan.'], ['Time to get used to height', 'High routes climb in steps, with nights in between.'], ['If the road shuts, you choose', 'When we cancel for weather, take a full refund of the advance or new dates.']].map(([a, b]) => <div key={a}><h3 style={{ marginBottom: 6 }}>{a}</h3><p>{b}</p></div>)}</div></section>
    <section className="sec"><div className="wrap" style={{ justifyContent: 'space-between' }}><h2>Come and see it</h2><Link className="btn" href="/trips">See trips</Link></div></section></>;
}
