import { NextRequest, NextResponse } from 'next/server';
import { fetchPerformanceData } from '@/lib/meta-api';
import { DEMO_MODE, generateMockPerformance } from '@/lib/mock-data';
import { toDateStr, daysAgo } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const accountId = searchParams.get('account_id');
  const since = searchParams.get('since') ?? daysAgo(7);
  const until = searchParams.get('until') ?? toDateStr(new Date());

  if (!accountId) {
    return NextResponse.json({ error: 'account_id is required' }, { status: 400 });
  }

  if (DEMO_MODE) {
    return NextResponse.json({ data: generateMockPerformance(since, until), demo: true });
  }

  try {
    const data = await fetchPerformanceData(accountId, since, until);
    return NextResponse.json({ data });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
