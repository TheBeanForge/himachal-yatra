import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { getPages, getReviews, getSettings, getTrips, isPlaceholderPhone } from '@/lib/content';
import { SITE } from '@/lib/seo';

export default async function P() {
  await requireUser('admin');
  const [s, trips, pages, reviews] = await Promise.all([getSettings(), getTrips(), getPages(), getReviews()]);
  const all = [
    ...pages.map(p => ({ n: p.name, p: p.path, e: '/admin/pages', t: p.title, d: p.description })),
    ...trips.map(p => ({
      n: p.name,
      p: `/trips/${p.slug}`,
      e: `/admin/trips/${p.id}`,
      t: p.seoTitle,
      d: p.seoDescription,
    })),
  ];
  const seen = new Map<string, number>();
  all.forEach(x => x.t && seen.set(x.t, (seen.get(x.t) ?? 0) + 1));
  const bad = all
    .map(x => ({
      ...x,
      w: [
        !x.t && 'no Google title',
        x.t.length > 60 && 'title is long',
        x.t && seen.get(x.t)! > 1 && 'same title as another page',
        !x.d && 'no description',
        x.d && x.d.length < 70 && 'description is short',
        x.d.length > 170 && 'description is long',
      ]
        .filter(Boolean)
        .join(', '),
    }))
    .filter(x => x.w);
  const checks: [boolean, string, string][] = [
    [
      SITE.startsWith('https://') && !SITE.includes('localhost'),
      'The website runs on your real https address',
      '/admin/seo',
    ],
    [!isPlaceholderPhone(s.agency_phone || '9876543210'), 'Your real phone number is set', '/admin/settings'],
    [!!s.google_verification, 'Search Console code is added', '/admin/settings'],
    [!!s.google_profile, 'Google Business Profile is linked', '/admin/settings'],
    [process.env.TRACKING === 'on' && !!s.ga4_id, 'Visitor counting is on', '/admin/settings'],
    [reviews.length >= 5, `At least five real reviews are approved (now ${reviews.length})`, '/admin/reviews'],
    [!bad.length, 'Every page has a good Google title and description', '/admin/pages'],
  ];
  return (
    <>
      <h1>Google</h1>
      <p className="mute">
        {all.length} pages are in your sitemap. Google decides the order of results, so nobody can promise first place.
        These steps give you the best chance.
      </p>
      <ul className="checks">
        {checks.map(([ok, t, h]) => (
          <li key={t}>
            <span className={`pill${ok ? ' good' : ' wait'}`}>{ok ? 'Done' : 'To do'}</span>
            {ok || h === '/admin/seo' ? <span>{t}</span> : <Link href={h}>{t}</Link>}
          </li>
        ))}
      </ul>
      <h2 style={{ fontSize: 24, marginTop: 36 }}>Pages to improve</h2>
      {bad.length ? (
        <div className="scroll">
          <table className="t">
            <thead>
              <tr>
                <th>Page</th>
                <th>What to fix</th>
              </tr>
            </thead>
            <tbody>
              {bad.map(b => (
                <tr key={b.p}>
                  <td>
                    <Link href={b.e}>
                      <b>{b.n}</b>
                    </Link>
                    <br />
                    {b.p}
                  </td>
                  <td>{b.w}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p style={{ marginTop: 10 }}>All titles and descriptions look good.</p>
      )}
      <p style={{ marginTop: 24 }}>
        <a href="/sitemap.xml" target="_blank">
          Open the sitemap
        </a>
      </p>
    </>
  );
}
