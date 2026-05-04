'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { toast } from 'sonner';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { Proposal } from '@/lib/types';
import { formatCurrency, formatDate, getInitials } from '@/lib/utils';

const PDFDownloadButton = dynamic(
  () => import('@/components/proposals/PDFDownloadButton'),
  { ssr: false, loading: () => <div className="h-10 w-32 rounded-lg bg-bg-tertiary animate-pulse" /> }
);

export default function ProposalPreviewPage() {
  const params = useParams();
  const router = useRouter();
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [influencers, setInfluencers] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    const supabase = createClient();

    const { data: propData, error } = await supabase
      .from('proposals')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error || !propData) {
      toast.error('Proposta não encontrada');
      router.push('/proposals');
      return;
    }
    setProposal(propData);

    const { data: piData } = await supabase
      .from('proposal_influencers')
      .select('*, influencer:influencers(*), proposal_deliverables(*, contract_deliverable:contract_deliverables(*))')
      .eq('proposal_id', params.id);

    setInfluencers(piData || []);
    setLoading(false);
  }, [params.id, router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading || !proposal) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-accent" />
      </div>
    );
  }

  const pdfData = { proposal, influencers: influencers as never };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link href={`/proposals/${proposal.id}`} className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors">
          <ArrowLeft size={16} /> Voltar e editar
        </Link>
        <PDFDownloadButton
          data={pdfData}
          fileName={`proposta-${proposal.title.toLowerCase().replace(/\s+/g, '-')}.pdf`}
        />
      </div>

      {/* Preview */}
      <div className="rounded-xl border border-border-primary bg-white p-8 text-gray-900 max-w-4xl mx-auto">
        {/* Cover section */}
        <div className="text-center mb-12 pb-8 border-b border-gray-200">
          <p className="text-sm font-bold text-amber-500 tracking-wider mb-4">INFLUMANAGER</p>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{proposal.title}</h1>
          <p className="text-gray-500 mb-4">Proposta de Marketing com Influenciadores</p>
          <p className="text-lg text-gray-700">{proposal.client_name}</p>
          {proposal.client_company && <p className="text-gray-500">{proposal.client_company}</p>}
          <p className="text-sm text-gray-400 mt-4">
            Criada em {formatDate(proposal.created_at)}
            {proposal.valid_until && ` · Válida até ${formatDate(proposal.valid_until)}`}
          </p>
        </div>

        {/* Introduction */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-3">Sobre a Proposta</h2>
          <p className="text-gray-600 leading-relaxed">
            Apresentamos abaixo nossa proposta de marketing com influenciadores digitais, cuidadosamente selecionados para maximizar o alcance e engajamento da sua marca.
          </p>
        </div>

        {/* Influencers */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Influenciadores Incluídos</h2>
          <div className="space-y-4">
            {(influencers as { id: string; influencer: { name: string; photo_url: string | null; instagram_handle: string | null; tiktok_handle: string | null; youtube_handle: string | null }; charge_value: number; proposal_deliverables: { quantity: number; contract_deliverable: { platform: string; content_type: string; description: string | null } }[] }[]).map((pi) => (
              <div key={pi.id} className="border border-gray-200 rounded-lg p-5">
                <div className="flex items-center gap-3 mb-3">
                  {pi.influencer.photo_url ? (
                    <img src={pi.influencer.photo_url} alt="" className="h-12 w-12 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-bold">
                      {getInitials(pi.influencer.name)}
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-gray-900">{pi.influencer.name}</h3>
                    <p className="text-xs text-gray-500">
                      {[
                        pi.influencer.instagram_handle && `IG: @${pi.influencer.instagram_handle}`,
                        pi.influencer.tiktok_handle && `TT: @${pi.influencer.tiktok_handle}`,
                        pi.influencer.youtube_handle && `YT: @${pi.influencer.youtube_handle}`,
                      ].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-left">
                      <th className="py-2 font-medium text-gray-500">Plataforma</th>
                      <th className="py-2 font-medium text-gray-500">Tipo</th>
                      <th className="py-2 font-medium text-gray-500 text-center">Qtd</th>
                      <th className="py-2 font-medium text-gray-500">Descrição</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pi.proposal_deliverables?.map((pd, idx) => (
                      <tr key={idx} className="border-b border-gray-100">
                        <td className="py-2 text-gray-700">
                          {pd.contract_deliverable?.platform === 'instagram' ? 'Instagram' : pd.contract_deliverable?.platform === 'tiktok' ? 'TikTok' : 'YouTube'}
                        </td>
                        <td className="py-2 text-gray-700">{pd.contract_deliverable?.content_type}</td>
                        <td className="py-2 text-center text-gray-700">{pd.quantity}</td>
                        <td className="py-2 text-gray-500">{pd.contract_deliverable?.description || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>

        {/* Investment */}
        <div className="border-2 border-amber-200 rounded-lg p-6 bg-amber-50">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Investimento</h2>
          {proposal.pricing_model === 'individual' ? (
            <div className="space-y-2 mb-4">
              {(influencers as { id: string; influencer: { name: string }; charge_value: number }[]).map((pi) => (
                <div key={pi.id} className="flex justify-between py-2 border-b border-amber-200">
                  <span className="text-gray-700">{pi.influencer.name}</span>
                  <span className="font-bold text-gray-900">{formatCurrency(pi.charge_value)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex justify-between py-2 border-b border-amber-200 mb-4">
              <span className="text-gray-700">Pacote completo</span>
              <span className="font-bold text-gray-900">{formatCurrency(proposal.package_price || 0)}</span>
            </div>
          )}
          <div className="flex justify-between pt-4 border-t-2 border-amber-400">
            <span className="text-lg font-bold text-gray-900">Total</span>
            <span className="text-xl font-bold text-amber-600">{formatCurrency(proposal.total_charge || 0)}</span>
          </div>
        </div>

        {/* Validity */}
        {proposal.valid_until && (
          <p className="text-center text-gray-500 mt-8 italic">
            Esta proposta é válida até {formatDate(proposal.valid_until)}
          </p>
        )}

        {/* Footer */}
        <div className="mt-12 pt-4 border-t border-gray-200 text-center text-xs text-gray-400">
          InfluManager — Gestão de Influenciadores e Marketing Digital
        </div>
      </div>
    </div>
  );
}
