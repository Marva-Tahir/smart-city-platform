import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:5000';

export async function POST(request: NextRequest) {
  const url = `${BACKEND_BASE}/api/payments`;
  const body = await request.text();

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': request.headers.get('content-type') || 'application/json' },
    body,
  });

  const text = await res.text();
  const headers = new Headers();
  res.headers.forEach((value, key) => headers.set(key, value));

  return new NextResponse(text, { status: res.status, headers });
}

export async function GET(request: NextRequest) {
  const url = `${BACKEND_BASE}/api/payments`;
  const res = await fetch(url, { method: 'GET' });
  const text = await res.text();
  const headers = new Headers();
  res.headers.forEach((value, key) => headers.set(key, value));

  return new NextResponse(text, { status: res.status, headers });
}
