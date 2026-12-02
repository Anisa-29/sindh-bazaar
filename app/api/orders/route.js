import { NextResponse } from 'next/server';
import { q } from '@/lib/db';
import { me, err } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function GET() {
  const u = me(); if (!u) return err('Log in first.', 401);
  const where = u.role === 'admin' ? '' : 'where o.user_id=$1';
  const rows = await q(`select o.id,o.total::float,o.address,o.status,o.created_at,
    (select json_agg(json_build_object('name',name,'qty',qty,'price',price::float)) from order_items where order_id=o.id) items
    from orders o ${where} order by o.id desc`, where ? [u.id] : []);
  return NextResponse.json(rows);
}
