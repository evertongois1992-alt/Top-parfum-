'use client';

import { useState } from 'react';
import { Instagram, Youtube, RefreshCw, ExternalLink, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Influencer } from '@/lib/types';
import { createClient } from '@/lib/supabase';
import { formatNumber, isMetricsOutdated, formatDate } from '@/lib/utils';
import MetricsManualForm from './MetricsManualForm';

function TikTokIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.98a8.21 8.21 0 0 0 4.76 1.52V7.05a4.84 4.84 0 0 1-1-.36z" />
    </svg>
  );
}

type Tab = 'instagram' | 'tiktok' | 'youtube';

export default function MetricsPanel({ influencer, onRefresh }: { influencer: Influencer; onRefresh: () => void }) {
  const [activeTab, setActiveTab] = useState<Tab>('instagram');
  const [loadingYT, setLoadingYT] = useState(false);
  const [editingIG, setEditingIG] = useState(false);
  const [editingTT, setEditingTT] = useState(false);

  const tabs: { key: Tab; label: string; icon: React.ReactNode; hasHandle: boolean }[] = [
    { key: 'instagram', label: 'Instagram', icon: <Instagram size={16} className="text-pink-400" />, hasHandle: !!influencer.instagram_handle },
    { key: 'tiktok', label: 'TikTok', icon: <TikTokIcon size={16} />, hasHandle: !!influencer.tiktok_handle },
    { key: 'youtube', label: 'YouTube', icon: <Youtube size={16} className="text-red-500" />, hasHandle: !!influencer.youtube_handle },
  ];

  const handleRefreshYouTube = async () => {
    if (!influencer.youtube_handle) {
      toast.error('Handle do YouTube não cadastrado');
      return;
    }
    setLoadingYT(true);
    try {
      const res = await fetch('/api/metrics/youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          influencer_id: influencer.id,
          youtube_handle: influencer.youtube_handle,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Erro ao atualizar métricas');
      }
      toast.success('Métricas do YouTube atualizadas!');
      onRefresh();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido';
      toast.error(message);
    } finally {
      setLoadingYT(false);
    }
  };

  const renderMetricCard = (label: string, value: string | number | null, suffix?: string) => (
    <div className="rounded-lg border border-border-primary bg-bg-primary p-4">
      <p className="text-xs text-text-muted mb-1">{label}</p>
      <p className="text-xl font-bold text-text-primary">
        {value !== null && value !== undefined ? (
          <>
            {typeof value === 'number' ? formatNumber(value) : value}
            {suffix && <span className="text-sm font-normal text-text-secondary ml-1">{suffix}</span>}
          </>
        ) : (
          <span className="text-text-muted">—</span>
        )}
      </p>
    </div>
  );

  const renderUpdatedBadge = (updatedAt: string | null) => {
    if (!updatedAt) return <span className="text-xs text-text-muted">Sem dados</span>;
    const outdated = isMetricsOutdated(updatedAt);
    return (
      <span className={`flex items-center gap-1 text-xs ${outdated ? 'text-warning' : 'text-success'}`}>
        {outdated && <AlertTriangle size={12} />}
        {outdated ? 'Dados desatualizados' : 'Atualizado'} em {formatDate(updatedAt)}
      </span>
    );
  };

  return (
    <div className="rounded-xl border border-border-primary bg-bg-secondary p-5">
      <h3 className="mb-4 text-lg font-bold text-text-primary">Métricas de Audiência</h3>

      <div className="mb-4 flex gap-1 rounded-lg bg-bg-primary p-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-bg-tertiary text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            } ${!tab.hasHandle ? 'opacity-50' : ''}`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {activeTab === 'instagram' && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            {renderUpdatedBadge(influencer.ig_metrics_updated_at)}
            <div className="flex gap-2">
              {influencer.instagram_handle && (
                <a
                  href={`https://instagram.com/${influencer.instagram_handle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-text-secondary hover:text-accent transition-colors"
                >
                  <ExternalLink size={12} />
                  Abrir perfil
                </a>
              )}
              <button
                onClick={() => setEditingIG(!editingIG)}
                className="flex items-center gap-1 text-xs text-accent hover:text-accent-hover transition-colors"
              >
                <RefreshCw size={12} />
                Atualizar
              </button>
            </div>
          </div>
          {editingIG ? (
            <MetricsManualForm
              influencerId={influencer.id}
              platform="instagram"
              initialData={{
                followers: influencer.ig_followers,
                avgViews: influencer.ig_avg_views,
                engagementRate: influencer.ig_engagement_rate,
              }}
              onSave={() => {
                setEditingIG(false);
                onRefresh();
              }}
              onCancel={() => setEditingIG(false)}
            />
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {renderMetricCard('Seguidores', influencer.ig_followers)}
              {renderMetricCard('Média de Views', influencer.ig_avg_views)}
              {renderMetricCard('Engajamento', influencer.ig_engagement_rate, '%')}
            </div>
          )}
        </div>
      )}

      {activeTab === 'tiktok' && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            {renderUpdatedBadge(influencer.tt_metrics_updated_at)}
            <div className="flex gap-2">
              {influencer.tiktok_handle && (
                <a
                  href={`https://tiktok.com/@${influencer.tiktok_handle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-text-secondary hover:text-accent transition-colors"
                >
                  <ExternalLink size={12} />
                  Abrir perfil
                </a>
              )}
              <button
                onClick={() => setEditingTT(!editingTT)}
                className="flex items-center gap-1 text-xs text-accent hover:text-accent-hover transition-colors"
              >
                <RefreshCw size={12} />
                Atualizar
              </button>
            </div>
          </div>
          {editingTT ? (
            <MetricsManualForm
              influencerId={influencer.id}
              platform="tiktok"
              initialData={{
                followers: influencer.tt_followers,
                avgViews: influencer.tt_avg_views,
                engagementRate: influencer.tt_engagement_rate,
              }}
              onSave={() => {
                setEditingTT(false);
                onRefresh();
              }}
              onCancel={() => setEditingTT(false)}
            />
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {renderMetricCard('Seguidores', influencer.tt_followers)}
              {renderMetricCard('Média de Views', influencer.tt_avg_views)}
              {renderMetricCard('Engajamento', influencer.tt_engagement_rate, '%')}
            </div>
          )}
        </div>
      )}

      {activeTab === 'youtube' && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            {renderUpdatedBadge(influencer.yt_metrics_updated_at)}
            <div className="flex gap-2">
              {influencer.youtube_handle && (
                <a
                  href={`https://youtube.com/@${influencer.youtube_handle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs text-text-secondary hover:text-accent transition-colors"
                >
                  <ExternalLink size={12} />
                  Abrir canal
                </a>
              )}
              <button
                onClick={handleRefreshYouTube}
                disabled={loadingYT || !influencer.youtube_handle}
                className="flex items-center gap-1 text-xs text-accent hover:text-accent-hover disabled:opacity-50 transition-colors"
              >
                <RefreshCw size={12} className={loadingYT ? 'animate-spin' : ''} />
                Atualizar via API
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {renderMetricCard('Inscritos', influencer.yt_subscribers)}
            {renderMetricCard('Views totais', influencer.yt_total_views)}
            {renderMetricCard('Vídeos', influencer.yt_video_count)}
            {renderMetricCard('Média views', influencer.yt_avg_views)}
          </div>
        </div>
      )}
    </div>
  );
}
