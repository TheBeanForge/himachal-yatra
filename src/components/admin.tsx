'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useActionState, useRef, useState, useTransition } from 'react';
import { addPhoto, type State } from '@/app/admin/actions';
import { MONTHS, months, photo } from '@/lib/format';
import type { Field } from '@/lib/sections';

type Row = Record<string, any>;
export type Lib = { photos: string[]; places: [string, string][] };

export function Nav({ items }: { items: ([string, string, number?] | string)[] }) {
  const p = usePathname();
  return (
    <>
      {items.map(i =>
        typeof i === 'string' ? (
          <p key={i}>{i}</p>
        ) : (
          <Link
            key={i[0]}
            href={`/admin/${i[0]}`}
            aria-current={p === `/admin/${i[0]}` || p.startsWith(`/admin/${i[0]}/`) ? 'page' : undefined}
          >
            {i[1]}
            {i[2] ? <span className="count">{i[2]}</span> : null}
          </Link>
        ),
      )}
    </>
  );
}

/** On a phone the menu folds away behind one button. */
export function Side({ brand, children }: { brand: string; children: React.ReactNode }) {
  const p = usePathname();
  const [open, setOpen] = useState('');
  const on = open === p;
  return (
    <>
      <div className="adm-top">
        <Link className="logo" href="/admin/enquiries">
          {brand}
        </Link>
        <button type="button" aria-expanded={on} onClick={() => setOpen(on ? '' : p)}>
          {on ? 'Close' : 'Menu'}
        </button>
      </div>
      <div className={`adm-nav${on ? ' open' : ''}`}>{children}</div>
    </>
  );
}

const Note = ({ s }: { s: State }) =>
  s.error ? (
    <p className="err" role="alert">
      {s.error}
    </p>
  ) : s.ok ? (
    <p className="ok" role="status">
      {s.ok}
    </p>
  ) : null;

/** A form that keeps what you typed when something needs fixing. */
export function Form({
  action,
  children,
  button = 'Save',
  className = 'form',
}: {
  action: (s: State, f: FormData) => Promise<State>;
  children: React.ReactNode;
  button?: string;
  className?: string;
}) {
  const [s, setS] = useState<State>({});
  const [busy, start] = useTransition();
  return (
    <form
      className={className}
      onSubmit={e => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        start(async () => {
          const r = await action({}, f);
          setS(r ?? {});
        });
      }}
    >
      {children}
      <Note s={s} />
      <div>
        <button className="btn" disabled={busy}>
          {busy ? 'Saving' : button}
        </button>
      </div>
    </form>
  );
}

export function Sure({
  action,
  label,
  yes,
  small,
}: {
  action: () => Promise<unknown>;
  label: string;
  yes: string;
  small?: boolean;
}) {
  const [ask, setAsk] = useState(false);
  const [busy, start] = useTransition();
  const c = small ? 'mini' : 'btn soft';
  return ask ? (
    <span className="wrap">
      <button
        type="button"
        className="mini bad"
        disabled={busy}
        onClick={() =>
          start(async () => {
            await action();
          })
        }
      >
        {yes}
      </button>
      <button type="button" className="mini" onClick={() => setAsk(false)}>
        Keep it
      </button>
    </span>
  ) : (
    <button type="button" className={c} onClick={() => setAsk(true)}>
      {label}
    </button>
  );
}

export function Do({ action, label }: { action: () => Promise<unknown>; label: string }) {
  const [busy, start] = useTransition();
  return (
    <button
      type="button"
      className="mini"
      disabled={busy}
      onClick={() =>
        start(async () => {
          await action();
        })
      }
    >
      {label}
    </button>
  );
}

function Pairs({ name, cols, value }: { name: string; cols: string[]; value: string }) {
  const [list, set] = useState<string[][]>(() => {
    try {
      return JSON.parse(value || '[]') || [];
    } catch {
      return [];
    }
  });
  const put = (i: number, j: number, v: string) =>
    set(list.map((r, a) => (a === i ? cols.map((_, b) => (b === j ? v : (r[b] ?? ''))) : r)));
  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(list)} />
      {list.map((r, i) => (
        <div key={i} className={`pair${cols.length === 3 ? ' three' : ''}`}>
          {cols.map((c, j) =>
            j === 1 ? (
              <textarea
                key={j}
                className="in-f"
                rows={2}
                aria-label={`${c}, row ${i + 1}`}
                placeholder={c}
                value={r[j] ?? ''}
                onChange={e => put(i, j, e.target.value)}
              />
            ) : (
              <input
                key={j}
                className="in-f"
                aria-label={`${c}, row ${i + 1}`}
                placeholder={c}
                value={r[j] ?? ''}
                onChange={e => put(i, j, e.target.value)}
              />
            ),
          )}
          <span className="wrap" style={{ gap: 4, flexWrap: 'nowrap' }}>
            {i > 0 && (
              <button
                type="button"
                className="mini"
                aria-label={`Move row ${i + 1} up`}
                onClick={() => {
                  const n = [...list];
                  [n[i - 1], n[i]] = [n[i], n[i - 1]];
                  set(n);
                }}
              >
                ↑
              </button>
            )}
            <button
              type="button"
              className="mini bad"
              aria-label={`Remove row ${i + 1}`}
              onClick={() => set(list.filter((_, a) => a !== i))}
            >
              ×
            </button>
          </span>
        </div>
      ))}
      <button
        type="button"
        className="mini"
        style={{ marginTop: 10 }}
        onClick={() => set([...list, cols.map(() => '')])}
      >
        Add a row
      </button>
    </div>
  );
}

/* eslint-disable @next/next/no-img-element */
function PhotoPick({ name, value, photos }: { name: string; value: string; photos: string[] }) {
  const [v, set] = useState(value);
  const [more, setMore] = useState<string[]>([]);
  const [err, setErr] = useState('');
  const [busy, start] = useTransition();
  return (
    <div>
      <input type="hidden" name={name} value={v} />
      {v && (
        <img
          src={photo(v)}
          alt="Chosen photo"
          style={{ height: 150, width: 240, objectFit: 'cover', borderRadius: 8, marginTop: 8 }}
        />
      )}
      <div className="wrap" style={{ marginTop: 10 }}>
        <label className="mini" style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
          {busy ? 'Uploading' : 'Upload a new photo'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            style={{ position: 'absolute', opacity: 0, width: 1 }}
            onChange={e => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file)
                start(async () => {
                  const f = new FormData();
                  f.set('file', file);
                  const r = await addPhoto(f);
                  if (r.name) {
                    setMore([r.name, ...more]);
                    set(r.name);
                    setErr('');
                  } else setErr(r.error || 'Upload failed.');
                });
            }}
          />
        </label>
        {v && (
          <button type="button" className="mini" onClick={() => set('')}>
            Remove
          </button>
        )}
      </div>
      {err && (
        <p className="err" role="alert" style={{ marginTop: 8 }}>
          {err}
        </p>
      )}
      <details style={{ marginTop: 10 }}>
        <summary>Choose from your photos</summary>
        <div className="pick">
          {[...more, ...photos].map(p => (
            <button
              type="button"
              key={p}
              aria-pressed={p === v}
              aria-label={`Use ${p.replace('site:', '')}`}
              onClick={() => set(p)}
            >
              <img src={photo(p)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}

function Input({ f, row, lib }: { f: Field; row: Row; lib: Lib }) {
  const v = row[f.key] ?? '';
  const wide = ['long', 'pairs', 'photo', 'months'].includes(f.type) ? ' full' : '';
  const help = f.help && <span className="hint">{f.help}</span>;
  if (f.type === 'check')
    return (
      <div>
        <label className="tick">
          <input type="checkbox" name={f.key} defaultChecked={row.id ? !!v : f.key === 'active'} />
          {f.label}
        </label>
        {help}
      </div>
    );
  if (f.type === 'months') {
    const on = months(String(v));
    return (
      <fieldset className="full" style={{ border: 0, padding: 0, display: 'block' }}>
        <b style={{ fontWeight: 600 }}>{f.label}</b>
        <div className="monthpick">
          {MONTHS.map((m, i) => (
            <label key={m}>
              <input type="checkbox" name={f.key} value={i + 1} defaultChecked={on.includes(i + 1)} />
              <span>{m}</span>
            </label>
          ))}
        </div>
        {help}
      </fieldset>
    );
  }
  if (f.type === 'pairs')
    return (
      <div className="full">
        <b style={{ fontWeight: 600 }}>{f.label}</b>
        {help}
        <Pairs name={f.key} cols={f.cols!} value={String(v)} />
      </div>
    );
  if (f.type === 'photo')
    return (
      <div className="full">
        <b style={{ fontWeight: 600 }}>{f.label}</b>
        <PhotoPick name={f.key} value={String(v)} photos={lib.photos} />
        {help}
      </div>
    );
  if (f.type === 'select') {
    const o = f.optionsFrom ? [['', 'None'] as [string, string], ...lib.places] : f.options!;
    return (
      <label className="f">
        {f.label}
        <select name={f.key} defaultValue={String(v || o[0][0])}>
          {o.map(x => (
            <option key={x[0]} value={x[0]}>
              {x[1]}
            </option>
          ))}
        </select>
        {help}
      </label>
    );
  }
  if (f.type === 'long')
    return (
      <label className={`f${wide}`}>
        {f.label}
        <textarea name={f.key} rows={f.rows ?? 4} maxLength={f.max} defaultValue={v} />
        {help}
      </label>
    );
  const num = f.type === 'number' || f.type === 'money';
  return (
    <label className="f">
      {f.label}
      {f.type === 'money' ? ', in rupees' : ''}
      <input
        name={f.key}
        type={num ? 'number' : f.type === 'date' ? 'date' : 'text'}
        step={num ? 'any' : undefined}
        min={num ? (f.min ?? 0) : undefined}
        max={num ? f.max : undefined}
        maxLength={num ? undefined : f.max}
        required={f.required}
        defaultValue={v}
      />
      {help}
    </label>
  );
}

export function Editor({
  fields,
  row,
  lib,
  action,
  site,
  path,
  seo,
}: {
  fields: Field[];
  row: Row;
  lib: Lib;
  action: (s: State, f: FormData) => Promise<State>;
  site: string;
  path: string;
  seo?: boolean;
}) {
  const groups = [...new Set(fields.map(f => f.group ?? ''))];
  const [g, setG] = useState({ t: String(row.seo_title ?? ''), d: String(row.seo_description ?? '') });
  const show = g.t || String(row.package_name || row.title || row.name || 'Page title');
  const full = show.includes('Himachal Safar') ? show : `${show} | Himachal Safar`;
  return (
    <div
      onInput={e => {
        const t = e.target as HTMLInputElement;
        if (t.name === 'seo_title') setG({ ...g, t: t.value });
        if (t.name === 'seo_description') setG({ ...g, d: t.value });
      }}
    >
      <Form action={action}>
        {groups.map(name => (
          <fieldset key={name} className={name ? '' : 'first'}>
            {name && <legend>{name}</legend>}
            {fields
              .filter(f => (f.group ?? '') === name)
              .map(f => (
                <Input key={f.key} f={f} row={row} lib={lib} />
              ))}
            {seo && name === 'Google result' && (
              <div className="full">
                <div className="google">
                  <small>
                    {site.replace(/^https?:\/\//, '')}
                    {path.replace(/\//g, ' › ')}
                  </small>
                  <b>{full.length > 62 ? full.slice(0, 60) + '…' : full}</b>
                  <p>
                    {(g.d || 'Add a description so Google shows your words.').slice(0, 158)}
                    {g.d.length > 158 ? '…' : ''}
                  </p>
                </div>
                <p className="hint">
                  Title {g.t.length} letters{g.t.length > 60 ? ', a bit long' : ''}. Description {g.d.length} letters
                  {g.d && g.d.length < 110 ? ', could say more' : g.d.length > 160 ? ', Google will cut it' : ''}.
                </p>
              </div>
            )}
          </fieldset>
        ))}
      </Form>
    </div>
  );
}

export function Uploader({ places }: { places: [string, string][] }) {
  const [msg, setMsg] = useState<State>({});
  const [busy, start] = useTransition();
  const ref = useRef<HTMLFormElement>(null);
  const router = useRouter();
  return (
    <form
      ref={ref}
      className="upload"
      onSubmit={e => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const files = f.getAll('file').filter((x): x is File => x instanceof File && x.size > 0);
        start(async () => {
          let ok = 0;
          let bad = '';
          for (const file of files) {
            const one = new FormData();
            one.set('file', file);
            one.set('caption', String(f.get('caption') || ''));
            one.set('destination', String(f.get('destination') || ''));
            const r = await addPhoto(one);
            if (r.name) ok++;
            else bad = `${file.name}: ${r.error}`;
          }
          setMsg(bad ? { error: bad } : { ok: `${ok} added.` });
          if (!bad) ref.current?.reset();
          router.refresh();
        });
      }}
    >
      <label className="f">
        Photos
        <input type="file" name="file" multiple required accept="image/jpeg,image/png,image/webp" />
      </label>
      <label className="f">
        What is in the photo
        <input name="caption" maxLength={200} placeholder="Snow at Solang Valley, Manali" />
      </label>
      <label className="f">
        Show in the gallery of
        <select name="destination">
          <option value="general">No gallery</option>
          {places.map(p => (
            <option key={p[0]} value={p[0]}>
              {p[1]}
            </option>
          ))}
        </select>
      </label>
      <button className="btn" disabled={busy}>
        {busy ? 'Uploading' : 'Upload'}
      </button>
      <div style={{ flexBasis: '100%' }}>
        <Note s={msg} />
      </div>
    </form>
  );
}

export function LoginForm({ action }: { action: (s: State, f: FormData) => Promise<State> }) {
  const [s, act, busy] = useActionState(action, {} as State);
  return (
    <form action={act}>
      <h1 style={{ fontSize: 28 }}>Himachal Safar staff</h1>
      <Note s={s} />
      <label className="f">
        Username
        <input name="username" required autoComplete="username" autoFocus />
      </label>
      <label className="f">
        Password
        <input name="password" type="password" required autoComplete="current-password" />
      </label>
      <button className="btn" disabled={busy}>
        Log in
      </button>
    </form>
  );
}
