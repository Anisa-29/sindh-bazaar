import { NextResponse } from 'next/server';
import { me } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function GET() { return NextResponse.json(me() || {}); }
