import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Do, Form, Sure } from '@/components/admin';
import { can, requireUser } from '@/lib/auth';
import { rows, run } from '@/lib/db';
import { clock, enquiryNo, nice, rs } from '@/lib/format';
import { STATUS } from '@/lib/sections';
import { binEnquiry, purgeEnquiry, saveEnquiry } from '../../../actions';

export default async function P({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser();
  const id = Number((await params).id) || 0;
  const e = (
    await rows<Record<string, any>>(
      'SELECT e.*, p.city, v.vehicle_name FROM booking_enquiries e LEFT JOIN pickup_locations p ON p.id=e.pickup_location_id LEFT JOIN vehicles v ON v.id=e.vehicle_id WHERE e.id=?',
      [id],
    )
  )[0];
  if (!e) notFound();
  if (!e.is_read) await run('UPDATE booking_enquiries SET is_read=1 WHERE id=?', [id]);
  let q: any = {};
  try {
    q = (typeof e.breakdown_json === 'string' ? JSON.parse(e.breakdown_json) : e.breakdown_json) || {};
  } catch {}
  const chat = String(e.whatsapp || e.mobile);
  const d = chat.replace(/\D/g, '');
  const wa = chat.startsWith('+') ? d : '91' + d.slice(-10);
  const number = enquiryNo(id, String(e.created_at).slice(0, 4));
  const text = `Hi ${e.customer_name}, this is Himachal Safar about your enquiry ${number}, ${e.trip_destination || 'trip'}${e.pickup_date ? ` from ${nice(e.pickup_date)}` : ''}.`;
  const sums: [string, number][] = [
    [e.package_id ? 'Trip, one sedan' : 'Trip', e.package_cost],
    [e.vehicle_name || 'Cab', e.vehicle_cost],
    [q.seasonName || 'Extra charges', e.extra_charges],
    ['Tax', e.tax_amount],
  ];
  return (
    <>
      <p>
        <Link href="/admin/enquiries">← Enquiries</Link>
      </p>
      <div className="topline" style={{ marginTop: 8 }}>
        <h1>{e.customer_name}</h1>
        <span className="wrap">
          <a
            className="btn"
            href={`https://wa.me/${wa}?text=${encodeURIComponent(text)}`}
            target="_blank"
            rel="noopener"
          >
            Open WhatsApp
          </a>
          <a className="btn soft" href={`tel:${e.mobile}`}>
            Call
          </a>
          {e.deleted_at ? (
            <>
              <Do label="Restore" action={binEnquiry.bind(null, id, true)} />
              {can(u, 'admin') && (
                <Sure action={purgeEnquiry.bind(null, id)} label="Delete for good" yes="Yes, delete for good" />
              )}
            </>
          ) : (
            <Sure action={binEnquiry.bind(null, id, false)} label="Move to bin" yes="Yes, move to bin" />
          )}
        </span>
      </div>
      <p className="mute">
        {number}. Received {nice(e.created_at)}
        {e.deleted_at ? '. In the bin.' : ''}
      </p>
      <div className="split" style={{ marginTop: 10 }}>
        <div className="main" style={{ flexBasis: 420 }}>
          <Form action={saveEnquiry.bind(null, id)}>
            <div className="cols-auto" style={{ ['--min' as string]: '210px', gap: 16 }}>
              <label className="f">
                Status
                <select name="status" defaultValue={e.status}>
                  {Object.entries(STATUS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label className="f">
                Price in rupees
                <input name="estimated_price" type="number" step="any" min="0" defaultValue={e.estimated_price ?? ''} />
              </label>
              <label className="f">
                Name
                <input name="customer_name" defaultValue={e.customer_name} required />
              </label>
              <label className="f">
                Mobile
                <input name="mobile" defaultValue={e.mobile} required />
              </label>
              <label className="f">
                Trip
                <input name="trip_destination" defaultValue={e.trip_destination ?? ''} />
              </label>
              <label className="f">
                Leaving on
                <input name="pickup_date" type="date" defaultValue={e.pickup_date ?? ''} />
              </label>
              <label className="f">
                Travellers
                <input name="travelers" type="number" min="1" defaultValue={e.travelers} />
              </label>
            </div>
            <label className="f">
              Notes
              <textarea name="notes" rows={6} defaultValue={e.notes ?? ''} />
            </label>
          </Form>
        </div>
        <div className="side road">
          <h2 style={{ marginBottom: 12 }}>What the guest sent</h2>
          <div className="stack" style={{ gap: 6 }}>
            {e.whatsapp && <p>WhatsApp {e.whatsapp}</p>}
            {e.email && (
              <p>
                <a href={`mailto:${e.email}`}>{e.email}</a>
              </p>
            )}
            {e.pickup_time && <p>Pickup at {clock(e.pickup_time)}</p>}
            {e.source === 'cab' && <p>Car: {e.vehicle_name || 'asked us to suggest one'}</p>}
            {e.pickup_date && (
              <p>
                {nice(e.pickup_date)}
                {e.drop_date ? ` to ${nice(e.drop_date)}` : ''}
              </p>
            )}
            {(e.city || e.pickup_custom) && <p>Pickup from {e.city || e.pickup_custom}</p>}
            {sums
              .filter(x => Number(x[1]) > 0)
              .map(([k, v]) => (
                <div className="row" key={k}>
                  <span>{k}</span>
                  <b>{rs(v)}</b>
                </div>
              ))}
            {q.total > 0 && (
              <>
                <div className="row">
                  <b>Total</b>
                  <b>{rs(q.total)}</b>
                </div>
              </>
            )}
            {!(q.total > 0) && <p>No price was shown for this one.</p>}
          </div>
        </div>
      </div>
    </>
  );
}
