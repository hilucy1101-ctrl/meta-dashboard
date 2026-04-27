import OpenAI from 'openai';

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `당신은 메타(Facebook/Instagram) 광고 전문 마케팅 컨설턴트입니다.
광고 성과 데이터를 분석하여 구체적이고 실행 가능한 액션플랜을 한국어로 제시합니다.
각 액션플랜은 문제 원인, 개선 방안, 기대 효과를 포함해야 합니다.`;

export async function generateActionPlan(performanceData: unknown): Promise<ReadableStream<Uint8Array>> {
  const stream = await client.chat.completions.create({
    model: 'gpt-4o',
    stream: true,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content:
          `다음 메타 광고 캠페인 성과 데이터를 분석하고, 성과 개선을 위한 액션플랜을 5개 이상 제시해주세요.\n\n` +
          `각 항목은 다음 형식으로 작성해주세요:\n` +
          `**[번호]. [액션 제목]**\n- 현황: ...\n- 개선 방안: ...\n- 기대 효과: ...\n\n` +
          `성과 데이터:\n${JSON.stringify(performanceData, null, 2)}`,
      },
    ],
  });

  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content ?? '';
        if (text) controller.enqueue(encoder.encode(text));
      }
      controller.close();
    },
  });
}
