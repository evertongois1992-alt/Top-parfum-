'use client';

import { getInitials, formatCurrency } from '@/lib/utils';

interface TopInfluencer {
  id: string;
  name: string;
  photo_url: string | null;
  proposal_count: number;
  total_value: number;
}

export default function TopInfluencers({ data }: { data: TopInfluencer[] }) {
  if (data.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-text-muted">
        Sem dados para exibir
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((inf, idx) => (
        <div key={inf.id} className="flex items-center gap-3 rounded-lg border border-border-primary bg-bg-primary p-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/15 text-xs font-bold text-accent">
            {idx + 1}
          </span>
          {inf.photo_url ? (
            <img src={inf.photo_url} alt="" className="h-9 w-9 rounded-full object-cover" />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-bg-tertiary text-text-secondary text-xs font-bold">
              {getInitials(inf.name)}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-text-primary truncate">{inf.name}</p>
            <p className="text-xs text-text-muted">{inf.proposal_count} proposta{inf.proposal_count !== 1 ? 's' : ''}</p>
          </div>
          <span className="text-sm font-bold text-accent">{formatCurrency(inf.total_value)}</span>
        </div>
      ))}
    </div>
  );
}
