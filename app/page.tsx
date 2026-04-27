'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import AccountSelector from '@/components/AccountSelector';
import MetricsCard from '@/components/MetricsCard';
import CampaignTable from '@/components/CampaignTable';
import DateRangePicker from '@/components/DateRangePicker';
import { toDateStr, daysAgo } from '@/lib/utils';
import type { CampaignInsight } from '@/lib/meta-api';

const PerformanceChart = dynamic(() => import('@/components/PerformanceChart'), { ssr: false });
import ActionPlan from '@/components/ActionPlan';

const QUICK_PRESETS = [
  { label: '오늘', since: () => toDateStr(new Date()), until: () => toDateStr(new Date()) },
  { label: '어제', since: () => daysAgo(1), until: () => daysAgo(1) },
  { label: '3일',  since: () => daysAgo(2), until: () => toDateStr(new Date()) },
  { label: '7일',  since: () => daysAgo(6), until: () => toDateStr(new Date()) },
  { label: '30일', since: () => daysAgo(29), until: () => toDateStr(new Date()) },
];

export default function Dashboard() {
  const [accountId, setAccountId] = useState('');
  const [accountName, setAccountName] = useState('');
  const [since, setSince] = useState(daysAgo(6));
  const [until, setUntil] = useState(toDateStr(new Date()));
  const [campaigns, setCampaigns] = useState<CampaignInsight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isDemo, setIsDemo] = useState(false);

  const fetchData = useCallback(async (accId: string, s: string, u: string) => {
    if (!accId) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/meta/performance?account_id=${accId}&since=${s}&until=${u}`);
      const json = await res.json();
      if (json.error) { setError(json.error); return; }
      setCampaigns(json.data ?? []);
      setIsDemo(json.demo ?? false);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleAccountSelect = (id: string, name: string) => {
    setAccountId(id);
    setAccountName(name);
    fetchData(id, since, until);
  };

  const handleDateChange = (s: string, u: string) => {
    setSince(s);
    setUntil(u);
    fetchData(accountId, s, u);
  };

  const { totalSpend, totalPurchases, totalPurchaseValue } = campaigns.reduce(
    (acc, c) => {
      acc.totalSpend += parseFloat(c.spend || '0');
      const p = (c.actions ?? []).find(a => a.action_type === 'omni_purchase');
      acc.totalPurchases += p ? parseInt(p.value || '0') : 0;
      const v = (c.action_values ?? []).find(a => a.action_type === 'omni_purchase');
      acc.totalPurchaseValue += v ? parseFloat(v.value || '0') : 0;
      return acc;
    },
    { totalSpend: 0, totalPurchases: 0, totalPurchaseValue: 0 }
  );
  const avgOrderValue = totalPurchases > 0 ? totalPurchaseValue / totalPurchases : 0;
  const cps = totalPurchases > 0 ? totalSpend / totalPurchases : 0;
  const roas = totalSpend > 0 ? (totalPurchaseValue / totalSpend) * 100 : 0;

  // 차트 데이터 (날짜별 집계)
  const chartMap = campaigns.reduce<Record<string, { spend: number; roas: number; count: number }>>(
    (acc, c) => {
      const key = c.date_start;
      if (!acc[key]) acc[key] = { spend: 0, roas: 0, count: 0 };
      acc[key].spend += parseFloat(c.spend || '0');
      const roasVal = parseFloat(c.purchase_roas?.[0]?.value ?? '0');
      acc[key].roas += roasVal;
      acc[key].count += 1;
      return acc;
    },
    {}
  );
  const chartData = Object.entries(chartMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, v]) => ({ date, spend: v.spend, roas: v.count > 0 ? v.roas / v.count : 0 }));

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">메타 광고 성과 분석</h1>
          {accountName && <p className="text-sm text-gray-500 mt-0.5">{accountName}</p>}
        </div>
        <div className="flex items-center gap-4">
          <AccountSelector onSelect={handleAccountSelect} />
          <Link href="/library" className="text-sm text-blue-600 hover:underline whitespace-nowrap">
            광고 라이브러리 →
          </Link>
        </div>
      </header>

      <main className="px-6 py-6 space-y-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2 flex-wrap">
          <DateRangePicker
            since={since}
            until={until}
            onChange={handleDateChange}
          />
          <div className="flex items-center gap-1">
            {QUICK_PRESETS.map(p => {
              const ps = p.since(), pu = p.until();
              const active = since === ps && until === pu;
              return (
                <button
                  key={p.label}
                  onClick={() => handleDateChange(ps, pu)}
                  disabled={loading}
                  className={[
                    'px-3 py-1.5 text-xs rounded-md border transition-colors',
                    active
                      ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                      : 'border-gray-300 text-gray-600 bg-white hover:border-blue-400 hover:text-blue-600',
                    loading ? 'opacity-50 cursor-not-allowed' : '',
                  ].join(' ')}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {isDemo && (
          <div className="bg-amber-50 border border-amber-300 text-amber-800 rounded-md px-4 py-3 text-sm flex items-center gap-2">
            <span className="font-semibold">데모 모드</span> — 샘플 데이터로 표시 중입니다. 실제 데이터를 보려면 <code className="bg-amber-100 px-1 rounded">.env.local</code>에 META_ACCESS_TOKEN을 설정하세요.
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-md px-4 py-3 text-sm">
            오류: {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-24 text-gray-400">데이터 로딩 중...</div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <MetricsCard title="광고비" value={totalSpend > 0 ? `₩${Math.round(totalSpend).toLocaleString('ko-KR')}` : '-'} />
              <MetricsCard title="결제수" value={totalPurchases > 0 ? `${totalPurchases.toLocaleString('ko-KR')}건` : '-'} />
              <MetricsCard title="결제금액" value={totalPurchaseValue > 0 ? `₩${Math.round(totalPurchaseValue).toLocaleString('ko-KR')}` : '-'} />
              <MetricsCard title="주문단가" value={avgOrderValue > 0 ? `₩${Math.round(avgOrderValue).toLocaleString('ko-KR')}` : '-'} />
              <MetricsCard title="CPS" value={cps > 0 ? `₩${Math.round(cps).toLocaleString('ko-KR')}` : '-'} />
              <MetricsCard title="ROAS" value={roas > 0 ? `${Math.round(roas * 100) / 100}%` : '-'} />
            </div>

            {chartData.length > 0 && (
              <div className="bg-white rounded-lg border p-4">
                <h2 className="text-sm font-semibold mb-4 text-gray-700">성과 추세 (지출 vs ROAS)</h2>
                <PerformanceChart data={chartData} />
              </div>
            )}

            <div className="bg-white rounded-lg border p-4">
              <h2 className="text-sm font-semibold mb-4 text-gray-700">캠페인별 성과</h2>
              <CampaignTable campaigns={campaigns} />
            </div>

            {campaigns.length > 0 && <ActionPlan performanceData={campaigns} />}
          </>
        )}
      </main>
    </div>
  );
}
