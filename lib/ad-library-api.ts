const BASE_URL = `https://graph.facebook.com/${process.env.META_API_VERSION ?? 'v20.0'}`;
const TOKEN = process.env.META_ACCESS_TOKEN;

export interface AdCreative {
  id: string;
  ad_creative_body?: string;
  ad_creative_link_title?: string;
  ad_snapshot_url?: string;
  ad_delivery_start_time?: string;
  ad_delivery_stop_time?: string;
  media_type?: string;
  page_name?: string;
}

const COMMON_FIELDS = [
  'id',
  'ad_creative_body',
  'ad_creative_link_title',
  'ad_snapshot_url',
  'ad_delivery_start_time',
  'media_type',
  'page_name',
].join(',');

export async function searchByKeyword(
  terms: string,
  country: string = 'KR'
): Promise<AdCreative[]> {
  const url =
    `${BASE_URL}/ads_archive` +
    `?search_terms=${encodeURIComponent(terms)}` +
    `&ad_reached_countries=${country}` +
    `&fields=${COMMON_FIELDS}` +
    `&limit=24` +
    `&access_token=${TOKEN}`;

  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Ad Library API error ${res.status}: ${err}`);
  }
  const data = await res.json();
  return data.data ?? [];
}

export async function searchByPageId(
  pageIds: string[],
  country: string = 'KR'
): Promise<AdCreative[]> {
  const url =
    `${BASE_URL}/ads_archive` +
    `?search_page_ids=${pageIds.join(',')}` +
    `&ad_reached_countries=${country}` +
    `&fields=${COMMON_FIELDS}` +
    `&limit=24` +
    `&access_token=${TOKEN}`;

  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Ad Library API error ${res.status}: ${err}`);
  }
  const data = await res.json();
  return data.data ?? [];
}
