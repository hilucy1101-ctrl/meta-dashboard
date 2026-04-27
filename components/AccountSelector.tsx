'use client';

import { useEffect, useState } from 'react';

interface AdAccount {
  id: string;
  name: string;
  currency: string;
}

interface Props {
  onSelect: (accountId: string, accountName: string) => void;
}

export default function AccountSelector({ onSelect }: Props) {
  const [accounts, setAccounts] = useState<AdAccount[]>([]);
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/meta/accounts')
      .then(r => r.json())
      .then(({ accounts: list }) => {
        setAccounts(list ?? []);
        if (list?.length > 0) {
          setSelected(list[0].id);
          onSelect(list[0].id, list[0].name);
        }
      })
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelected(id);
    const account = accounts.find(a => a.id === id);
    if (account) onSelect(account.id, account.name);
  };

  if (loading) return <div className="text-sm text-gray-400">계정 로딩 중...</div>;
  if (accounts.length === 0) return <div className="text-sm text-red-500">접근 가능한 광고 계정이 없습니다.</div>;

  return (
    <select
      value={selected}
      onChange={handleChange}
      className="border rounded-md px-3 py-2 text-sm bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      {accounts.map(a => (
        <option key={a.id} value={a.id}>
          {a.name} ({a.currency})
        </option>
      ))}
    </select>
  );
}
