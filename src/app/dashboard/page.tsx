'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Users, DollarSign, FileText, TrendingUp, Percent, PieChart as PieChartIcon, Eye } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { formatCurrency, formatDate } from '@/lib/utils';
import StatCard from '@/components/dashboard/StatCard';
import TopInfluencers from '@/components/dashboard/TopInfluencers';

const ProposalChart = dynamic(() => import('@/components/dashboard/ProposalChart'), { ssr: false });

const PlatformChart = dynamic(
  () =>
    import('recharts').then((mod) => {
      const { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } = mod;
      return function PlatformDistChart({ data }: { data: { name: string; value: number; color: string }[] }) {
        if (data.every((d) => d.value === 0)) {
          return <div className="flex h-64 items-center justify-center text-sm text-text-muted">Sem dados</div>;
        }
        return (
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" label={({ name, percent }: { name?: string; percent?: number }) => `${name ?? ''} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                {data.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px', color: '#f0f0f0' }} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#a0a0a0' }} />
            </PieChart>
          </ResponsiveContainer>
        );
      };
    }),
  { ssr: false }
);

interface DashboardData {
  totalInfluencers: number;
  igCount: number;
  ttCount: number;
  ytCount: number;
  monthlyCost: number;
  proposalsThisMonth: number;
  valueOfferedThisMonth: number;
  conversionRate: number;
  avgMargin: number;
  chartData: { month: string; sent: number; accepted: number; rejected: number }[];
  topInfluencers: { id: string; name: string; photo_url: string | null; proposal_count: number; total_value: number }[];
  recentProposals: { id: string; title: string; client_name: string; created_at: string; total_charge: number | null; status: string }[];
  platformDistribution: { name: string; value: number; color: string }[];
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  draft: { label: 'Rascunho', className: 'bg-gray-500/15 text-gray-400' },
  sent: { label: 'Enviada', className: 'bg-info/15 text-info' },
  accepted: { label: 'Aceita', className: 'bg-success/15 text-success' },
  rejected: { label: 'Recusada', className: 'bg-error/15 text-error' },
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    const supabase = createClient();
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    const [
      { data: influencers },
      { data: allProposals },
      { data: monthProposals },
      { data: proposalInfluencers },
      { data: allDeliverables },
    ] = await Promise.all([
      supabase.from('influencers').select('id, name, photo_url, contract_value, instagram_handle, tiktok_handle, youtube_handle'),
      supabase.from('proposals').select('id, created_at, status, total_cost, total_charge, title, client_name'),
      supabase.from('proposals').select('id, total_charge').gte('created_at', startOfMonth),
      supabase.from('proposal_influencers').select('influencer_id, charge_value, proposal_id'),
      supabase.from('contract_deliverables').select('platform'),
    ]);

    const inf = influencers || [];
    const props = allProposals || [];
    const monthProps = monthProposals || [];
    const pis = proposalInfluencers || [];
    const dels = allDeliverables || [];

    const igCount = inf.filter((i) => i.instagram_handle).length;
    const ttCount = inf.filter((i) => i.tiktok_handle).length;
    const ytCount = inf.filter((i) => i.youtube_handle).length;
    const monthlyCost = inf.reduce((s, i) => s + (i.contract_value || 0), 0);

    const sentCount = props.filter((p) => p.status === 'sent' || p.status === 'accepted' || p.status === 'rejected').length;
    const acceptedCount = props.filter((p) => p.status === 'accepted').length;
    const conversionRate = sentCount > 0 ? (acceptedCount / sentCount) * 100 : 0;

    const acceptedProposals = props.filter((p) => p.status === 'accepted');
    const avgMargin = acceptedProposals.length > 0
      ? acceptedProposals.reduce((s, p) => {
          const cost = p.total_cost || 0;
          const charge = p.total_charge || 0;
          return s + (cost > 0 ? ((charge - cost) / cost) * 100 : 0);
        }, 0) / acceptedProposals.length
      : 0;

    // Chart data - last 6 months
    const chartData: { month: string; sent: number; accepted: number; rejected: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = d.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
      const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
      const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
      const monthPropsFiltered = props.filter((p) => {
        const pDate = new Date(p.created_at);
        return pDate >= monthStart && pDate <= monthEnd;
      });
      chartData.push({
        month: monthStr,
        sent: monthPropsFiltered.filter((p) => p.status === 'sent').length,
        accepted: monthPropsFiltered.filter((p) => p.status === 'accepted').length,
        rejected: monthPropsFiltered.filter((p) => p.status === 'rejected').length,
      });
    }

    // Top influencers
    const infCounts: Record<string, { count: number; value: number }> = {};
    pis.forEach((pi) => {
      if (!infCounts[pi.influencer_id]) infCounts[pi.influencer_id] = { count: 0, value: 0 };
      infCounts[pi.influencer_id].count++;
      infCounts[pi.influencer_id].value += pi.charge_value || 0;
    });
    const topInfluencers = Object.entries(infCounts)
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 5)
      .map(([id, data]) => {
        const found = inf.find((i) => i.id === id);
        return {
          id,
          name: found?.name || 'Desconhecido',
          photo_url: found?.photo_url || null,
          proposal_count: data.count,
          total_value: data.value,
        };
      });

    // Platform distribution
    const platformCounts = { instagram: 0, tiktok: 0, youtube: 0 };
    dels.forEach((d) => {
      if (d.platform in platformCounts) {
        platformCounts[d.platform as keyof typeof platformCounts]++;
      }
    });

    setData({
      totalInfluencers: inf.length,
      igCount,
      ttCount,
      ytCount,
      monthlyCost,
      proposalsThisMonth: monthProps.length,
      valueOfferedThisMonth: monthProps.reduce((s, p) => s + (p.total_charge || 0), 0),
      conversionRate,
      avgMargin,
      chartData,
      topInfluencers,
      recentProposals: props.slice(0, 5).map((p) => ({
        id: p.id,
        title: p.title,
        client_name: p.client_name,
        created_at: p.created_at,
        total_charge: p.total_charge,
        status: p.status,
      })),
      platformDistribution: [
        { name: 'Instagram', value: platformCounts.instagram, color: '#E1306C' },
        { name: 'TikTok', value: platformCounts.tiktok, color: '#00f2ea' },
        { name: 'YouTube', value: platformCounts.youtube, color: '#FF0000' },
      ],
    });
    setLoading(false);
  };

  if (loading) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold text-text-primary">Dashboard</h1>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="animate-pulse rounded-xl border border-border-primary bg-bg-secondary p-5">
              <div className="h-10 w-10 rounded-lg bg-bg-tertiary" />
              <div className="mt-4 space-y-2">
                <div className="h-4 w-20 rounded bg-bg-tertiary" />
                <div className="h-8 w-24 rounded bg-bg-tertiary" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-text-primary">Dashboard</h1>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total de Influenciadores"
          value={data.totalInfluencers}
          subtitle={`IG: ${data.igCount} · TT: ${data.ttCount} · YT: ${data.ytCount}`}
          icon={<Users size={20} />}
        />
        <StatCard
          title="Custo da Carteira"
          value={formatCurrency(data.monthlyCost)}
          subtitle="Soma dos contratos"
          icon={<DollarSign size={20} />}
        />
        <StatCard
          title="Propostas este mês"
          value={data.proposalsThisMonth}
          icon={<FileText size={20} />}
        />
        <StatCard
          title="Valor ofertado este mês"
          value={formatCurrency(data.valueOfferedThisMonth)}
          icon={<TrendingUp size={20} />}
        />
        <StatCard
          title="Taxa de Conversão"
          value={`${data.conversionRate.toFixed(1)}%`}
          subtitle="Aceitas / Enviadas"
          icon={<Percent size={20} />}
          trend={data.conversionRate > 50 ? 'up' : data.conversionRate > 0 ? 'neutral' : 'neutral'}
        />
        <StatCard
          title="Margem Média"
          value={`${data.avgMargin.toFixed(1)}%`}
          subtitle="Nas propostas aceitas"
          icon={<PieChartIcon size={20} />}
          trend={data.avgMargin > 0 ? 'up' : data.avgMargin < 0 ? 'down' : 'neutral'}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Chart */}
        <div className="rounded-xl border border-border-primary bg-bg-secondary p-5">
          <h3 className="mb-4 text-lg font-bold text-text-primary">Propostas por Mês</h3>
          <ProposalChart data={data.chartData} />
        </div>

        {/* Top Influencers */}
        <div className="rounded-xl border border-border-primary bg-bg-secondary p-5">
          <h3 className="mb-4 text-lg font-bold text-text-primary">Top 5 Influenciadores</h3>
          <TopInfluencers data={data.topInfluencers} />
        </div>

        {/* Recent Proposals */}
        <div className="rounded-xl border border-border-primary bg-bg-secondary p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-text-primary">Últimas Propostas</h3>
            <Link href="/proposals" className="text-xs text-accent hover:text-accent-hover transition-colors">
              Ver todas
            </Link>
          </div>
          {data.recentProposals.length === 0 ? (
            <p className="text-sm text-text-muted">Nenhuma proposta criada.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border-primary text-left">
                    <th className="py-2 pr-3 font-medium text-text-secondary">Título</th>
                    <th className="py-2 pr-3 font-medium text-text-secondary">Cliente</th>
                    <th className="py-2 pr-3 font-medium text-text-secondary">Data</th>
                    <th className="py-2 pr-3 font-medium text-text-secondary">Valor</th>
                    <th className="py-2 font-medium text-text-secondary">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentProposals.map((p) => {
                    const status = STATUS_CONFIG[p.status] || STATUS_CONFIG.draft;
                    return (
                      <tr key={p.id} className="border-b border-border-primary/50">
                        <td className="py-2.5 pr-3">
                          <Link href={`/proposals/${p.id}`} className="text-text-primary hover:text-accent transition-colors">
                            {p.title}
                          </Link>
                        </td>
                        <td className="py-2.5 pr-3 text-text-secondary">{p.client_name}</td>
                        <td className="py-2.5 pr-3 text-text-muted">{formatDate(p.created_at)}</td>
                        <td className="py-2.5 pr-3 text-accent font-medium">{p.total_charge ? formatCurrency(p.total_charge) : '—'}</td>
                        <td className="py-2.5">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.className}`}>{status.label}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Platform Distribution */}
        <div className="rounded-xl border border-border-primary bg-bg-secondary p-5">
          <h3 className="mb-4 text-lg font-bold text-text-primary">Distribuição de Plataformas</h3>
          <PlatformChart data={data.platformDistribution} />
        </div>
      </div>
    </div>
  );
}
