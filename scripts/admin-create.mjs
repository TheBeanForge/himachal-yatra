// Creates the first staff login, or resets a password.
// Usage: ADMIN_USER=name ADMIN_PASSWORD='a long password' npm run admin:create
import bcrypt from 'bcryptjs';
import { connect } from './db.mjs';

const { ADMIN_USER: u, ADMIN_PASSWORD: p, ADMIN_NAME: n } = process.env;

if (!u || !p || p.length < 10) {
  console.error('Set ADMIN_USER and ADMIN_PASSWORD (at least 10 characters).');
  process.exit(1);
}

const db = await connect();

await db.execute(
  "INSERT INTO admin_users (username, full_name, password_hash, role) VALUES (?,?,?,'superadmin') ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash)",
  [u, n || u, await bcrypt.hash(p, 12)],
);

await db.execute('DELETE s FROM admin_sessions s JOIN admin_users u ON u.id=s.user_id WHERE u.username=?', [u]);
console.log(`Staff login ready: ${u}`);
await db.end();
