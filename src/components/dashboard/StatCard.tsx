'use client';

import { ReactNode } from 'react';

interface Props {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
}

export default function StatCard({ title, value, subtitle, icon, trend }: Props) {
  return (
    <div className="rounded-xl border border-border-primary bg-bg-secondary p-5 transition-all hover:border-border-hover">
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent">
          {icon}
        </div>
      </div>
      <div className="mt-4">
        <p className="text-sm text-text-secondary">{title}</p>
        <p className={`text-2xl font-bold mt-1 ${
          trend === 'up' ? 'text-success' : trend === 'down' ? 'text-error' : 'text-text-primary'
        }`}>
          {value}
        </p>
        {subtitle && (
          <p className="text-xs text-text-muted mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
