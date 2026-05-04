'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Plus, FileText } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { Proposal } from '@/lib/types';
import ProposalCard from '@/components/proposals/ProposalCard';

export default function ProposalsPage() {
  const [proposals, setProposals] = useState<(Proposal & { influencer_count: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    loadProposals();
  }, []);

  const loadProposals = async () => {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('proposals')
      .select('*, proposal_influencers(id)')
      .order('created_at', { ascending: false });

    if (!error && data) {
      const mapped = data.map((p: Proposal & { proposal_influencers: { id: string }[] }) => ({
        ...p,
        influencer_count: p.proposal_influencers?.length || 0,
      }));
      setProposals(mapped);
    }
    setLoading(false);
  };

  const statusCounts = useMemo(() => {
    const counts = { draft: 0, sent: 0, accepted: 0, rejected: 0 };
    proposals.forEach((p) => { counts[p.status]++; });
    return counts;
  }, [proposals]);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return proposals;
    return proposals.filter((p) => p.status === statusFilter);
  }, [proposals, statusFilter]);

  const statuses = [
    { key: 'all', label: 'Todas', count: proposals.length },
    { key: 'draft', label: 'Rascunho', count: statusCounts.draft },
    { key: 'sent', label: 'Enviadas', count: statusCounts.sent },
    { key: 'accepted', label: 'Aceitas', count: statusCounts.accepted },
    { key: 'rejected', label: 'Recusadas', count: statusCounts.rejected },
  ];

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Propostas</h1>
          <p className="text-sm text-text-secondary mt-1">{proposals.length} proposta{proposals.length !== 1 ? 's' : ''}</p>
        </div>
        <Link
          href="/proposals/new"
          className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-bg-primary hover:bg-accent-hover transition-colors"
        >
          <Plus size={18} />
          Nova Proposta
        </Link>
      </div>

      {/* Status filter tabs */}
      <div className="mb-6 flex gap-1 overflow-x-auto rounded-lg bg-bg-secondary p-1 border border-border-primary">
        {statuses.map((s) => (
          <button
            key={s.key}
            onClick={() => setStatusFilter(s.key)}
            className={`shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              statusFilter === s.key
                ? 'bg-accent/15 text-accent'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {s.label} <span className="ml-1 text-xs opacity-70">({s.count})</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse rounded-xl border border-border-primary bg-bg-secondary p-5">
              <div className="flex justify-between"><div className="h-5 w-40 rounded bg-bg-tertiary" /><div className="h-5 w-16 rounded bg-bg-tertiary" /></div>
              <div className="mt-3 h-4 w-32 rounded bg-bg-tertiary" />
              <div className="mt-4 h-4 w-48 rounded bg-bg-tertiary" />
              <div className="mt-4 border-t border-border-primary pt-4"><div className="h-6 w-24 rounded bg-bg-tertiary" /></div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-primary py-16">
          <FileText size={48} className="mb-4 text-text-muted" />
          <h3 className="mb-2 text-lg font-bold text-text-primary">
            {proposals.length === 0 ? 'Nenhuma proposta criada' : 'Nenhuma proposta encontrada'}
          </h3>
          <p className="mb-6 text-sm text-text-secondary">
            {proposals.length === 0 ? 'Crie sua primeira proposta de marketing.' : 'Tente alterar os filtros.'}
          </p>
          {proposals.length === 0 && (
            <Link
              href="/proposals/new"
              className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-bg-primary hover:bg-accent-hover transition-colors"
            >
              <Plus size={18} />
              Nova Proposta
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((proposal) => (
            <ProposalCard key={proposal.id} proposal={proposal} />
          ))}
        </div>
      )}
    </div>
  );
}
