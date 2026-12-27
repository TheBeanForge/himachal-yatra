import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Do, Form } from '@/components/admin';
import { requireUser } from '@/lib/auth';
import { rows } from '@/lib/db';
import { monthRange, months, photo, rs } from '@/lib/format';
import { section } from '@/lib/sections';
import { getSettings } from '@/lib/content';
import { saveSettings, setReview } from '../../actions';
/* eslint-disable @next/next/no-img-element */
const NAMES: Record<string, string> = { active: 'Shown', inactive: 'Hidden', published: 'Published', draft: 'Draft', pending: 'Waiting', approved: 'Approved', rejected: 'Not shown', open: 'Open', closed: 'Closed', unknown: 'Usual months' };
export default async function List({ params }: { params: Promise<{ section: string }> }) {
  const { section: key } = await params, s = section(key); if (!s) notFound(); await requireUser(s.role);
  const list = await rows<Record<string, any>>(`SELECT * FROM \`${s.table}\` ORDER BY ${s.order} LIMIT 500`), note = key === 'roads' ? (await getSettings()).road_note : '';
  const cell = (r: Record<string, any>, [k, , t]: (typeof s.list)[number]) => { const v = r[k]; if (t === 'photo') return <img src={photo(v)} alt="" loading="lazy" />; if (t === 'money') return Number(v) > 0 ? (k.startsWith('old_') ? <s>{rs(Number(v))}</s> : rs(Number(v))) : ''; if (t === 'yes') return v ? 'Yes' : 'No'; if (t === 'months') return monthRange(months(v)); if (t === 'stars') return `${v} of 5`; if (t === 'status') return <span className={`pill${['active', 'published', 'approved', 'open'].includes(v) ? ' good' : v === 'pending' ? ' wait' : ''}`}>{NAMES[v] ?? v}</span>; if (k === s.name) return <Link href={`/admin/${key}/${r.id}`}><b>{v}</b></Link>; const x = String(v ?? '').replace(' 00:00:00', ''); return x.length > 130 ? x.slice(0, 130) + '…' : x; };
  return <><div className="topline"><h1>{s.title}</h1>{s.add !== false && <Link className="btn" href={`/admin/${key}/new`}>Add a {s.one}</Link>}</div><p className="mute">{s.intro}</p>
    {key === 'roads' && <Form action={saveSettings} button="Save the note"><input type="hidden" name="_only" value="road_note" /><label className="f">Latest note from your drivers<textarea name="road_note" rows={3} defaultValue={note} placeholder="Rohtang is closed from today. Sissu is open through the Atal Tunnel." /><span className="hint">Shown at the top of the Roads page with today’s date. Clear it to hide it.</span></label></Form>}
    {list.length ? <div className="scroll"><table className="t"><thead><tr>{s.list.map(c => <th key={c[0]} scope="col">{c[1]}</th>)}{key === 'reviews' && <th scope="col">Decide</th>}</tr></thead><tbody>{list.map(r => <tr key={r.id}>{s.list.map(c => <td key={c[0]} data-l={c[1]}>{cell(r, c)}</td>)}{key === 'reviews' && <td><span className="wrap" style={{ gap: 6 }}>{r.status !== 'approved' && <Do label="Approve" action={setReview.bind(null, r.id, 'approved')} />}{r.status !== 'rejected' && <Do label="Hide" action={setReview.bind(null, r.id, 'rejected')} />}</span></td>}</tr>)}</tbody></table></div> : <p className="lead" style={{ marginTop: 26 }}>Nothing here yet.</p>}</>;
}
