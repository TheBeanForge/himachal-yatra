import { can, currentUser, log } from '@/lib/auth';
import { rows } from '@/lib/db';
import { today } from '@/lib/format';

export async function GET() {
  const u = await currentUser();
  if (!u || !can(u, 'admin')) return new Response('Not allowed', { status: 403 });
  const list = await rows<Record<string, any>>(
    'SELECT id, created_at, customer_name, mobile, whatsapp, email, trip_destination, travelers, pickup_date, pickup_time, drop_date, estimated_price, status, source, notes FROM booking_enquiries WHERE deleted_at IS NULL ORDER BY id DESC',
  );
  // A leading quote stops a spreadsheet from running text that starts like a formula.
  const cell = (v: unknown) => {
    let s = String(v ?? '');
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const head = [
    'Id',
    'Received',
    'Name',
    'Mobile',
    'WhatsApp',
    'Email',
    'Trip',
    'Travellers',
    'Leaving',
    'Pickup time',
    'Back',
    'Estimate',
    'Status',
    'Source',
    'Notes',
  ];
  await log(u, 'enquiry', `downloaded ${list.length}`);
  return new Response(
    '\ufeff' + [head.map(cell).join(','), ...list.map(r => Object.values(r).map(cell).join(','))].join('\r\n'),
    {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="enquiries-${today()}.csv"`,
        'Cache-Control': 'no-store',
      },
    },
  );
}
