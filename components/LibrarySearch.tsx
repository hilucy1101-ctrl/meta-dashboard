'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface SearchParams {
  terms?: string;
  pageIds?: string;
  country: string;
}

interface Props {
  onSearch: (params: SearchParams) => void;
  loading: boolean;
}

export default function LibrarySearch({ onSearch, loading }: Props) {
  const [mode, setMode] = useState<'keyword' | 'page'>('keyword');
  const [terms, setTerms] = useState('');
  const [pageIds, setPageIds] = useState('');
  const [country, setCountry] = useState('KR');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'keyword') onSearch({ terms, country });
    else onSearch({ pageIds, country });
  };

  const modeClass = (m: string) =>
    `px-4 py-2 rounded-md text-sm font-medium transition-colors ${
      mode === m ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-2">
        <button type="button" className={modeClass('keyword')} onClick={() => setMode('keyword')}>
          키워드 검색
        </button>
        <button type="button" className={modeClass('page')} onClick={() => setMode('page')}>
          경쟁사 페이지
        </button>
      </div>

      {mode === 'keyword' ? (
        <input
          type="text"
          placeholder="예: 다이어트 보조제, 스킨케어, 운동용품..."
          value={terms}
          onChange={e => setTerms(e.target.value)}
          className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      ) : (
        <div className="space-y-1">
          <input
            type="text"
            placeholder="Facebook 페이지 ID (쉼표로 구분, 예: 123456789,987654321)"
            value={pageIds}
            onChange={e => setPageIds(e.target.value)}
            className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <p className="text-xs text-gray-400">페이지 ID는 경쟁사 Facebook 페이지 URL에서 확인할 수 있습니다.</p>
        </div>
      )}

      <div className="flex items-center gap-3">
        <select
          value={country}
          onChange={e => setCountry(e.target.value)}
          className="border rounded-md px-3 py-2 text-sm focus:outline-none"
        >
          <option value="KR">한국</option>
          <option value="US">미국</option>
          <option value="JP">일본</option>
          <option value="TW">대만</option>
          <option value="ALL">전체</option>
        </select>
        <Button type="submit" disabled={loading}>
          {loading ? '검색 중...' : '검색'}
        </Button>
      </div>
    </form>
  );
}
