import type { AdAccount, CampaignInsight } from './meta-api';
import type { AdCreative } from './ad-library-api';
import { toDateStr } from './utils';

export const DEMO_MODE = !process.env.META_ACCESS_TOKEN;

export const MOCK_ACCOUNTS: AdAccount[] = [
  { id: 'act_demo_001', name: '한국 뷰티 브랜드 A (데모)', currency: 'KRW', account_status: 1 },
  { id: 'act_demo_002', name: '이커머스 쇼핑몰 B (데모)', currency: 'KRW', account_status: 1 },
  { id: 'act_demo_003', name: '교육 서비스 C (데모)', currency: 'KRW', account_status: 1 },
];

const CAMPAIGNS = [
  {
    id: 'c_001', name: '봄 신상품 론칭 캠페인', spendBase: 450000, roasBase: 3.2,
    adsets: [
      {
        id: 'as_001_1', name: '20-30대 여성 타겟', spendFraction: 0.6,
        ads: [
          { id: 'ad_001_1_1', name: '봄 신상품 이미지 A', spendFraction: 0.6 },
          { id: 'ad_001_1_2', name: '봄 신상품 동영상 B', spendFraction: 0.4 },
        ],
      },
      {
        id: 'as_001_2', name: '리인게이지먼트', spendFraction: 0.4,
        ads: [
          { id: 'ad_001_2_1', name: '재방문 유도 카탈로그', spendFraction: 1.0 },
        ],
      },
    ],
  },
  {
    id: 'c_002', name: '리타겟팅 캠페인', spendBase: 180000, roasBase: 5.8,
    adsets: [
      {
        id: 'as_002_1', name: '장바구니 이탈', spendFraction: 0.55,
        ads: [
          { id: 'ad_002_1_1', name: '장바구니 리마인더', spendFraction: 0.5 },
          { id: 'ad_002_1_2', name: '할인 쿠폰 광고', spendFraction: 0.5 },
        ],
      },
      {
        id: 'as_002_2', name: '구매 완료 유사타겟', spendFraction: 0.45,
        ads: [
          { id: 'ad_002_2_1', name: '유사타겟 전환 광고', spendFraction: 1.0 },
        ],
      },
    ],
  },
  {
    id: 'c_003', name: '브랜드 인지도 캠페인', spendBase: 320000, roasBase: 1.4,
    adsets: [
      {
        id: 'as_003_1', name: '신규 고객 획득', spendFraction: 1.0,
        ads: [
          { id: 'ad_003_1_1', name: '브랜드 스토리 영상', spendFraction: 0.65 },
          { id: 'ad_003_1_2', name: '브랜드 이미지 광고', spendFraction: 0.35 },
        ],
      },
    ],
  },
  {
    id: 'c_004', name: '전환 최적화 캠페인', spendBase: 260000, roasBase: 3.9,
    adsets: [
      {
        id: 'as_004_1', name: '구매 전환 최적화', spendFraction: 0.7,
        ads: [
          { id: 'ad_004_1_1', name: '베스트셀러 광고 A', spendFraction: 0.55 },
          { id: 'ad_004_1_2', name: '베스트셀러 광고 B', spendFraction: 0.45 },
        ],
      },
      {
        id: 'as_004_2', name: '가망 고객 타겟', spendFraction: 0.3,
        ads: [
          { id: 'ad_004_2_1', name: '신규 상품 소개 광고', spendFraction: 1.0 },
        ],
      },
    ],
  },
];

function jitter(base: number, pct = 0.2) {
  return base * (1 + (Math.random() - 0.5) * pct * 2);
}

export function generateMockPerformance(since: string, until: string): CampaignInsight[] {
  const results: CampaignInsight[] = [];
  const start = new Date(since);
  const end = new Date(until);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = toDateStr(new Date(d));

    for (const c of CAMPAIGNS) {
      for (const adset of c.adsets) {
        for (const ad of adset.ads) {
          const adSpendBase = c.spendBase * adset.spendFraction * ad.spendFraction;
          const spend = jitter(adSpendBase / 30);
          const roas = Math.max(0.5, jitter(c.roasBase, 0.15));
          const ctr = jitter(0.018, 0.3);
          const impressions = Math.round(jitter(12000 * adset.spendFraction * ad.spendFraction, 0.25));
          const clicks = Math.round(impressions * ctr);
          const cpc = clicks > 0 ? spend / clicks : 0;
          const cpm = impressions > 0 ? (spend / impressions) * 1000 : 0;
          const purchases = Math.max(0, Math.round(clicks * jitter(0.055, 0.35)));
          const purchaseValue = spend * roas;

          results.push({
            campaign_id: c.id,
            campaign_name: c.name,
            adset_id: adset.id,
            adset_name: adset.name,
            ad_id: ad.id,
            ad_name: ad.name,
            impressions: String(impressions),
            clicks: String(clicks),
            spend: spend.toFixed(2),
            ctr: (ctr * 100).toFixed(4),
            cpc: cpc.toFixed(2),
            cpm: cpm.toFixed(2),
            purchase_roas: [{ action_type: 'omni_purchase', value: roas.toFixed(2) }],
            actions: purchases > 0 ? [{ action_type: 'omni_purchase', value: String(purchases) }] : [],
            action_values: [{ action_type: 'omni_purchase', value: purchaseValue.toFixed(2) }],
            date_start: dateStr,
            date_stop: dateStr,
          });
        }
      }
    }
  }

  return results;
}

export const MOCK_CREATIVES: AdCreative[] = [
  {
    id: 'demo_ad_001',
    ad_creative_body: '봄 신상품 최대 40% 할인! 지금 바로 확인하세요.',
    ad_creative_link_title: '봄 컬렉션 쇼핑하기',
    ad_snapshot_url: 'https://placehold.co/400x500/3b82f6/white?text=봄+신상품',
    ad_delivery_start_time: '2026-03-01',
    media_type: 'IMAGE',
    page_name: '한국 뷰티 브랜드 A',
  },
  {
    id: 'demo_ad_002',
    ad_creative_body: '오늘만 특가! 놓치면 후회하는 한정 세일.',
    ad_creative_link_title: '특가 상품 보기',
    ad_snapshot_url: 'https://placehold.co/400x500/10b981/white?text=한정+세일',
    ad_delivery_start_time: '2026-03-15',
    media_type: 'IMAGE',
    page_name: '이커머스 쇼핑몰 B',
  },
  {
    id: 'demo_ad_003',
    ad_creative_body: '무료 체험 신청하고 실력을 키워보세요.',
    ad_creative_link_title: '무료 체험 시작',
    ad_snapshot_url: 'https://placehold.co/400x500/f59e0b/white?text=무료+체험',
    ad_delivery_start_time: '2026-02-20',
    media_type: 'VIDEO',
    page_name: '교육 서비스 C',
  },
  {
    id: 'demo_ad_004',
    ad_creative_body: '고객 만족도 98%! 베스트셀러 상품을 만나보세요.',
    ad_creative_link_title: '베스트셀러 확인',
    ad_snapshot_url: 'https://placehold.co/400x500/8b5cf6/white?text=베스트셀러',
    ad_delivery_start_time: '2026-04-01',
    media_type: 'IMAGE',
    page_name: '한국 뷰티 브랜드 A',
  },
];
