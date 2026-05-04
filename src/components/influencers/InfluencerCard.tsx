'use client';

import Link from 'next/link';
import { Instagram, Youtube, Pencil, Eye } from 'lucide-react';
import { Influencer } from '@/lib/types';
import { formatCurrency, formatNumber, getInitials, cn } from '@/lib/utils';

function TikTokIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.98a8.21 8.21 0 0 0 4.76 1.52V7.05a4.84 4.84 0 0 1-1-.36z" />
    </svg>
  );
}

function getDeliverableSummary(deliverables: Influencer['contract_deliverables']): string {
  if (!deliverables || deliverables.length === 0) return 'Sem entregáveis';
  return deliverables
    .map((d) => `${d.quantity} ${d.content_type}`)
    .join(' · ');
}

function getTotalFollowers(influencer: Influencer): number | null {
  const total = (influencer.ig_followers || 0) + (influencer.tt_followers || 0) + (influencer.yt_subscribers || 0);
  return total > 0 ? total : null;
}

export default function InfluencerCard({ influencer }: { influencer: Influencer }) {
  const totalFollowers = getTotalFollowers(influencer);

  return (
    <div className="group rounded-xl border border-border-primary bg-bg-secondary p-5 transition-all hover:border-border-hover hover:shadow-lg hover:shadow-accent/5">
      <div className="flex items-start gap-4">
        {influencer.photo_url ? (
          <img
            src={influencer.photo_url}
            alt={influencer.name}
            className="h-14 w-14 rounded-full object-cover ring-2 ring-border-primary"
          />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/20 text-accent font-bold text-lg ring-2 ring-border-primary">
            {getInitials(influencer.name)}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-text-primary text-lg truncate">{influencer.name}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-text-secondary">
            {influencer.instagram_handle && (
              <span className="flex items-center gap-1">
                <Instagram size={14} className="text-pink-400" />
                @{influencer.instagram_handle}
              </span>
            )}
            {influencer.tiktok_handle && (
              <span className="flex items-center gap-1">
                <TikTokIcon size={14} />
                @{influencer.tiktok_handle}
              </span>
            )}
            {influencer.youtube_handle && (
              <span className="flex items-center gap-1">
                <Youtube size={14} className="text-red-500" />
                @{influencer.youtube_handle}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {influencer.niche && (
          <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-accent">
            {influencer.niche}
          </span>
        )}
        {totalFollowers && (
          <span className="rounded-full bg-bg-tertiary px-2.5 py-0.5 text-xs font-medium text-text-secondary">
            {formatNumber(totalFollowers)} seguidores
          </span>
        )}
      </div>

      <div className="mt-3 text-sm text-text-secondary">
        {getDeliverableSummary(influencer.contract_deliverables)}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border-primary pt-4">
        <span className="text-lg font-bold text-accent">
          {formatCurrency(influencer.contract_value)}
        </span>
        <div className="flex gap-2">
          <Link
            href={`/influencers/${influencer.id}`}
            className="flex items-center gap-1.5 rounded-lg bg-bg-tertiary px-3 py-1.5 text-xs font-medium text-text-secondary hover:text-text-primary transition-colors"
          >
            <Eye size={14} />
            Detalhes
          </Link>
          <Link
            href={`/influencers/${influencer.id}?edit=true`}
            className="flex items-center gap-1.5 rounded-lg bg-accent/15 px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent/25 transition-colors"
          >
            <Pencil size={14} />
            Editar
          </Link>
        </div>
      </div>
    </div>
  );
}
