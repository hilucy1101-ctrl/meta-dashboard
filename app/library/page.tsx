'use client';

import { useState } from 'react';
import Link from 'next/link';
import LibrarySearch from '@/components/LibrarySearch';
import CreativeCard from '@/components/CreativeCard';

interface AdCreative {
  id: string;
  ad_creative_body?: string;
  ad_creative_link_title?: string;
  ad_snapshot_url?: string;
  ad_delivery_start_time?: string;
  media_type?: string;
  page_name?: string;
}

interface SearchParams {
  terms?: string;
  pageIds?: string;
  country: string;
}

export default function LibraryPage() {
  const [creatives, setCreatives] = useState<AdCreative[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleSearch = async (params: SearchParams) => {
    setLoading(true);
    setSearched(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      if (params.terms) qs.set('terms', params.terms);
      if (params.pageIds) qs.set('page_ids', params.pageIds);
      qs.set('country', params.country);
      const res = await fetch(`/api/meta/library?${qs}`);
      const json = await res.json();
      if (json.error) { setError(json.error); return; }
      setCreatives(json.data ?? []);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">광고 라이브러리 탐색</h1>
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          ← 대시보드
        </Link>
      </header>

      <main className="px-6 py-6 space-y-6 max-w-7xl mx-auto">
        <div className="bg-white rounded-lg border p-6">
          <h2 className="text-sm font-semibold mb-4 text-gray-700">유사 크리에이티브 검색</h2>
          <LibrarySearch onSearch={handleSearch} loading={loading} />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-md px-4 py-3 text-sm">
            오류: {error}
          </div>
        )}

        {searched && !loading && (
          <p className="text-sm text-gray-500">
            {creatives.length > 0
              ? `${creatives.length}개의 광고를 찾았습니다.`
              : '검색 결과가 없습니다.'}
          </p>
        )}

        {creatives.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {creatives.map(c => (
              <CreativeCard key={c.id} creative={c} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
