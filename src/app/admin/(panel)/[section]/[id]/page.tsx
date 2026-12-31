import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Editor, Sure } from '@/components/admin';
import { can, requireUser } from '@/lib/auth';
import { rows } from '@/lib/db';
import { section, SITE_PHOTOS } from '@/lib/sections';
import { SITE } from '@/lib/seo';
import { deleteItem, saveItem } from '../../../actions';

export default async function Edit({
  params,
  searchParams,
}: {
  params: Promise<{ section: string; id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { section: key, id: raw } = await params;
  const s = section(key);
  if (!s) notFound();
  const u = await requireUser(s.role);
  const id = raw === 'new' ? 0 : Number(raw);
  if (!Number.isInteger(id) || (!id && (raw !== 'new' || s.add === false))) notFound();
  const row = id ? (await rows<Record<string, any>>(`SELECT * FROM \`${s.table}\` WHERE id=?`, [id]))[0] : {};
  if (!row) notFound();
  if (key === 'trips' && row.description)
    row.description = String(row.description)
      .split('•')
      .map(x => x.trim())
      .join(', ');
  const [photos, places] = await Promise.all([
    rows<{ filename: string }>('SELECT filename FROM photos ORDER BY id DESC LIMIT 300'),
    rows<{ dest_key: string; name: string }>('SELECT dest_key, name FROM destinations ORDER BY sort_order'),
  ]);
  const link = id && s.path ? s.path(row) : '';
  const live = !!id && !!link && (s.view ? s.view(row) : true);
  return (
    <>
      <p>
        <Link href={`/admin/${key}`}>← {s.title}</Link>
      </p>
      <div className="topline" style={{ marginTop: 8 }}>
        <h1>{id ? row[s.name] : `New ${s.one}`}</h1>
        <span className="wrap">
          {live && (
            <a className="btn soft" href={link} target="_blank">
              See it on the website
            </a>
          )}
          {id > 0 && s.remove !== false && can(u, 'admin') && (
            <Sure action={deleteItem.bind(null, key, id)} label="Delete" yes={`Yes, delete this ${s.one} for good`} />
          )}
        </span>
      </div>
      {(await searchParams).saved && (
        <p className="ok" role="status">
          Added.
        </p>
      )}
      <Editor
        key={id}
        fields={s.fields.filter(f => !f.only || f.only.includes(row.path))}
        row={row}
        seo={s.seo}
        site={SITE}
        path={link || '/new-page'}
        action={saveItem.bind(null, key, id)}
        lib={{
          photos: [...photos.map(p => p.filename), ...SITE_PHOTOS],
          places: places.map(p => [p.dest_key, p.name]),
        }}
      />
    </>
  );
}
