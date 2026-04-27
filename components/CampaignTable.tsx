'use client';

import React, { useState, useMemo } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';

interface Campaign {
  campaign_id: string;
  campaign_name: string;
  adset_id?: string;
  adset_name?: string;
  ad_id?: string;
  ad_name?: string;
  impressions: string;
  clicks: string;
  spend: string;
  purchase_roas: { action_type: string; value: string }[];
  actions?: { action_type: string; value: string }[];
  action_values?: { action_type: string; value: string }[];
}

interface Metrics {
  spend: number;
  impressions: number;
  clicks: number;
  purchases: number;
  purchaseValue: number;
  cpm: number;
  ctr: number;
  cvr: number;
  cpc: number;
  cps: number;
}

interface AdRow extends Metrics { id: string; name: string; }
interface AdsetRow extends Metrics { id: string; name: string; ads: AdRow[]; }
interface CampaignRow extends Metrics { id: string; name: string; adsets: AdsetRow[]; }

type SortKey = keyof Metrics;

interface Props {
  campaigns: Campaign[];
}

function findAction(arr: { action_type: string; value: string }[] | undefined, types: string[]): number {
  for (const t of types) {
    const found = arr?.find(a => a.action_type === t);
    if (found) return parseFloat(found.value);
  }
  return 0;
}

function calcDerived(v: { spend: number; impressions: number; clicks: number; purchases: number; purchaseValue: number }): Metrics {
  return {
    spend: v.spend,
    impressions: v.impressions,
    clicks: v.clicks,
    purchases: Math.round(v.purchases),
    purchaseValue: v.purchaseValue,
    cpm: v.impressions > 0 ? (v.spend / v.impressions) * 1000 : 0,
    ctr: v.impressions > 0 ? (v.clicks / v.impressions) * 100 : 0,
    cvr: v.clicks > 0 ? (v.purchases / v.clicks) * 100 : 0,
    cpc: v.clicks > 0 ? v.spend / v.clicks : 0,
    cps: v.purchases > 0 ? v.spend / v.purchases : 0,
  };
}

function heatColor(value: number, min: number, max: number, green: boolean): string | undefined {
  if (max <= min) return undefined;
  const t = Math.min(1, Math.max(0, (value - min) / (max - min)));
  if (t < 0.04) return undefined;
  const alpha = (0.12 + t * 0.65).toFixed(2);
  return green ? `rgba(34, 197, 94, ${alpha})` : `rgba(239, 68, 68, ${alpha})`;
}

function krw(n: number): string {
  return '₩' + Math.round(n).toLocaleString('ko-KR');
}

function fmtNum(n: number): string {
  return Math.round(n).toLocaleString('ko-KR');
}

function fmtPct(n: number): string {
  return n.toFixed(1) + '%';
}

export default function CampaignTable({ campaigns }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('spend');
  const [sortDesc, setSortDesc] = useState(true);
  const [expandedCampaigns, setExpandedCampaigns] = useState<Set<string>>(new Set());
  const [expandedAdsets, setExpandedAdsets] = useState<Set<string>>(new Set());

  const tree = useMemo<CampaignRow[]>(() => {
    type Raw = { spend: number; impressions: number; clicks: number; purchases: number; purchaseValue: number };

    const campaignMap = new Map<string, { name: string } & Raw & {
      adsets: Map<string, { name: string } & Raw & { ads: Map<string, { name: string } & Raw> }>;
    }>();

    for (const c of campaigns) {
      const purchases = findAction(c.actions, ['omni_purchase', 'purchase']);
      const purchaseValue = findAction(c.action_values, ['omni_purchase', 'purchase']);
      const spend = parseFloat(c.spend || '0');
      const impressions = parseInt(c.impressions || '0');
      const clicks = parseInt(c.clicks || '0');

      if (!campaignMap.has(c.campaign_id)) {
        campaignMap.set(c.campaign_id, {
          name: c.campaign_name,
          spend: 0, impressions: 0, clicks: 0, purchases: 0, purchaseValue: 0,
          adsets: new Map(),
        });
      }
      const campaign = campaignMap.get(c.campaign_id)!;
      campaign.spend += spend;
      campaign.impressions += impressions;
      campaign.clicks += clicks;
      campaign.purchases += purchases;
      campaign.purchaseValue += purchaseValue;

      const adsetId = c.adset_id ?? `${c.campaign_id}_no_adset`;
      const adsetName = c.adset_name ?? '(광고세트)';
      if (!campaign.adsets.has(adsetId)) {
        campaign.adsets.set(adsetId, {
          name: adsetName,
          spend: 0, impressions: 0, clicks: 0, purchases: 0, purchaseValue: 0,
          ads: new Map(),
        });
      }
      const adset = campaign.adsets.get(adsetId)!;
      adset.spend += spend;
      adset.impressions += impressions;
      adset.clicks += clicks;
      adset.purchases += purchases;
      adset.purchaseValue += purchaseValue;

      const adId = c.ad_id ?? `${adsetId}_no_ad`;
      const adName = c.ad_name ?? '(광고)';
      if (!adset.ads.has(adId)) {
        adset.ads.set(adId, {
          name: adName,
          spend: 0, impressions: 0, clicks: 0, purchases: 0, purchaseValue: 0,
        });
      }
      const ad = adset.ads.get(adId)!;
      ad.spend += spend;
      ad.impressions += impressions;
      ad.clicks += clicks;
      ad.purchases += purchases;
      ad.purchaseValue += purchaseValue;
    }

    return Array.from(campaignMap.entries()).map(([id, cv]) => ({
      id,
      name: cv.name,
      ...calcDerived(cv),
      adsets: Array.from(cv.adsets.entries()).map(([asId, asv]) => ({
        id: asId,
        name: asv.name,
        ...calcDerived(asv),
        ads: Array.from(asv.ads.entries()).map(([adId, adv]) => ({
          id: adId,
          name: adv.name,
          ...calcDerived(adv),
        })),
      })),
    }));
  }, [campaigns]);

  const sorted = useMemo(
    () => [...tree].sort((a, b) => sortDesc ? b[sortKey] - a[sortKey] : a[sortKey] - b[sortKey]),
    [tree, sortKey, sortDesc]
  );

  const { ctrMin, ctrMax, cpsMin, cpsMax } = useMemo(() => {
    if (sorted.length === 0) return { ctrMin: 0, ctrMax: 0, cpsMin: 0, cpsMax: 0 };
    let _ctrMin = Infinity, _ctrMax = -Infinity, _cpsMin = Infinity, _cpsMax = -Infinity;
    let hasCps = false;
    for (const r of sorted) {
      if (r.ctr < _ctrMin) _ctrMin = r.ctr;
      if (r.ctr > _ctrMax) _ctrMax = r.ctr;
      if (r.cps > 0) {
        hasCps = true;
        if (r.cps < _cpsMin) _cpsMin = r.cps;
        if (r.cps > _cpsMax) _cpsMax = r.cps;
      }
    }
    return { ctrMin: _ctrMin, ctrMax: _ctrMax, cpsMin: hasCps ? _cpsMin : 0, cpsMax: hasCps ? _cpsMax : 0 };
  }, [sorted]);

  const toggleCampaign = (id: string) => {
    setExpandedCampaigns(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleAdset = (id: string) => {
    setExpandedAdsets(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDesc(d => !d);
    else { setSortKey(key); setSortDesc(true); }
  };

  const sortArrow = (key: SortKey) => sortKey === key ? (sortDesc ? ' ▼' : ' ▲') : '';

  const headers: { label: string; key: SortKey }[] = [
    { label: '지출 금액', key: 'spend' },
    { label: '노출', key: 'impressions' },
    { label: '링크 클릭', key: 'clicks' },
    { label: '구매', key: 'purchases' },
    { label: '구매전환값', key: 'purchaseValue' },
    { label: 'CPS', key: 'cps' },
    { label: 'CTR', key: 'ctr' },
    { label: 'CVR', key: 'cvr' },
    { label: 'CPM', key: 'cpm' },
  ];

  const renderMetrics = (row: Metrics, bg: string) => {
    const ctrBg = heatColor(row.ctr, ctrMin, ctrMax, true);
    const cpsBg = row.cps > 0 ? heatColor(row.cps, cpsMin, cpsMax, false) : undefined;
    return (
      <>
        <td className="border-r border-b border-gray-100 px-3 py-1.5 text-right text-gray-700 tabular-nums">{krw(row.spend)}</td>
        <td className="border-r border-b border-gray-100 px-3 py-1.5 text-right text-gray-700 tabular-nums">{fmtNum(row.impressions)}</td>
        <td className="border-r border-b border-gray-100 px-3 py-1.5 text-right text-gray-700 tabular-nums">{fmtNum(row.clicks)}</td>
        <td className="border-r border-b border-gray-100 px-3 py-1.5 text-right text-gray-700 tabular-nums">{fmtNum(row.purchases)}</td>
        <td className="border-r border-b border-gray-100 px-3 py-1.5 text-right text-gray-700 tabular-nums">{krw(row.purchaseValue)}</td>
        <td
          className="border-r border-b border-gray-100 px-3 py-1.5 text-right font-semibold tabular-nums"
          style={{ backgroundColor: cpsBg ?? bg }}
        >
          {row.cps > 0 ? krw(row.cps) : '-'}
        </td>
        <td
          className="border-r border-b border-gray-100 px-3 py-1.5 text-right font-semibold tabular-nums"
          style={{ backgroundColor: ctrBg ?? bg }}
        >
          {fmtPct(row.ctr)}
        </td>
        <td className="border-r border-b border-gray-100 px-3 py-1.5 text-right text-gray-700 tabular-nums">{fmtPct(row.cvr)}</td>
        <td className="border-r border-b border-gray-100 px-3 py-1.5 text-right text-gray-700 tabular-nums">{krw(row.cpm)}</td>
      </>
    );
  };

  if (campaigns.length === 0) {
    return (
      <p className="text-center text-gray-400 py-10 text-sm">
        캠페인을 선택하면 데이터가 표시됩니다.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded border border-gray-200">
      <table className="w-full text-xs border-collapse min-w-max">
        <thead>
          <tr>
            <th className="bg-gray-50 border-b border-r border-gray-200 px-3 py-2 text-left font-semibold text-gray-500 whitespace-nowrap">
              캠페인 / 광고세트 / 광고
            </th>
            {headers.map(h => (
              <th
                key={h.key}
                onClick={() => toggleSort(h.key)}
                className="bg-gray-50 border-b border-r border-gray-200 px-3 py-2 text-right font-semibold text-gray-500 whitespace-nowrap cursor-pointer hover:bg-gray-100 select-none"
              >
                {h.label}{sortArrow(h.key)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((campaign, i) => {
            const isCampaignExpanded = expandedCampaigns.has(campaign.id);
            const rowBg = i % 2 !== 0 ? '#fafafa' : '#ffffff';
            return (
              <React.Fragment key={campaign.id}>
                <tr style={{ backgroundColor: rowBg }}>
                  <td className="border-r border-b border-gray-100 px-3 py-1.5 font-semibold text-gray-800 max-w-[240px]">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleCampaign(campaign.id)}
                        className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        {isCampaignExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                      </button>
                      <span className="truncate" title={campaign.name}>{campaign.name}</span>
                    </div>
                  </td>
                  {renderMetrics(campaign, rowBg)}
                </tr>

                {isCampaignExpanded && campaign.adsets.map(adset => {
                  const isAdsetExpanded = expandedAdsets.has(adset.id);
                  const adsetBg = '#eef2ff';
                  return (
                    <React.Fragment key={adset.id}>
                      <tr style={{ backgroundColor: adsetBg }}>
                        <td className="border-r border-b border-gray-100 px-3 py-1.5 max-w-[240px]">
                          <div className="flex items-center gap-1 pl-5">
                            <button
                              onClick={() => toggleAdset(adset.id)}
                              className="flex-shrink-0 text-indigo-300 hover:text-indigo-500 transition-colors"
                            >
                              {isAdsetExpanded ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                            </button>
                            <span className="truncate text-indigo-700 font-medium" title={adset.name}>{adset.name}</span>
                          </div>
                        </td>
                        {renderMetrics(adset, adsetBg)}
                      </tr>

                      {isAdsetExpanded && adset.ads.map(ad => {
                        const adBg = '#f5f3ff';
                        return (
                          <tr key={ad.id} style={{ backgroundColor: adBg }}>
                            <td className="border-r border-b border-gray-100 px-3 py-1.5 max-w-[240px]">
                              <div className="flex items-center gap-1.5 pl-11">
                                <span className="text-purple-300 flex-shrink-0 text-base leading-none">•</span>
                                <span className="truncate text-purple-700" title={ad.name}>{ad.name}</span>
                              </div>
                            </td>
                            {renderMetrics(ad, adBg)}
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
