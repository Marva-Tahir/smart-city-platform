import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:5000';

function makeHeadersFrom(res: Response) {
  const headers = new Headers();
  res.headers.forEach((value, key) => headers.set(key, value));
  return headers;
}

export async function GET(request: NextRequest, context: any) {
  const userId = context.params ? (await context.params).userId : undefined;
  const url = `${BACKEND_BASE}/api/payments/user/${userId}`;
  const res = await fetch(url, { method: 'GET' });
  const text = await res.text();
  const headers = makeHeadersFrom(res);
  return new NextResponse(text, { status: res.status, headers });
}
