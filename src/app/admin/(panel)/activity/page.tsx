import { requireUser } from '@/lib/auth';
import { rows } from '@/lib/db';

export default async function P() {
  await requireUser('admin');
  const list = await rows<Record<string, any>>('SELECT * FROM audit_log ORDER BY id DESC LIMIT 200');
  return (
    <>
      <h1>Activity</h1>
      <p className="mute">Who changed what. The last 200 entries.</p>
      <div className="scroll">
        <table className="t">
          <thead>
            <tr>
              <th>When</th>
              <th>Who</th>
              <th>What</th>
            </tr>
          </thead>
          <tbody>
            {list.map(a => (
              <tr key={a.id}>
                <td>{a.created_at}</td>
                <td>{a.username || 'Not logged in'}</td>
                <td>
                  {String(a.action).replace(/_/g, ' ')}
                  {a.details ? `: ${a.details}` : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
