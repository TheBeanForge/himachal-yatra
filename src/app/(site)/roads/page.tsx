import Link from 'next/link';
import { Hero, JsonLd } from '@/components/parts';
import { RoadBoard } from '@/components/site';
import { getRoads, getSettings } from '@/lib/content';
import { MONTHS, nice, today } from '@/lib/format';
import { crumbs, pageMeta } from '@/lib/seo';
export const generateMetadata = () => pageMeta('/roads');
export default async function Roads() {
  const [roads, s] = await Promise.all([getRoads(), getSettings()]), month = Number(today().slice(5, 7));
  return <><JsonLd data={crumbs([['Roads', '/roads']])} /><Hero img="/photos/peaks.webp" alt="Snow peaks above a high valley" title="Is the road open?" text="Rohtang, Spiti and Leh roads by month. We check the real road again before every trip." crumbs={[['Roads']]} />
    {s.road_note && <section className="sec ink"><h2>Latest from our drivers</h2><p className="lead" style={{ marginTop: 10, whiteSpace: 'pre-line' }}>{s.road_note}</p>{s.road_note_date && <p style={{ marginTop: 8, color: '#a9c4cc' }}>Updated {nice(s.road_note_date)}</p>}</section>}
    <section className="sec"><RoadBoard roads={roads} month={month} /></section>
    <section className="sec" style={{ paddingTop: 0 }}><h2 style={{ marginBottom: 20 }}>The whole year</h2><div className="scroll"><div className="year"><div><b /> {MONTHS.map(m => <span key={m}>{m}</span>)}</div>{roads.map(r => <div key={r.id}><b>{r.name}</b>{MONTHS.map((m, i) => <i key={m} role="img" aria-label={`${m}: usually ${r.months.includes(i + 1) ? 'open' : 'closed'}`} className={r.months.includes(i + 1) ? 'o' : ''} />)}</div>)}</div></div><p style={{ margin: '14px 0 24px' }}>Dark means usually open. Snow and landslides can change any month.</p><Link className="btn" href="/book">Ask about my dates</Link></section></>;
}
