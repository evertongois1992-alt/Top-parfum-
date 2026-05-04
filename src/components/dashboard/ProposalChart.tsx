'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface MonthData {
  month: string;
  sent: number;
  accepted: number;
  rejected: number;
}

export default function ProposalChart({ data }: { data: MonthData[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-text-muted">
        Sem dados para exibir
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
        <XAxis dataKey="month" tick={{ fill: '#a0a0a0', fontSize: 12 }} axisLine={{ stroke: '#2a2a2a' }} />
        <YAxis tick={{ fill: '#a0a0a0', fontSize: 12 }} axisLine={{ stroke: '#2a2a2a' }} allowDecimals={false} />
        <Tooltip
          contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#f0f0f0' }}
          labelStyle={{ color: '#a0a0a0' }}
        />
        <Legend wrapperStyle={{ fontSize: 12, color: '#a0a0a0' }} />
        <Bar dataKey="sent" name="Enviadas" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        <Bar dataKey="accepted" name="Aceitas" fill="#22c55e" radius={[4, 4, 0, 0]} />
        <Bar dataKey="rejected" name="Recusadas" fill="#ef4444" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
