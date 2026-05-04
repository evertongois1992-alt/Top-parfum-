'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, Loader2, Save } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { Influencer, NICHES, CONTENT_TYPES, type Platform } from '@/lib/types';
import DeliverableRow, { DeliverableFormData } from './DeliverableRow';

interface Props {
  influencer?: Influencer;
}

const emptyDeliverable: DeliverableFormData = {
  platform: 'instagram',
  content_type: CONTENT_TYPES.instagram[0],
  quantity: 1,
  description: '',
};

export default function InfluencerForm({ influencer }: Props) {
  const router = useRouter();
  const isEditing = !!influencer;

  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(influencer?.name || '');
  const [instagramHandle, setInstagramHandle] = useState(influencer?.instagram_handle || '');
  const [tiktokHandle, setTiktokHandle] = useState(influencer?.tiktok_handle || '');
  const [youtubeHandle, setYoutubeHandle] = useState(influencer?.youtube_handle || '');
  const [niche, setNiche] = useState(influencer?.niche || '');
  const [photoUrl, setPhotoUrl] = useState(influencer?.photo_url || '');
  const [contractValue, setContractValue] = useState(influencer?.contract_value?.toString() || '');
  const [notes, setNotes] = useState(influencer?.notes || '');
  const [deliverables, setDeliverables] = useState<DeliverableFormData[]>(
    influencer?.contract_deliverables?.map((d) => ({
      id: d.id,
      platform: d.platform,
      content_type: d.content_type,
      quantity: d.quantity,
      description: d.description || '',
    })) || [{ ...emptyDeliverable }]
  );

  const handleDeliverableChange = (index: number, data: DeliverableFormData) => {
    setDeliverables((prev) => prev.map((d, i) => (i === index ? data : d)));
  };

  const handleDeliverableRemove = (index: number) => {
    if (deliverables.length <= 1) {
      toast.error('É necessário pelo menos 1 entregável');
      return;
    }
    setDeliverables((prev) => prev.filter((_, i) => i !== index));
  };

  const addDeliverable = () => {
    setDeliverables((prev) => [...prev, { ...emptyDeliverable }]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Nome é obrigatório');
      return;
    }
    if (!contractValue || parseFloat(contractValue) <= 0) {
      toast.error('Valor do contrato é obrigatório');
      return;
    }
    if (deliverables.length === 0) {
      toast.error('Adicione pelo menos 1 entregável');
      return;
    }

    setLoading(true);
    const supabase = createClient();

    try {
      const influencerData = {
        name: name.trim(),
        instagram_handle: instagramHandle.trim().replace(/^@/, '') || null,
        tiktok_handle: tiktokHandle.trim().replace(/^@/, '') || null,
        youtube_handle: youtubeHandle.trim().replace(/^@/, '') || null,
        photo_url: photoUrl.trim() || null,
        niche: niche || null,
        contract_value: parseFloat(contractValue),
        notes: notes.trim() || null,
      };

      let influencerId: string;

      if (isEditing) {
        const { error } = await supabase
          .from('influencers')
          .update(influencerData)
          .eq('id', influencer.id);
        if (error) throw error;
        influencerId = influencer.id;

        const { error: delError } = await supabase
          .from('contract_deliverables')
          .delete()
          .eq('influencer_id', influencer.id);
        if (delError) throw delError;
      } else {
        const { data, error } = await supabase
          .from('influencers')
          .insert(influencerData)
          .select('id')
          .single();
        if (error) throw error;
        influencerId = data.id;
      }

      const deliverablesData = deliverables.map((d) => ({
        influencer_id: influencerId,
        platform: d.platform,
        content_type: d.content_type,
        quantity: d.quantity,
        description: d.description.trim() || null,
      }));

      const { error: insertError } = await supabase
        .from('contract_deliverables')
        .insert(deliverablesData);
      if (insertError) throw insertError;

      toast.success(isEditing ? 'Influenciador atualizado!' : 'Influenciador cadastrado!');
      router.push(`/influencers/${influencerId}`);
      router.refresh();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido';
      toast.error(`Erro ao salvar: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Section 1 - Identification */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-text-primary">Identificação</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">
              Nome completo <span className="text-error">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome do influenciador"
              required
              className="w-full rounded-lg border border-border-primary bg-bg-secondary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 placeholder:text-text-muted transition-colors"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">@ Instagram</label>
            <input
              type="text"
              value={instagramHandle}
              onChange={(e) => setInstagramHandle(e.target.value)}
              placeholder="@usuario"
              className="w-full rounded-lg border border-border-primary bg-bg-secondary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 placeholder:text-text-muted transition-colors"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">@ TikTok</label>
            <input
              type="text"
              value={tiktokHandle}
              onChange={(e) => setTiktokHandle(e.target.value)}
              placeholder="@usuario"
              className="w-full rounded-lg border border-border-primary bg-bg-secondary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 placeholder:text-text-muted transition-colors"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">@ YouTube / URL</label>
            <input
              type="text"
              value={youtubeHandle}
              onChange={(e) => setYoutubeHandle(e.target.value)}
              placeholder="@canal ou URL"
              className="w-full rounded-lg border border-border-primary bg-bg-secondary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 placeholder:text-text-muted transition-colors"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">Nicho</label>
            <select
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="w-full rounded-lg border border-border-primary bg-bg-secondary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-colors"
            >
              <option value="">Selecionar nicho</option>
              {NICHES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">URL da foto</label>
            <input
              type="url"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-border-primary bg-bg-secondary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 placeholder:text-text-muted transition-colors"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">Observações</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Notas sobre o influenciador..."
              className="w-full rounded-lg border border-border-primary bg-bg-secondary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 placeholder:text-text-muted resize-none transition-colors"
            />
          </div>
        </div>
      </section>

      <hr className="border-border-primary" />

      {/* Section 2 - Contract */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-text-primary">Contrato Financeiro</h2>
        <div className="max-w-sm">
          <label className="mb-1.5 block text-sm font-medium text-text-secondary">
            Valor do contrato (R$) <span className="text-error">*</span>
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={contractValue}
            onChange={(e) => setContractValue(e.target.value)}
            placeholder="0,00"
            required
            className="w-full rounded-lg border border-border-primary bg-bg-secondary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 placeholder:text-text-muted transition-colors"
          />
        </div>
      </section>

      <hr className="border-border-primary" />

      {/* Section 3 - Deliverables */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-text-primary">Entregáveis do Contrato</h2>
          <button
            type="button"
            onClick={addDeliverable}
            className="flex items-center gap-1.5 rounded-lg bg-accent/15 px-3 py-1.5 text-sm font-medium text-accent hover:bg-accent/25 transition-colors"
          >
            <Plus size={16} />
            Adicionar entregável
          </button>
        </div>

        <div className="space-y-3">
          {deliverables.map((d, i) => (
            <DeliverableRow
              key={i}
              deliverable={d}
              index={i}
              onChange={handleDeliverableChange}
              onRemove={handleDeliverableRemove}
            />
          ))}
        </div>
      </section>

      <div className="flex justify-end gap-3 border-t border-border-primary pt-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-border-primary px-5 py-2.5 text-sm font-medium text-text-secondary hover:bg-bg-tertiary transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-bg-primary hover:bg-accent-hover disabled:opacity-50 transition-colors"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {isEditing ? 'Salvar alterações' : 'Salvar Influenciador'}
        </button>
      </div>
    </form>
  );
}
