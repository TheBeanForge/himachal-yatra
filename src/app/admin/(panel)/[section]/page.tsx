import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Do } from '@/components/admin';
import { requireUser } from '@/lib/auth';
import { rows } from '@/lib/db';
import { photo, rs } from '@/lib/format';
import { PAGES, section } from '@/lib/sections';
import { setReview } from '../../actions';

/* eslint-disable @next/next/no-img-element */
const NAMES: Record<string, string> = {
  active: 'Shown',
  inactive: 'Hidden',
  pending: 'Waiting',
  approved: 'Approved',
  rejected: 'Not shown',
};

export default async function List({ params }: { params: Promise<{ section: string }> }) {
  const { section: key } = await params;
  const s = section(key);
  if (!s) notFound();
  await requireUser(s.role);
  const all = await rows<Record<string, any>>(`SELECT * FROM \`${s.table}\` ORDER BY ${s.order} LIMIT 500`);
  const list = key === 'pages' ? all.filter(r => PAGES.includes(r.path)) : all;
  const cell = (r: Record<string, any>, [k, , t]: (typeof s.list)[number]) => {
    const v = r[k];
    if (t === 'photo') return <img src={photo(v)} alt="" loading="lazy" />;
    if (t === 'money') return Number(v) > 0 ? k.startsWith('old_') ? <s>{rs(Number(v))}</s> : rs(Number(v)) : '';
    if (t === 'yes') return v ? 'Yes' : 'No';
    if (t === 'stars') return `${v} of 5`;
    if (t === 'status')
      return (
        <span className={`pill${['active', 'approved'].includes(v) ? ' good' : v === 'pending' ? ' wait' : ''}`}>
          {NAMES[v] ?? v}
        </span>
      );
    if (k === s.name)
      return (
        <Link href={`/admin/${key}/${r.id}`}>
          <b>{v}</b>
        </Link>
      );
    const x = String(v ?? '').replace(' 00:00:00', '');
    return x.length > 130 ? x.slice(0, 130) + '…' : x;
  };
  return (
    <>
      <div className="topline">
        <h1>{s.title}</h1>
        {s.add !== false && (
          <Link className="btn" href={`/admin/${key}/new`}>
            Add a {s.one}
          </Link>
        )}
      </div>
      <p className="mute">{s.intro}</p>
      {list.length ? (
        <div className="scroll">
          <table className="t">
            <thead>
              <tr>
                {s.list.map(c => (
                  <th key={c[0]} scope="col">
                    {c[1]}
                  </th>
                ))}
                {key === 'reviews' && <th scope="col">Decide</th>}
              </tr>
            </thead>
            <tbody>
              {list.map(r => (
                <tr key={r.id}>
                  {s.list.map(c => (
                    <td key={c[0]} data-l={c[1]}>
                      {cell(r, c)}
                    </td>
                  ))}
                  {key === 'reviews' && (
                    <td>
                      <span className="wrap" style={{ gap: 6 }}>
                        {r.status !== 'approved' && (
                          <Do label="Approve" action={setReview.bind(null, r.id, 'approved')} />
                        )}
                        {r.status !== 'rejected' && <Do label="Hide" action={setReview.bind(null, r.id, 'rejected')} />}
                      </span>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="lead" style={{ marginTop: 26 }}>
          Nothing here yet.
        </p>
      )}
    </>
  );
}
