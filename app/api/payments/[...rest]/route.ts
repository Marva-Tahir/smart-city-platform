import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:5000';

function makeHeadersFrom(res: Response) {
  const headers = new Headers();
  res.headers.forEach((value, key) => headers.set(key, value));
  return headers;
}

async function getRestPath(context: any) {
  const params = context.params ? await context.params : {};
  const restArray = Array.isArray(params?.rest) ? params.rest : [];
  return restArray.join('/');
}

export async function GET(request: NextRequest, context: any) {
  const restPath = await getRestPath(context);
  const url = `${BACKEND_BASE}/api/payments/${restPath}`;
  const res = await fetch(url, { method: 'GET' });
  const text = await res.text();
  const headers = makeHeadersFrom(res);
  return new NextResponse(text, { status: res.status, headers });
}

export async function POST(request: NextRequest, context: any) {
  const restPath = await getRestPath(context);
  const url = `${BACKEND_BASE}/api/payments/${restPath}`;
  const body = await request.text();
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': request.headers.get('content-type') || 'application/json' },
    body,
  });
  const text = await res.text();
  const headers = makeHeadersFrom(res);
  return new NextResponse(text, { status: res.status, headers });
}
