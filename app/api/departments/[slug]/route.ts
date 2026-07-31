import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:5000';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const params = await context.params;
    const slug = params.slug;
    const token = request.headers.get('Authorization');

    console.log(`📡 Fetching department: ${slug}`);

    const response = await fetch(`${BACKEND_BASE}/api/departments/${slug}`, {
      headers: {
        'Authorization': token || '',
        'Content-Type': 'application/json',
      },
    });

    const data = await response.text();

    if (!response.ok) {
      console.log(`❌ Backend returned ${response.status} for department ${slug}`);
      return new NextResponse(data, {
        status: response.status,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }

    return new NextResponse(data, {
      status: response.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('❌ Department proxy error:', error);
    return NextResponse.json(
      { message: 'Failed to fetch department' },
      { status: 500 }
    );
  }
}