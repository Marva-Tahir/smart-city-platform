import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:5000';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const id = params.id;
    const token = request.headers.get('Authorization');

    const response = await fetch(`${BACKEND_BASE}/api/complaints/${id}`, {
      headers: {
        Authorization: token || '',
      },
    });

    const data = await response.text();
    return new NextResponse(data, {
      status: response.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Complaint proxy error:', error);
    return NextResponse.json(
      { message: 'Failed to fetch complaint' },
      { status: 500 }
    );
  }
}