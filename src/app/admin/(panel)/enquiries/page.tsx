import Link from 'next/link';
import { Form } from '@/components/admin';
import { can, requireUser } from '@/lib/auth';
import { rows } from '@/lib/db';
import { enquiryNo, nice, rs } from '@/lib/format';
import { STATUS } from '@/lib/sections';
import { addLead } from '../../actions';

export default async function P({
  searchParams,
}: {
  searchParams: Promise<{ show?: string; q?: string; page?: string }>;
}) {
  const u = await requireUser();
  const { show = '', q = '', page: pg } = await searchParams;
  const page = Math.max(1, Math.min(9999, parseInt(pg || '') || 1));
  const size = 50;
  const bin = show === 'bin';
  const where = [bin ? 'deleted_at IS NOT NULL' : 'deleted_at IS NULL'];
  const ps: (string | number)[] = [];
  if (STATUS[show]) {
    where.push('status=?');
    ps.push(show);
  }
  if (q.trim()) {
    const l = `%${q
      .trim()
      .slice(0, 60)
      .replace(/[\\%_]/g, '\\$&')}%`;
    where.push('(customer_name LIKE ? OR mobile LIKE ? OR trip_destination LIKE ? OR id=?)');
    ps.push(l, l, l, Number(q.trim().match(/^HS-\d{4}-(\d+)$/i)?.[1] ?? 0));
  }
  const [list, counts, [{ n }]] = await Promise.all([
    rows<Record<string, any>>(
      `SELECT * FROM booking_enquiries WHERE ${where.join(' AND ')} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...ps, size, (page - 1) * size],
    ),
    rows<{ status: string; n: number }>(
      'SELECT status, COUNT(*) n FROM booking_enquiries WHERE deleted_at IS NULL GROUP BY status',
    ),
    rows<{ n: number }>(`SELECT COUNT(*) n FROM booking_enquiries WHERE ${where.join(' AND ')}`, ps),
  ]);
  const c = Object.fromEntries(counts.map(x => [x.status, x.n]));
  const all = counts.reduce((a, x) => a + x.n, 0);
  const url = (p: number) => `/admin/enquiries?${new URLSearchParams({ show, q, page: String(p) })}`;
  return (
    <>
      <div className="topline">
        <h1>Enquiries</h1>
        {can(u, 'admin') && (
          <a className="btn soft" href="/admin/enquiries/export">
            Download as a sheet
          </a>
        )}
      </div>
      <nav className="tabs" aria-label="Filter">
        {[['', `All ${all}`], ...Object.entries(STATUS).map(([k, v]) => [k, `${v} ${c[k] ?? 0}`]), ['bin', 'Bin']].map(
          ([k, v]) => (
            <Link
              key={k}
              className="chip"
              aria-current={show === k ? 'page' : undefined}
              href={k ? `/admin/enquiries?show=${k}` : '/admin/enquiries'}
            >
              {v}
            </Link>
          ),
        )}
      </nav>
      <form className="wrap" style={{ marginTop: 16 }}>
        <input type="hidden" name="show" value={show} />
        <input
          className="in-f"
          style={{ width: 300, margin: 0 }}
          name="q"
          defaultValue={q}
          placeholder="Name, number or trip"
          aria-label="Search enquiries"
        />
        <button className="btn soft">Search</button>
      </form>
      <details className="day" style={{ marginTop: 16 }}>
        <summary>Add someone who called</summary>
        <div style={{ padding: '0 20px 20px' }}>
          <Form action={addLead} button="Add">
            <div className="cols-auto" style={{ ['--min' as string]: '200px', gap: 14 }}>
              <label className="f">
                Name
                <input name="customer_name" required />
              </label>
              <label className="f">
                Mobile
                <input name="mobile" type="tel" required />
              </label>
              <label className="f">
                Trip
                <input name="trip_destination" />
              </label>
            </div>
            <label className="f">
              Notes
              <textarea name="notes" rows={2} />
            </label>
          </Form>
        </div>
      </details>
      {list.length ? (
        <div className="scroll">
          <table className="t">
            <thead>
              <tr>
                <th>Guest</th>
                <th>Trip</th>
                <th>Leaving</th>
                <th>Estimate</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map(e => (
                <tr key={e.id}>
                  <td>
                    <Link href={`/admin/enquiries/${e.id}`}>
                      <b>{e.customer_name}</b>
                    </Link>
                    {!e.is_read && (
                      <>
                        {' '}
                        <span className="pill new">Unread</span>
                      </>
                    )}
                    <br />
                    {e.mobile}
                    <br />
                    <span className="mute">{enquiryNo(e.id, String(e.created_at).slice(0, 4))}</span>
                  </td>
                  <td>
                    {e.trip_destination}
                    <br />
                    <span className="mute">
                      {e.source === 'question'
                        ? 'Asked a question'
                        : e.source === 'cab'
                          ? 'Cab request'
                          : `${e.travelers} people`}
                    </span>
                  </td>
                  <td>{e.pickup_date ? nice(e.pickup_date) : ''}</td>
                  <td>{e.estimated_price ? rs(e.estimated_price) : ''}</td>
                  <td>
                    <span className={`pill${e.status === 'confirmed' ? ' good' : e.status === 'new' ? ' wait' : ''}`}>
                      {STATUS[e.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="lead" style={{ marginTop: 26 }}>
          Nothing here.
        </p>
      )}
      {n > size && (
        <p className="wrap" style={{ marginTop: 18 }}>
          {page > 1 && (
            <Link className="chip" href={url(page - 1)}>
              Newer
            </Link>
          )}
          {page * size < n && (
            <Link className="chip" href={url(page + 1)}>
              Older
            </Link>
          )}
          <span>{n} in total</span>
        </p>
      )}
    </>
  );
}
