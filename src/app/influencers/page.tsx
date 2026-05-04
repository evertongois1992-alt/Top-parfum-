'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Plus, Search, Users } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { Influencer, Platform } from '@/lib/types';
import InfluencerCard from '@/components/influencers/InfluencerCard';

export default function InfluencersPage() {
  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState<Platform | 'all'>('all');

  useEffect(() => {
    loadInfluencers();
  }, []);

  const loadInfluencers = async () => {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('influencers')
      .select('*, contract_deliverables(*)')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setInfluencers(data);
    }
    setLoading(false);
  };

  const filtered = useMemo(() => {
    let result = influencers;

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.instagram_handle?.toLowerCase().includes(q) ||
          i.tiktok_handle?.toLowerCase().includes(q) ||
          i.youtube_handle?.toLowerCase().includes(q)
      );
    }

    if (platformFilter !== 'all') {
      result = result.filter((i) => {
        if (platformFilter === 'instagram') return !!i.instagram_handle;
        if (platformFilter === 'tiktok') return !!i.tiktok_handle;
        if (platformFilter === 'youtube') return !!i.youtube_handle;
        return true;
      });
    }

    return result;
  }, [influencers, search, platformFilter]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Influenciadores</h1>
          <p className="text-sm text-text-secondary mt-1">
            {influencers.length} influenciador{influencers.length !== 1 ? 'es' : ''} cadastrado{influencers.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link
          href="/influencers/new"
          className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-bg-primary hover:bg-accent-hover transition-colors"
        >
          <Plus size={18} />
          Cadastrar Influenciador
        </Link>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome ou handle..."
            className="w-full rounded-lg border border-border-primary bg-bg-secondary py-2.5 pl-10 pr-4 text-sm text-text-primary outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 placeholder:text-text-muted transition-colors"
          />
        </div>
        <div className="flex gap-1 rounded-lg bg-bg-secondary p-1 border border-border-primary">
          {(['all', 'instagram', 'tiktok', 'youtube'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPlatformFilter(p)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                platformFilter === p
                  ? 'bg-accent/15 text-accent'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {p === 'all' ? 'Todos' : p === 'instagram' ? 'Instagram' : p === 'tiktok' ? 'TikTok' : 'YouTube'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="animate-pulse rounded-xl border border-border-primary bg-bg-secondary p-5">
              <div className="flex items-start gap-4">
                <div className="h-14 w-14 rounded-full bg-bg-tertiary" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-32 rounded bg-bg-tertiary" />
                  <div className="h-4 w-48 rounded bg-bg-tertiary" />
                </div>
              </div>
              <div className="mt-4 h-4 w-24 rounded bg-bg-tertiary" />
              <div className="mt-3 h-4 w-40 rounded bg-bg-tertiary" />
              <div className="mt-4 border-t border-border-primary pt-4">
                <div className="h-6 w-20 rounded bg-bg-tertiary" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-primary py-16">
          <Users size={48} className="mb-4 text-text-muted" />
          <h3 className="mb-2 text-lg font-bold text-text-primary">
            {influencers.length === 0 ? 'Nenhum influenciador cadastrado' : 'Nenhum resultado encontrado'}
          </h3>
          <p className="mb-6 text-sm text-text-secondary">
            {influencers.length === 0
              ? 'Comece cadastrando seu primeiro influenciador.'
              : 'Tente ajustar sua busca ou filtros.'}
          </p>
          {influencers.length === 0 && (
            <Link
              href="/influencers/new"
              className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-bg-primary hover:bg-accent-hover transition-colors"
            >
              <Plus size={18} />
              Cadastrar Influenciador
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((influencer) => (
            <InfluencerCard key={influencer.id} influencer={influencer} />
          ))}
        </div>
      )}
    </div>
  );
}
