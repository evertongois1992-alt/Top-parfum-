'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowLeft, Pencil, Trash2, Instagram, Youtube, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { Influencer, PLATFORMS } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import InfluencerForm from '@/components/influencers/InfluencerForm';
import MetricsPanel from '@/components/influencers/MetricsPanel';

function TikTokIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.98a8.21 8.21 0 0 0 4.76 1.52V7.05a4.84 4.84 0 0 1-1-.36z" />
    </svg>
  );
}

export default function InfluencerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEditMode = searchParams.get('edit') === 'true';

  const [influencer, setInfluencer] = useState<Influencer | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(isEditMode);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadInfluencer = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('influencers')
      .select('*, contract_deliverables(*)')
      .eq('id', params.id)
      .single();

    if (error || !data) {
      toast.error('Influenciador não encontrado');
      router.push('/influencers');
      return;
    }
    setInfluencer(data);
    setLoading(false);
  }, [params.id, router]);

  useEffect(() => {
    loadInfluencer();
  }, [loadInfluencer]);

  const handleDelete = async () => {
    if (!influencer) return;
    setDeleting(true);
    const supabase = createClient();

    const { error } = await supabase
      .from('influencers')
      .delete()
      .eq('id', influencer.id);

    if (error) {
      toast.error('Erro ao excluir: ' + error.message);
      setDeleting(false);
      return;
    }

    toast.success('Influenciador excluído!');
    router.push('/influencers');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-accent" />
      </div>
    );
  }

  if (!influencer) return null;

  if (editing) {
    return (
      <div>
        <div className="mb-6">
          <button
            onClick={() => setEditing(false)}
            className="mb-4 inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
          >
            <ArrowLeft size={16} />
            Voltar para detalhes
          </button>
          <h1 className="text-2xl font-bold text-text-primary">Editar Influenciador</h1>
        </div>
        <div className="rounded-xl border border-border-primary bg-bg-secondary p-6">
          <InfluencerForm influencer={influencer} />
        </div>
      </div>
    );
  }

  const deliverablesByPlatform = (influencer.contract_deliverables || []).reduce<Record<string, NonNullable<typeof influencer.contract_deliverables>>>(
    (acc, d) => {
      if (!acc[d.platform]) acc[d.platform] = [];
      acc[d.platform].push(d);
      return acc;
    },
    {}
  );

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/influencers"
          className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
        >
          <ArrowLeft size={16} />
          Voltar para influenciadores
        </Link>
        <div className="flex gap-2">
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 rounded-lg bg-accent/15 px-4 py-2 text-sm font-medium text-accent hover:bg-accent/25 transition-colors"
          >
            <Pencil size={16} />
            Editar
          </button>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-error/15 px-4 py-2 text-sm font-medium text-error hover:bg-error/25 transition-colors"
          >
            <Trash2 size={16} />
            Excluir
          </button>
        </div>
      </div>

      {/* Profile header */}
      <div className="mb-6 rounded-xl border border-border-primary bg-bg-secondary p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {influencer.photo_url ? (
            <img
              src={influencer.photo_url}
              alt={influencer.name}
              className="h-20 w-20 rounded-full object-cover ring-2 ring-border-primary"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent/20 text-accent font-bold text-2xl ring-2 ring-border-primary">
              {influencer.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
            </div>
          )}
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-text-primary">{influencer.name}</h1>
            <div className="mt-2 flex flex-wrap gap-3 text-sm text-text-secondary">
              {influencer.instagram_handle && (
                <span className="flex items-center gap-1">
                  <Instagram size={16} className="text-pink-400" />
                  @{influencer.instagram_handle}
                </span>
              )}
              {influencer.tiktok_handle && (
                <span className="flex items-center gap-1">
                  <TikTokIcon size={16} />
                  @{influencer.tiktok_handle}
                </span>
              )}
              {influencer.youtube_handle && (
                <span className="flex items-center gap-1">
                  <Youtube size={16} className="text-red-500" />
                  @{influencer.youtube_handle}
                </span>
              )}
            </div>
            <div className="mt-2 flex items-center gap-3">
              {influencer.niche && (
                <span className="rounded-full bg-accent/15 px-3 py-0.5 text-xs font-medium text-accent">
                  {influencer.niche}
                </span>
              )}
              <span className="text-sm text-text-muted">
                Cadastrado em {formatDate(influencer.created_at)}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-text-secondary">Valor do contrato</p>
            <p className="text-2xl font-bold text-accent">{formatCurrency(influencer.contract_value)}</p>
          </div>
        </div>
      </div>

      {/* Notes */}
      {influencer.notes && (
        <div className="mb-6 rounded-xl border border-border-primary bg-bg-secondary p-5">
          <h3 className="mb-2 text-sm font-bold text-text-primary">Observações</h3>
          <p className="text-sm text-text-secondary whitespace-pre-wrap">{influencer.notes}</p>
        </div>
      )}

      {/* Deliverables */}
      <div className="mb-6 rounded-xl border border-border-primary bg-bg-secondary p-5">
        <h3 className="mb-4 text-lg font-bold text-text-primary">Entregáveis do Contrato</h3>
        {Object.keys(deliverablesByPlatform).length === 0 ? (
          <p className="text-sm text-text-muted">Nenhum entregável cadastrado.</p>
        ) : (
          <div className="space-y-4">
            {Object.entries(deliverablesByPlatform).map(([platform, deliverables]) => (
              <div key={platform}>
                <h4 className="mb-2 text-sm font-medium text-text-secondary capitalize">
                  {PLATFORMS.find((p) => p.value === platform)?.label || platform}
                </h4>
                <div className="space-y-2">
                  {deliverables!.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between rounded-lg border border-border-primary bg-bg-primary px-4 py-3"
                    >
                      <div>
                        <span className="text-sm font-medium text-text-primary">{d.content_type}</span>
                        {d.description && (
                          <span className="ml-2 text-xs text-text-muted">— {d.description}</span>
                        )}
                      </div>
                      <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-bold text-accent">
                        {d.quantity}x
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Metrics Panel */}
      <MetricsPanel influencer={influencer} onRefresh={loadInfluencer} />

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-border-primary bg-bg-secondary p-6">
            <h3 className="text-lg font-bold text-text-primary">Excluir influenciador</h3>
            <p className="mt-2 text-sm text-text-secondary">
              Tem certeza que deseja excluir <strong>{influencer.name}</strong>? Esta ação não pode ser desfeita.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="rounded-lg border border-border-primary px-4 py-2 text-sm font-medium text-text-secondary hover:bg-bg-tertiary transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-2 rounded-lg bg-error px-4 py-2 text-sm font-bold text-white hover:bg-error/90 disabled:opacity-50 transition-colors"
              >
                {deleting && <Loader2 size={14} className="animate-spin" />}
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
