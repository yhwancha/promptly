'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendPoint } from '@/lib/api';

interface TrendChartProps {
  data: TrendPoint[];
}

export default function TrendChart({ data }: TrendChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center text-gray-500">
        No trend data available yet. Score some prompts to see trends.
      </div>
    );
  }

  const formattedData = data.map((point) => ({
    ...point,
    date: new Date(point.date).toLocaleDateString(),
  }));

  return (
    <div className="bg-white rounded-lg border p-4">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={formattedData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="overall" stroke="#6366f1" strokeWidth={2} name="Overall" />
          <Line type="monotone" dataKey="clarity" stroke="#22c55e" strokeWidth={1} name="Clarity" />
          <Line type="monotone" dataKey="safety" stroke="#ef4444" strokeWidth={1} name="Safety" />
          <Line type="monotone" dataKey="structure" stroke="#f59e0b" strokeWidth={1} name="Structure" />
          <Line type="monotone" dataKey="evaluability" stroke="#3b82f6" strokeWidth={1} name="Evaluability" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
