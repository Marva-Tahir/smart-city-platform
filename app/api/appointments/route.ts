import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:5000';

export async function POST(request: NextRequest) {
  const url = `${BACKEND_BASE}/api/appointments`;
  const body = await request.text();

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': request.headers.get('content-type') || 'application/json' },
    body,
  });

  const text = await res.text();
  const headers = new Headers();
  res.headers.forEach((v, k) => headers.set(k, v));
  return new NextResponse(text, { status: res.status, headers });
}

export async function GET(request: NextRequest) {
  // Support listing or other GETs without extra path
  const url = `${BACKEND_BASE}/api/appointments`;
  const res = await fetch(url, { method: 'GET' });
  const text = await res.text();
  const headers = new Headers();
  res.headers.forEach((v, k) => headers.set(k, v));
  return new NextResponse(text, { status: res.status, headers });
}
