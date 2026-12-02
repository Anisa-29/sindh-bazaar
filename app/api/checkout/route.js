import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { me, err } from '@/lib/auth';
export async function POST(req) {
  const u = me(); if (!u) return err('Log in first.', 401);
  const { address } = await req.json();
  if (!address || address.length < 8) return err('Enter a full delivery address.');
  const c = await pool.connect();
  try {
    await c.query('begin');
    const { rows: items } = await c.query('select p.id,p.name,p.price::float,p.stock,ci.qty from cart_items ci join products p on p.id=ci.product_id where ci.user_id=$1 for update of p', [u.id]);
    if (!items.length) throw new Error('Your cart is empty.');
    for (const i of items) if (i.qty > i.stock) throw new Error(`Only ${i.stock} left of ${i.name}.`);
    const total = items.reduce((s, i) => s + i.price * i.qty, 0);
    const { rows: [o] } = await c.query('insert into orders(user_id,total,address) values($1,$2,$3) returning id', [u.id, total, address]);
    for (const i of items) {
      await c.query('insert into order_items(order_id,product_id,name,price,qty) values($1,$2,$3,$4,$5)', [o.id, i.id, i.name, i.price, i.qty]);
      await c.query('update products set stock=stock-$1 where id=$2', [i.qty, i.id]);
    }
    await c.query('delete from cart_items where user_id=$1', [u.id]);
    await c.query('commit');
    return NextResponse.json({ orderId: o.id, total });
  } catch (e) { await c.query('rollback'); return err(e.message); }
  finally { c.release(); }
}
