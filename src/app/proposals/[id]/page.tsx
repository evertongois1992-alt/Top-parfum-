'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowLeft, Pencil, Trash2, Copy, FileText, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { Proposal, ProposalInfluencer } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import ProposalForm from '@/components/proposals/ProposalForm';

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  draft: { label: 'Rascunho', className: 'bg-gray-500/15 text-gray-400' },
  sent: { label: 'Enviada', className: 'bg-info/15 text-info' },
  accepted: { label: 'Aceita', className: 'bg-success/15 text-success' },
  rejected: { label: 'Recusada', className: 'bg-error/15 text-error' },
};

export default function ProposalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEditMode = searchParams.get('edit') === 'true';

  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [proposalInfluencers, setProposalInfluencers] = useState<ProposalInfluencer[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(isEditMode);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [duplicating, setDuplicating] = useState(false);

  const loadProposal = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('proposals')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error || !data) {
      toast.error('Proposta não encontrada');
      router.push('/proposals');
      return;
    }
    setProposal(data);

    const { data: piData } = await supabase
      .from('proposal_influencers')
      .select('*, influencer:influencers(*), proposal_deliverables(*, contract_deliverable:contract_deliverables(*))')
      .eq('proposal_id', params.id);

    setProposalInfluencers(piData || []);
    setLoading(false);
  }, [params.id, router]);

  useEffect(() => {
    loadProposal();
  }, [loadProposal]);

  const handleDelete = async () => {
    if (!proposal) return;
    setDeleting(true);
    const supabase = createClient();
    const { error } = await supabase.from('proposals').delete().eq('id', proposal.id);
    if (error) {
      toast.error('Erro ao excluir: ' + error.message);
      setDeleting(false);
      return;
    }
    toast.success('Proposta excluída!');
    router.push('/proposals');
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!proposal) return;
    const supabase = createClient();
    const { error } = await supabase.from('proposals').update({ status: newStatus }).eq('id', proposal.id);
    if (error) {
      toast.error('Erro ao atualizar status');
      return;
    }
    toast.success('Status atualizado!');
    setProposal({ ...proposal, status: newStatus as Proposal['status'] });
  };

  const handleDuplicate = async () => {
    if (!proposal) return;
    setDuplicating(true);
    const supabase = createClient();

    try {
      const { data: newProposal, error } = await supabase
        .from('proposals')
        .insert({
          client_name: proposal.client_name,
          client_company: proposal.client_company,
          client_email: proposal.client_email,
          client_phone: proposal.client_phone,
          title: `${proposal.title} (cópia)`,
          pricing_model: proposal.pricing_model,
          package_price: proposal.package_price,
          agency_fee_percent: proposal.agency_fee_percent,
          valid_until: proposal.valid_until,
          status: 'draft',
          notes: proposal.notes,
          total_cost: proposal.total_cost,
          total_charge: proposal.total_charge,
        })
        .select('id')
        .single();

      if (error) throw error;

      for (const pi of proposalInfluencers) {
        const { data: newPI, error: piError } = await supabase
          .from('proposal_influencers')
          .insert({
            proposal_id: newProposal.id,
            influencer_id: pi.influencer_id,
            charge_value: pi.charge_value,
            notes: pi.notes,
          })
          .select('id')
          .single();

        if (piError) throw piError;

        const pds = (pi as unknown as { proposal_deliverables: { contract_deliverable_id: string; quantity: number }[] }).proposal_deliverables;
        if (pds && pds.length > 0) {
          await supabase.from('proposal_deliverables').insert(
            pds.map((pd) => ({
              proposal_influencer_id: newPI.id,
              contract_deliverable_id: pd.contract_deliverable_id,
              quantity: pd.quantity,
            }))
          );
        }
      }

      toast.success('Proposta duplicada!');
      router.push(`/proposals/${newProposal.id}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro';
      toast.error(`Erro ao duplicar: ${message}`);
    } finally {
      setDuplicating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-accent" />
      </div>
    );
  }

  if (!proposal) return null;

  if (editing) {
    return (
      <div>
        <div className="mb-6">
          <button onClick={() => setEditing(false)} className="mb-4 inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors">
            <ArrowLeft size={16} /> Voltar para detalhes
          </button>
          <h1 className="text-2xl font-bold text-text-primary">Editar Proposta</h1>
        </div>
        <ProposalForm proposal={proposal} proposalInfluencers={proposalInfluencers as never} />
      </div>
    );
  }

  const status = STATUS_CONFIG[proposal.status] || STATUS_CONFIG.draft;
  const totalCost = proposal.total_cost || 0;
  const totalCharge = proposal.total_charge || 0;
  const margin = totalCharge - totalCost;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/proposals" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors">
          <ArrowLeft size={16} /> Voltar para propostas
        </Link>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 rounded-lg bg-accent/15 px-4 py-2 text-sm font-medium text-accent hover:bg-accent/25 transition-colors">
            <Pencil size={16} /> Editar
          </button>
          <Link href={`/proposals/${proposal.id}/preview`} className="flex items-center gap-1.5 rounded-lg bg-accent/15 px-4 py-2 text-sm font-medium text-accent hover:bg-accent/25 transition-colors">
            <FileText size={16} /> Gerar PDF
          </Link>
          <button onClick={handleDuplicate} disabled={duplicating} className="flex items-center gap-1.5 rounded-lg border border-border-primary px-4 py-2 text-sm font-medium text-text-secondary hover:bg-bg-tertiary disabled:opacity-50 transition-colors">
            {duplicating ? <Loader2 size={16} className="animate-spin" /> : <Copy size={16} />} Duplicar
          </button>
          <button onClick={() => setShowDeleteModal(true)} className="flex items-center gap-1.5 rounded-lg bg-error/15 px-4 py-2 text-sm font-medium text-error hover:bg-error/25 transition-colors">
            <Trash2 size={16} /> Excluir
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="mb-6 rounded-xl border border-border-primary bg-bg-secondary p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">{proposal.title}</h1>
            <p className="mt-1 text-text-secondary">
              {proposal.client_name}{proposal.client_company && ` — ${proposal.client_company}`}
            </p>
            {proposal.client_email && <p className="text-sm text-text-muted">{proposal.client_email}</p>}
            {proposal.client_phone && <p className="text-sm text-text-muted">{proposal.client_phone}</p>}
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-medium ${status.className}`}>{status.label}</span>
            <select
              value={proposal.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="rounded-lg border border-border-primary bg-bg-primary px-3 py-1.5 text-xs text-text-primary outline-none focus:border-accent"
            >
              <option value="draft">Rascunho</option>
              <option value="sent">Enviada</option>
              <option value="accepted">Aceita</option>
              <option value="rejected">Recusada</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-text-muted">
          <span>Criada em {formatDate(proposal.created_at)}</span>
          {proposal.valid_until && <span>Válida até {formatDate(proposal.valid_until)}</span>}
          <span>{proposal.pricing_model === 'package' ? 'Pacote fechado' : 'Preço individual'}</span>
        </div>
      </div>

      {/* Notes */}
      {proposal.notes && (
        <div className="mb-6 rounded-xl border border-border-primary bg-bg-secondary p-5">
          <h3 className="mb-2 text-sm font-bold text-text-primary">Notas internas</h3>
          <p className="text-sm text-text-secondary whitespace-pre-wrap">{proposal.notes}</p>
        </div>
      )}

      {/* Influencers */}
      <div className="mb-6 rounded-xl border border-border-primary bg-bg-secondary p-5">
        <h3 className="mb-4 text-lg font-bold text-text-primary">Influenciadores ({proposalInfluencers.length})</h3>
        <div className="space-y-3">
          {proposalInfluencers.map((pi) => {
            const inf = (pi as unknown as { influencer: { name: string; photo_url: string | null } }).influencer;
            const pds = (pi as unknown as { proposal_deliverables: { quantity: number; contract_deliverable: { platform: string; content_type: string; description: string | null } }[] }).proposal_deliverables || [];
            return (
              <div key={pi.id} className="rounded-lg border border-border-primary bg-bg-primary p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {inf.photo_url ? (
                      <img src={inf.photo_url} alt="" className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 text-accent text-xs font-bold">
                        {inf.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)}
                      </div>
                    )}
                    <span className="font-medium text-text-primary">{inf.name}</span>
                  </div>
                  <span className="text-sm font-bold text-accent">{formatCurrency(pi.charge_value)}</span>
                </div>
                {pds.length > 0 && (
                  <div className="space-y-1">
                    {pds.map((pd, idx) => (
                      <div key={idx} className="flex items-center justify-between text-xs text-text-secondary px-2 py-1 rounded bg-bg-secondary">
                        <span>
                          {pd.contract_deliverable?.platform === 'instagram' ? 'IG' : pd.contract_deliverable?.platform === 'tiktok' ? 'TT' : 'YT'} — {pd.contract_deliverable?.content_type}
                        </span>
                        <span className="font-medium">{pd.quantity}x</span>
                      </div>
                    ))}
                  </div>
                )}
                {pi.notes && <p className="mt-2 text-xs text-text-muted">{pi.notes}</p>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Financial Summary */}
      <div className="mb-6 rounded-xl border border-accent/30 bg-accent/5 p-5">
        <h3 className="mb-4 text-lg font-bold text-text-primary">Resumo Financeiro</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border-primary bg-bg-secondary p-4">
            <p className="text-xs text-text-muted mb-1">Custo total</p>
            <p className="text-xl font-bold text-error">{formatCurrency(totalCost)}</p>
          </div>
          <div className="rounded-lg border border-border-primary bg-bg-secondary p-4">
            <p className="text-xs text-text-muted mb-1">Cobrança total</p>
            <p className="text-xl font-bold text-accent">{formatCurrency(totalCharge)}</p>
          </div>
          <div className="rounded-lg border border-border-primary bg-bg-secondary p-4">
            <p className="text-xs text-text-muted mb-1">Margem</p>
            <p className={`text-xl font-bold ${margin >= 0 ? 'text-success' : 'text-error'}`}>
              {formatCurrency(margin)}
            </p>
          </div>
        </div>
      </div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-border-primary bg-bg-secondary p-6">
            <h3 className="text-lg font-bold text-text-primary">Excluir proposta</h3>
            <p className="mt-2 text-sm text-text-secondary">
              Tem certeza que deseja excluir <strong>{proposal.title}</strong>?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowDeleteModal(false)} className="rounded-lg border border-border-primary px-4 py-2 text-sm font-medium text-text-secondary hover:bg-bg-tertiary transition-colors">Cancelar</button>
              <button onClick={handleDelete} disabled={deleting} className="flex items-center gap-2 rounded-lg bg-error px-4 py-2 text-sm font-bold text-white hover:bg-error/90 disabled:opacity-50 transition-colors">
                {deleting && <Loader2 size={14} className="animate-spin" />} Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
