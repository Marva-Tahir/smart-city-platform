import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:5000';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    const params = await context.params;
    const userId = params.userId;
    const token = request.headers.get('Authorization');

    console.log(`📡 Fetching service requests for user: ${userId}`);

    const response = await fetch(`${BACKEND_BASE}/api/service-requests/user/${userId}`, {
      headers: {
        'Authorization': token || '',
        'Content-Type': 'application/json',
      },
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
    console.error('❌ Service requests proxy error:', error);
    return NextResponse.json(
      { message: 'Failed to fetch service requests' },
      { status: 500 }
    );
  }
}