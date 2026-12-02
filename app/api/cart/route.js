import { NextResponse } from 'next/server';
import { q } from '@/lib/db';
import { me, err } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function GET() {
  const u = me(); if (!u) return err('Log in first.', 401);
  return NextResponse.json(await q('select p.id,p.name,p.emoji,p.price::float,p.stock,c.qty from cart_items c join products p on p.id=c.product_id where c.user_id=$1 order by p.id', [u.id]));
}
export async function POST(req) {
  const u = me(); if (!u) return err('Log in to add items.', 401);
  const { product_id } = await req.json();
  await q('insert into cart_items values($1,$2,1) on conflict(user_id,product_id) do update set qty=cart_items.qty+1', [u.id, product_id]);
  return NextResponse.json({ ok: true });
}
export async function PUT(req) {
  const u = me(); if (!u) return err('Log in first.', 401);
  const { product_id, qty } = await req.json();
  if (!(qty >= 1)) return err('Quantity must be at least 1.');
  await q('update cart_items set qty=$1 where user_id=$2 and product_id=$3', [qty, u.id, product_id]);
  return NextResponse.json({ ok: true });
}
export async function DELETE(req) {
  const u = me(); if (!u) return err('Log in first.', 401);
  await q('delete from cart_items where user_id=$1 and product_id=$2', [u.id, new URL(req.url).searchParams.get('product_id')]);
  return NextResponse.json({ ok: true });
}
