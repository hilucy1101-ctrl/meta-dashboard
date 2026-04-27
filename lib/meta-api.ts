const BASE_URL = `https://graph.facebook.com/${process.env.META_API_VERSION ?? 'v20.0'}`;

function getToken(): string {
  const token = process.env.META_ACCESS_TOKEN;
  if (!token) throw new Error('META_ACCESS_TOKEN is not configured');
  return token;
}

export interface AdAccount {
  id: string;
  name: string;
  currency: string;
  account_status: number;
}

export interface CampaignInsight {
  campaign_id: string;
  campaign_name: string;
  adset_id?: string;
  adset_name?: string;
  ad_id?: string;
  ad_name?: string;
  impressions: string;
  clicks: string;
  spend: string;
  ctr: string;
  cpc: string;
  cpm?: string;
  purchase_roas: { action_type: string; value: string }[];
  actions?: { action_type: string; value: string }[];
  action_values?: { action_type: string; value: string }[];
  date_start: string;
  date_stop: string;
}

export async function fetchAdAccounts(): Promise<AdAccount[]> {
  const url = `${BASE_URL}/me/adaccounts?fields=id,name,currency,account_status`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${getToken()}` },
    cache: 'no-store',
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Meta API error ${res.status}: ${err}`);
  }
  const data = await res.json();
  return data.data ?? [];
}

export async function fetchPerformanceData(
  accountId: string,
  since: string,
  until: string
): Promise<CampaignInsight[]> {
  const timeRange = JSON.stringify({ since, until });

  const fields = [
    'campaign_id',
    'campaign_name',
    'adset_id',
    'adset_name',
    'ad_id',
    'ad_name',
    'impressions',
    'clicks',
    'spend',
    'ctr',
    'cpc',
    'cpm',
    'purchase_roas',
    'actions',
    'action_values',
    'date_start',
    'date_stop',
  ].join(',');

  const url =
    `${BASE_URL}/${accountId}/insights` +
    `?fields=${fields}` +
    `&time_range=${encodeURIComponent(timeRange)}` +
    `&level=ad`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${getToken()}` },
    cache: 'no-store',
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Meta API error ${res.status}: ${err}`);
  }
  const data = await res.json();
  return data.data ?? [];
}
