import { NextRequest, NextResponse } from 'next/server';
import { searchByKeyword, searchByPageId } from '@/lib/ad-library-api';
import { DEMO_MODE, MOCK_CREATIVES } from '@/lib/mock-data';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const terms = searchParams.get('terms');
  const pageIds = searchParams.get('page_ids');
  const country = searchParams.get('country') ?? 'KR';

  if (!terms && !pageIds) {
    return NextResponse.json({ error: 'terms 또는 page_ids가 필요합니다.' }, { status: 400 });
  }

  if (DEMO_MODE) {
    return NextResponse.json({ data: MOCK_CREATIVES, demo: true });
  }

  try {
    const data = pageIds
      ? await searchByPageId(pageIds.split(','), country)
      : await searchByKeyword(terms!, country);
    return NextResponse.json({ data });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
