import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:5000';

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization');
    const body = await request.text();

    console.log('📡 Forwarding service request to backend...');

    const response = await fetch(`${BACKEND_BASE}/api/service-requests`, {
      method: 'POST',
      headers: {
        'Authorization': token || '',
        'Content-Type': 'application/json',
      },
      body: body,
    });

    const data = await response.text();
    console.log('📡 Backend response status:', response.status);

    return new NextResponse(data, {
      status: response.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('❌ Service request proxy error:', error);
    return NextResponse.json(
      { message: 'Failed to submit service request' },
      { status: 500 }
    );
  }
}