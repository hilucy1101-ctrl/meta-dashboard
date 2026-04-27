import { NextRequest } from 'next/server';
import { generateActionPlan } from '@/lib/openai-api';

const MAX_CAMPAIGNS = 100;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || !Array.isArray(body.performanceData)) {
      return new Response('performanceData must be an array', { status: 400 });
    }
    const data = body.performanceData.slice(0, MAX_CAMPAIGNS);
    const stream = await generateActionPlan(data);
    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  } catch {
    return new Response('분석 중 오류가 발생했습니다.', { status: 500 });
  }
}
