'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { CampaignInsight } from '@/lib/meta-api';

interface Props {
  performanceData: CampaignInsight[];
}

export default function ActionPlan({ performanceData }: Props) {
  const [plan, setPlan] = useState('');
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    setPlan('');
    try {
      const res = await fetch('/api/ai/analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ performanceData }),
      });
      if (!res.body) return;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setPlan(prev => prev + decoder.decode(value));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base">
          <span>AI 액션플랜</span>
          <Button onClick={generate} disabled={loading} size="sm">
            {loading ? '분석 중...' : '분석 시작'}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {plan ? (
          <div className="whitespace-pre-wrap text-sm leading-relaxed">{plan}</div>
        ) : (
          <p className="text-gray-400 text-sm">
            위 성과 데이터를 기반으로 GPT-4o가 개선 액션플랜을 제시합니다.
            &quot;분석 시작&quot; 버튼을 클릭하세요.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
