import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
export const sign = u => jwt.sign({ id: u.id, role: u.role, name: u.name }, process.env.JWT_SECRET, { expiresIn: '7d' });
export function me() { try { return jwt.verify(cookies().get('t')?.value, process.env.JWT_SECRET); } catch { return null; } }
export const withCookie = (body, u) => { const r = NextResponse.json(body); r.cookies.set('t', sign(u), { httpOnly: true, path: '/', maxAge: 604800, sameSite: 'lax' }); return r; };
export const err = (m, s = 400) => NextResponse.json({ error: m }, { status: s });
