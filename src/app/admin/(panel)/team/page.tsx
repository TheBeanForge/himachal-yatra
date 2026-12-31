import { Form, Sure } from '@/components/admin';
import { can, requireUser } from '@/lib/auth';
import { rows } from '@/lib/db';
import { addUser, changePassword, deleteUser, editUser } from '../../actions';

const ROLES = [
  ['staff', 'Staff: enquiries'],
  ['admin', 'Admin: everything except the team'],
  ['superadmin', 'Owner: everything'],
];

const Role = ({ v }: { v?: string }) => (
  <label className="f">
    Role
    <select name="role" defaultValue={v ?? 'staff'}>
      {ROLES.map(r => (
        <option key={r[0]} value={r[0]}>
          {r[1]}
        </option>
      ))}
    </select>
  </label>
);

export default async function P() {
  const u = await requireUser();
  const boss = can(u, 'superadmin');
  const list = boss
    ? await rows<{ id: number; username: string; full_name: string; role: string }>(
        'SELECT id, username, full_name, role FROM admin_users ORDER BY id',
      )
    : [];
  return (
    <>
      <h1>{boss ? 'Team' : 'My password'}</h1>
      {list.map(x => (
        <details className="day" key={x.id} style={{ marginTop: 10 }}>
          <summary>
            {x.full_name}
            {x.id === u.id ? ' (you)' : ''}, {ROLES.find(r => r[0] === x.role)?.[1].split(':')[0]}
          </summary>
          <div style={{ padding: '0 20px 20px' }}>
            <p style={{ padding: 0 }}>Username: {x.username}</p>
            <Form action={editUser.bind(null, x.id)}>
              <div className="cols-auto" style={{ gap: 14 }}>
                <Role v={x.role} />
                <label className="f">
                  New password
                  <input name="password" type="password" autoComplete="new-password" minLength={10} />
                  <span className="hint">Leave empty to keep the old one.</span>
                </label>
              </div>
            </Form>
            {x.id !== u.id && (
              <div style={{ marginTop: 14 }}>
                <Sure
                  action={deleteUser.bind(null, x.id)}
                  label="Remove from team"
                  yes={`Yes, remove ${x.full_name}`}
                />
              </div>
            )}
          </div>
        </details>
      ))}
      {boss && (
        <>
          <h2 style={{ fontSize: 24, marginTop: 36 }}>Add someone</h2>
          <Form action={addUser} button="Add to the team">
            <div className="cols-auto" style={{ gap: 14 }}>
              <label className="f">
                Full name
                <input name="full_name" required />
              </label>
              <label className="f">
                Username
                <input name="username" required autoComplete="off" />
              </label>
              <label className="f">
                Password
                <input name="password" type="password" required minLength={10} autoComplete="new-password" />
              </label>
              <Role />
            </div>
          </Form>
        </>
      )}
      <h2 style={{ fontSize: 24, marginTop: 36 }}>Change my password</h2>
      <Form action={changePassword} button="Change password">
        <div className="cols-auto" style={{ gap: 14 }}>
          <label className="f">
            Current password
            <input name="current" type="password" required autoComplete="current-password" />
          </label>
          <label className="f">
            New password
            <input name="password" type="password" required minLength={10} autoComplete="new-password" />
          </label>
        </div>
      </Form>
    </>
  );
}
