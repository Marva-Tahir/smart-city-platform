import { NextRequest, NextResponse } from 'next/server';

const BACKEND_BASE = process.env.BACKEND_URL || 'http://localhost:5000';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization');
    
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type') || 'complaints';
    const startDate = searchParams.get('startDate') || '';
    const endDate = searchParams.get('endDate') || '';
    const format = searchParams.get('format') || 'json';

    console.log(`📊 Report: ${type} from ${startDate} to ${endDate}`);

    if (!token) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const url = `${BACKEND_BASE}/api/admin/reports/${type}?startDate=${startDate}&endDate=${endDate}&format=${format}`;
    console.log(`📡 Fetching: ${url}`);

    const response = await fetch(url, {
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.text();

    if (format === 'csv') {
      return new NextResponse(data, {
        status: response.status,
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename=${type}_report.csv`,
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
    console.error('❌ Report proxy error:', error);
    return NextResponse.json(
      { message: 'Failed to generate report' },
      { status: 500 }
    );
  }
}