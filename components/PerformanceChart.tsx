'use client';

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';

interface DataPoint {
  date: string;
  spend: number;
  roas: number;
}

interface Props {
  data: DataPoint[];
}

export default function PerformanceChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
        <YAxis
          yAxisId="left"
          tickFormatter={v => `₩${(v / 1000).toFixed(0)}K`}
          tick={{ fontSize: 12 }}
        />
        <YAxis
          yAxisId="right"
          orientation="right"
          tickFormatter={v => `${v.toFixed(1)}x`}
          tick={{ fontSize: 12 }}
        />
        <Tooltip
          formatter={(value, name) => {
            const num = typeof value === 'number' ? value : 0;
            return name === 'spend'
              ? [`₩${num.toLocaleString()}`, '지출']
              : [`${num.toFixed(2)}x`, 'ROAS'];
          }}
        />
        <Legend formatter={v => (v === 'spend' ? '지출' : 'ROAS')} />
        <Line yAxisId="left" type="monotone" dataKey="spend" stroke="#3b82f6" strokeWidth={2} dot={false} />
        <Line yAxisId="right" type="monotone" dataKey="roas" stroke="#10b981" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
