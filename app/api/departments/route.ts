import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:5000';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization');
    
    console.log('📡 Fetching departments from backend...');

    const response = await fetch(`${BACKEND_BASE}/api/departments`, {
      headers: {
        'Authorization': token || '',
        'Content-Type': 'application/json',
      },
    });

    const data = await response.text();
    
    console.log(`📡 Backend response status: ${response.status}`);

    return new NextResponse(data, {
      status: response.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('❌ Departments proxy error:', error);
    return NextResponse.json(
      { message: 'Failed to fetch departments' },
      { status: 500 }
    );
  }
}