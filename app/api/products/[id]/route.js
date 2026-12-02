import { NextResponse } from 'next/server';
import { q } from '@/lib/db';
import { me, err } from '@/lib/auth';
export async function PUT(req, { params }) {
  if (me()?.role !== 'admin') return err('Admins only.', 403);
  const b = await req.json();
  const [p] = await q('update products set name=coalesce($1,name),price=coalesce($2,price),stock=coalesce($3,stock) where id=$4 returning *', [b.name, b.price, b.stock, params.id]);
  return NextResponse.json(p || {});
}
export async function DELETE(_, { params }) {
  if (me()?.role !== 'admin') return err('Admins only.', 403);
  try { await q('delete from products where id=$1', [params.id]); return NextResponse.json({ ok: true }); }
  catch { return err('Product is part of past orders. Set its stock to 0 instead.', 409); }
}
