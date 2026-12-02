import bcrypt from 'bcryptjs';
import { q } from '@/lib/db';
import { withCookie, err } from '@/lib/auth';
export async function POST(req) {
  const { email, password } = await req.json();
  const [u] = await q('select * from users where email=$1', [(email || '').toLowerCase()]);
  if (!u || !(await bcrypt.compare(password || '', u.password))) return err('Wrong email or password.', 401);
  return withCookie({ id: u.id, name: u.name, role: u.role }, u);
}
