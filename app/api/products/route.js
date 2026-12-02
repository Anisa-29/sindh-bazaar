import { NextResponse } from 'next/server';
import { q } from '@/lib/db';
import { me, err } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function GET() { return NextResponse.json(await q('select id,name,description,price::float,stock,emoji from products order by id')); }
export async function POST(req) {
  if (me()?.role !== 'admin') return err('Admins only.', 403);
  const b = await req.json();
  const [p] = await q('insert into products(name,description,price,stock,emoji) values($1,$2,$3,$4,$5) returning *', [b.name, b.description, b.price, b.stock, b.emoji || '🛒']);
  return NextResponse.json(p);
}
