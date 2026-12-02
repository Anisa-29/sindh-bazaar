import bcrypt from 'bcryptjs';
import { q } from '@/lib/db';
import { withCookie, err } from '@/lib/auth';
export async function POST(req) {
  const { name, email, password } = await req.json();
  if (!name || !email || !password || password.length < 6) return err('Fill all fields. Password needs 6+ characters.');
  try {
    const [u] = await q('insert into users(name,email,password) values($1,$2,$3) returning id,name,role', [name, email.toLowerCase(), await bcrypt.hash(password, 10)]);
    return withCookie(u, u);
  } catch { return err('That email is already registered.', 409); }
}
