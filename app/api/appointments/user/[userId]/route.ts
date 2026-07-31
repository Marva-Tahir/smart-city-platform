import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:5000';

function makeHeadersFrom(res: Response) {
  const headers = new Headers();
  res.headers.forEach((value, key) => headers.set(key, value));
  return headers;
}

export async function GET(request: NextRequest, context: any) {
  // ✅ FIX: Await the params before accessing userId
  const params = await context.params;
  const userId = params.userId;
  
  // Optional: Add validation
  if (!userId) {
    return NextResponse.json(
      { message: 'User ID is required' },
      { status: 400 }
    );
  }
  
  const url = `${BACKEND_BASE}/api/appointments/user/${userId}`;
  const res = await fetch(url, { method: 'GET' });
  const text = await res.text();
  const headers = makeHeadersFrom(res);
  return new NextResponse(text, { status: res.status, headers });
}