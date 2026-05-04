'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Save, X, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase';

interface Props {
  influencerId: string;
  platform: 'instagram' | 'tiktok';
  initialData: {
    followers: number | null;
    avgViews: number | null;
    engagementRate: number | null;
  };
  onSave: () => void;
  onCancel: () => void;
}

export default function MetricsManualForm({ influencerId, platform, initialData, onSave, onCancel }: Props) {
  const [loading, setLoading] = useState(false);
  const [followers, setFollowers] = useState(initialData.followers?.toString() || '');
  const [avgViews, setAvgViews] = useState(initialData.avgViews?.toString() || '');
  const [engagementRate, setEngagementRate] = useState(initialData.engagementRate?.toString() || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();

    try {
      const prefix = platform === 'instagram' ? 'ig' : 'tt';
      const updateData: Record<string, unknown> = {
        [`${prefix}_followers`]: followers ? parseInt(followers) : null,
        [`${prefix}_avg_views`]: avgViews ? parseInt(avgViews) : null,
        [`${prefix}_engagement_rate`]: engagementRate ? parseFloat(engagementRate) : null,
        [`${prefix}_metrics_updated_at`]: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('influencers')
        .update(updateData)
        .eq('id', influencerId);

      if (error) throw error;
      toast.success(`Métricas do ${platform === 'instagram' ? 'Instagram' : 'TikTok'} atualizadas!`);
      onSave();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido';
      toast.error(`Erro ao salvar: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="mb-1 block text-xs text-text-secondary">Seguidores</label>
          <input
            type="number"
            value={followers}
            onChange={(e) => setFollowers(e.target.value)}
            placeholder="0"
            className="w-full rounded-lg border border-border-primary bg-bg-primary px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-text-secondary">Média de Views</label>
          <input
            type="number"
            value={avgViews}
            onChange={(e) => setAvgViews(e.target.value)}
            placeholder="0"
            className="w-full rounded-lg border border-border-primary bg-bg-primary px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-text-secondary">Engajamento (%)</label>
          <input
            type="number"
            step="0.01"
            value={engagementRate}
            onChange={(e) => setEngagementRate(e.target.value)}
            placeholder="0.00"
            className="w-full rounded-lg border border-border-primary bg-bg-primary px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-1 rounded-lg border border-border-primary px-3 py-1.5 text-xs text-text-secondary hover:bg-bg-tertiary transition-colors"
        >
          <X size={14} />
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-bg-primary hover:bg-accent-hover disabled:opacity-50 transition-colors"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Salvar
        </button>
      </div>
    </form>
  );
}
