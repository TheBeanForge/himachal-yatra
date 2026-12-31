import { Form, Uploader } from '@/components/admin';
import { requireUser } from '@/lib/auth';
import { rows } from '@/lib/db';
import { photo } from '@/lib/format';
import { deletePhoto, editPhoto } from '../../actions';

/* eslint-disable @next/next/no-img-element */
export default async function P() {
  await requireUser('admin');
  const [list, pl] = await Promise.all([
    rows<Record<string, any>>('SELECT * FROM photos ORDER BY id DESC LIMIT 300'),
    rows<{ dest_key: string; name: string }>('SELECT dest_key, name FROM destinations ORDER BY sort_order'),
  ]);
  const places: [string, string][] = [
    ['certificates', 'Certificates page'],
    ...pl.map(p => [p.dest_key, p.name] as [string, string]),
  ];
  return (
    <>
      <h1>Photos</h1>
      <p className="mute">
        We shrink every photo so pages stay fast. A clear description helps people find you in Google Images.
      </p>
      <Uploader places={places} />
      {!list.length && (
        <p className="lead" style={{ marginTop: 26 }}>
          No photos yet. Your own trip photos work better than stock ones.
        </p>
      )}
      <div className="photos">
        {list.map(p => (
          <div key={p.id}>
            <img src={photo(p.filename)} alt={p.caption} loading="lazy" />
            <Form className="stack" action={editPhoto.bind(null, p.id)}>
              <label className="f" style={{ marginTop: 8 }}>
                What is in the photo
                <input name="caption" defaultValue={p.caption} maxLength={200} />
              </label>
              <label className="f">
                Gallery
                <select name="destination" defaultValue={p.destination}>
                  <option value="general">No gallery</option>
                  {places.map(x => (
                    <option key={x[0]} value={x[0]}>
                      {x[1]}
                    </option>
                  ))}
                </select>
              </label>
            </Form>
            <details style={{ marginTop: 8 }}>
              <summary>Delete</summary>
              <Form className="stack" button="Yes, delete it" action={deletePhoto.bind(null, p.id)}>
                <span />
              </Form>
            </details>
          </div>
        ))}
      </div>
    </>
  );
}
