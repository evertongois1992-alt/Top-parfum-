'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, Loader2, Save, FileText, ChevronDown, ChevronUp, X, Search } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { Influencer, Proposal, ProposalInfluencer, ContractDeliverable } from '@/lib/types';
import { formatCurrency, getInitials } from '@/lib/utils';

interface SelectedInfluencer {
  influencer: Influencer;
  chargeValue: string;
  notes: string;
  selectedDeliverables: { deliverable: ContractDeliverable; quantity: number }[];
  expanded: boolean;
}

interface Props {
  proposal?: Proposal;
  proposalInfluencers?: (ProposalInfluencer & { influencer: Influencer; proposal_deliverables: { contract_deliverable_id: string; quantity: number }[] })[];
}

export default function ProposalForm({ proposal, proposalInfluencers }: Props) {
  const router = useRouter();
  const isEditing = !!proposal;

  const [loading, setLoading] = useState(false);
  const [allInfluencers, setAllInfluencers] = useState<Influencer[]>([]);
  const [loadingInfluencers, setLoadingInfluencers] = useState(true);
  const [searchInfluencer, setSearchInfluencer] = useState('');

  const [clientName, setClientName] = useState(proposal?.client_name || '');
  const [clientCompany, setClientCompany] = useState(proposal?.client_company || '');
  const [clientEmail, setClientEmail] = useState(proposal?.client_email || '');
  const [clientPhone, setClientPhone] = useState(proposal?.client_phone || '');
  const [title, setTitle] = useState(proposal?.title || '');
  const [validUntil, setValidUntil] = useState(proposal?.valid_until || '');
  const [notes, setNotes] = useState(proposal?.notes || '');
  const [pricingModel, setPricingModel] = useState<'individual' | 'package'>(proposal?.pricing_model || 'individual');
  const [packagePrice, setPackagePrice] = useState(proposal?.package_price?.toString() || '');
  const [agencyFee, setAgencyFee] = useState(proposal?.agency_fee_percent?.toString() || '0');

  const [selected, setSelected] = useState<SelectedInfluencer[]>([]);

  useEffect(() => {
    loadAllInfluencers();
  }, []);

  const loadAllInfluencers = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from('influencers')
      .select('*, contract_deliverables(*)')
      .order('name');

    if (data) {
      setAllInfluencers(data);

      if (proposalInfluencers && proposalInfluencers.length > 0) {
        const initialSelected: SelectedInfluencer[] = proposalInfluencers.map((pi) => {
          const inf = data.find((i) => i.id === pi.influencer_id) || pi.influencer;
          return {
            influencer: inf,
            chargeValue: pi.charge_value.toString(),
            notes: pi.notes || '',
            selectedDeliverables: (pi.proposal_deliverables || []).map((pd) => {
              const cd = inf.contract_deliverables?.find((d: ContractDeliverable) => d.id === pd.contract_deliverable_id);
              return { deliverable: cd!, quantity: pd.quantity };
            }).filter((d) => d.deliverable),
            expanded: false,
          };
        });
        setSelected(initialSelected);
      }
    }
    setLoadingInfluencers(false);
  };

  const toggleInfluencer = (influencer: Influencer) => {
    const idx = selected.findIndex((s) => s.influencer.id === influencer.id);
    if (idx >= 0) {
      setSelected((prev) => prev.filter((_, i) => i !== idx));
    } else {
      setSelected((prev) => [
        ...prev,
        {
          influencer,
          chargeValue: '',
          notes: '',
          selectedDeliverables: (influencer.contract_deliverables || []).map((d) => ({
            deliverable: d,
            quantity: d.quantity,
          })),
          expanded: true,
        },
      ]);
    }
  };

  const updateSelected = (index: number, update: Partial<SelectedInfluencer>) => {
    setSelected((prev) => prev.map((s, i) => (i === index ? { ...s, ...update } : s)));
  };

  const toggleDeliverable = (selIndex: number, deliverable: ContractDeliverable) => {
    setSelected((prev) =>
      prev.map((s, i) => {
        if (i !== selIndex) return s;
        const exists = s.selectedDeliverables.find((d) => d.deliverable.id === deliverable.id);
        if (exists) {
          return { ...s, selectedDeliverables: s.selectedDeliverables.filter((d) => d.deliverable.id !== deliverable.id) };
        }
        return { ...s, selectedDeliverables: [...s.selectedDeliverables, { deliverable, quantity: deliverable.quantity }] };
      })
    );
  };

  const totalCost = useMemo(() => {
    return selected.reduce((sum, s) => sum + s.influencer.contract_value, 0);
  }, [selected]);

  const totalCharge = useMemo(() => {
    if (pricingModel === 'package') return parseFloat(packagePrice) || 0;
    return selected.reduce((sum, s) => sum + (parseFloat(s.chargeValue) || 0), 0);
  }, [selected, pricingModel, packagePrice]);

  const agencyFeeValue = useMemo(() => {
    const fee = parseFloat(agencyFee) || 0;
    return totalCharge * (fee / 100);
  }, [totalCharge, agencyFee]);

  const totalWithFee = totalCharge + agencyFeeValue;
  const margin = totalCharge - totalCost;
  const marginPercent = totalCost > 0 ? ((margin / totalCost) * 100) : 0;

  const filteredInfluencers = useMemo(() => {
    if (!searchInfluencer.trim()) return allInfluencers;
    const q = searchInfluencer.toLowerCase();
    return allInfluencers.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.instagram_handle?.toLowerCase().includes(q) ||
        i.tiktok_handle?.toLowerCase().includes(q) ||
        i.youtube_handle?.toLowerCase().includes(q)
    );
  }, [allInfluencers, searchInfluencer]);

  const handleSubmit = async (asDraft = true) => {
    if (!clientName.trim()) { toast.error('Nome do cliente é obrigatório'); return; }
    if (!title.trim()) { toast.error('Título da proposta é obrigatório'); return; }
    if (selected.length === 0) { toast.error('Selecione pelo menos 1 influenciador'); return; }

    setLoading(true);
    const supabase = createClient();

    try {
      const proposalData = {
        client_name: clientName.trim(),
        client_company: clientCompany.trim() || null,
        client_email: clientEmail.trim() || null,
        client_phone: clientPhone.trim() || null,
        title: title.trim(),
        pricing_model: pricingModel,
        package_price: pricingModel === 'package' ? parseFloat(packagePrice) || null : null,
        agency_fee_percent: parseFloat(agencyFee) || 0,
        valid_until: validUntil || null,
        status: 'draft' as const,
        notes: notes.trim() || null,
        total_cost: totalCost,
        total_charge: totalWithFee,
      };

      let proposalId: string;

      if (isEditing) {
        const { error } = await supabase.from('proposals').update(proposalData).eq('id', proposal.id);
        if (error) throw error;
        proposalId = proposal.id;

        const { data: existingPIs } = await supabase
          .from('proposal_influencers')
          .select('id')
          .eq('proposal_id', proposal.id);

        if (existingPIs) {
          for (const pi of existingPIs) {
            await supabase.from('proposal_deliverables').delete().eq('proposal_influencer_id', pi.id);
          }
          await supabase.from('proposal_influencers').delete().eq('proposal_id', proposal.id);
        }
      } else {
        const { data, error } = await supabase
          .from('proposals')
          .insert(proposalData)
          .select('id')
          .single();
        if (error) throw error;
        proposalId = data.id;
      }

      for (const sel of selected) {
        const { data: piData, error: piError } = await supabase
          .from('proposal_influencers')
          .insert({
            proposal_id: proposalId,
            influencer_id: sel.influencer.id,
            charge_value: parseFloat(sel.chargeValue) || 0,
            notes: sel.notes.trim() || null,
          })
          .select('id')
          .single();

        if (piError) throw piError;

        if (sel.selectedDeliverables.length > 0) {
          const deliverableInserts = sel.selectedDeliverables.map((d) => ({
            proposal_influencer_id: piData.id,
            contract_deliverable_id: d.deliverable.id,
            quantity: d.quantity,
          }));
          const { error: pdError } = await supabase
            .from('proposal_deliverables')
            .insert(deliverableInserts);
          if (pdError) throw pdError;
        }
      }

      toast.success(isEditing ? 'Proposta atualizada!' : 'Proposta criada!');

      if (!asDraft) {
        router.push(`/proposals/${proposalId}/preview`);
      } else {
        router.push(`/proposals/${proposalId}`);
      }
      router.refresh();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido';
      toast.error(`Erro: ${message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Section 1: Client Data */}
      <section className="rounded-xl border border-border-primary bg-bg-secondary p-6">
        <h2 className="mb-4 text-lg font-bold text-text-primary">Dados do Cliente</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">
              Nome do cliente <span className="text-error">*</span>
            </label>
            <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Nome do cliente" required className="w-full rounded-lg border border-border-primary bg-bg-primary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent placeholder:text-text-muted transition-colors" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">Empresa</label>
            <input type="text" value={clientCompany} onChange={(e) => setClientCompany(e.target.value)} placeholder="Empresa do cliente" className="w-full rounded-lg border border-border-primary bg-bg-primary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent placeholder:text-text-muted transition-colors" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">E-mail</label>
            <input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} placeholder="email@exemplo.com" className="w-full rounded-lg border border-border-primary bg-bg-primary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent placeholder:text-text-muted transition-colors" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">Telefone/WhatsApp</label>
            <input type="text" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="(11) 99999-9999" className="w-full rounded-lg border border-border-primary bg-bg-primary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent placeholder:text-text-muted transition-colors" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">
              Título da proposta <span className="text-error">*</span>
            </label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Campanha Verão 2025" required className="w-full rounded-lg border border-border-primary bg-bg-primary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent placeholder:text-text-muted transition-colors" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">Válida até</label>
            <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="w-full rounded-lg border border-border-primary bg-bg-primary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent transition-colors" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">Notas internas</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Notas que não aparecem no PDF..." className="w-full rounded-lg border border-border-primary bg-bg-primary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent placeholder:text-text-muted resize-none transition-colors" />
          </div>
        </div>
      </section>

      {/* Section 2: Select Influencers */}
      <section className="rounded-xl border border-border-primary bg-bg-secondary p-6">
        <h2 className="mb-4 text-lg font-bold text-text-primary">Selecionar Influenciadores</h2>
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input type="text" value={searchInfluencer} onChange={(e) => setSearchInfluencer(e.target.value)} placeholder="Buscar influenciador..." className="w-full rounded-lg border border-border-primary bg-bg-primary py-2.5 pl-9 pr-4 text-sm text-text-primary outline-none focus:border-accent placeholder:text-text-muted transition-colors" />
        </div>
        {loadingInfluencers ? (
          <div className="flex justify-center py-8"><Loader2 size={24} className="animate-spin text-accent" /></div>
        ) : (
          <div className="grid gap-2 max-h-64 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
            {filteredInfluencers.map((inf) => {
              const isSelected = selected.some((s) => s.influencer.id === inf.id);
              return (
                <button
                  key={inf.id}
                  type="button"
                  onClick={() => toggleInfluencer(inf)}
                  className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                    isSelected ? 'border-accent bg-accent/10' : 'border-border-primary bg-bg-primary hover:border-border-hover'
                  }`}
                >
                  {inf.photo_url ? (
                    <img src={inf.photo_url} alt={inf.name} className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 text-accent text-xs font-bold">
                      {getInitials(inf.name)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{inf.name}</p>
                    <p className="text-xs text-text-muted truncate">
                      {(inf.contract_deliverables || []).length} entregáveis · {formatCurrency(inf.contract_value)}
                    </p>
                  </div>
                  <div className={`h-5 w-5 rounded-md border-2 flex items-center justify-center ${isSelected ? 'border-accent bg-accent' : 'border-border-primary'}`}>
                    {isSelected && <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="#0f0f0f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Configure deliverables per influencer */}
      {selected.length > 0 && (
        <section className="rounded-xl border border-border-primary bg-bg-secondary p-6">
          <h2 className="mb-4 text-lg font-bold text-text-primary">Configurar Entregáveis</h2>
          <div className="space-y-3">
            {selected.map((sel, idx) => (
              <div key={sel.influencer.id} className="rounded-lg border border-border-primary bg-bg-primary">
                <button
                  type="button"
                  onClick={() => updateSelected(idx, { expanded: !sel.expanded })}
                  className="flex w-full items-center justify-between p-4"
                >
                  <div className="flex items-center gap-3">
                    {sel.influencer.photo_url ? (
                      <img src={sel.influencer.photo_url} alt="" className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 text-accent text-xs font-bold">
                        {getInitials(sel.influencer.name)}
                      </div>
                    )}
                    <div className="text-left">
                      <p className="text-sm font-medium text-text-primary">{sel.influencer.name}</p>
                      <p className="text-xs text-text-muted">{sel.selectedDeliverables.length} entregáveis selecionados</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); toggleInfluencer(sel.influencer); }}
                      className="text-text-muted hover:text-error transition-colors"
                    >
                      <X size={16} />
                    </button>
                    {sel.expanded ? <ChevronUp size={16} className="text-text-secondary" /> : <ChevronDown size={16} className="text-text-secondary" />}
                  </div>
                </button>

                {sel.expanded && (
                  <div className="border-t border-border-primary p-4 space-y-4">
                    <div>
                      <label className="mb-2 block text-xs font-medium text-text-secondary">Entregáveis</label>
                      <div className="space-y-2">
                        {(sel.influencer.contract_deliverables || []).map((d) => {
                          const isChecked = sel.selectedDeliverables.some((sd) => sd.deliverable.id === d.id);
                          const sdItem = sel.selectedDeliverables.find((sd) => sd.deliverable.id === d.id);
                          return (
                            <div key={d.id} className="flex items-center gap-3 rounded-lg border border-border-primary bg-bg-secondary px-3 py-2">
                              <button
                                type="button"
                                onClick={() => toggleDeliverable(idx, d)}
                                className={`h-4 w-4 shrink-0 rounded border ${isChecked ? 'border-accent bg-accent' : 'border-border-hover'} flex items-center justify-center`}
                              >
                                {isChecked && <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="#0f0f0f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                              </button>
                              <span className="flex-1 text-sm text-text-primary">
                                {d.platform === 'instagram' ? 'IG' : d.platform === 'tiktok' ? 'TT' : 'YT'} — {d.content_type}
                                {d.description && <span className="ml-1 text-text-muted text-xs">({d.description})</span>}
                              </span>
                              {isChecked && (
                                <input
                                  type="number"
                                  min={1}
                                  value={sdItem?.quantity || 1}
                                  onChange={(e) => {
                                    const qty = Math.max(1, parseInt(e.target.value) || 1);
                                    setSelected((prev) =>
                                      prev.map((s, i) => {
                                        if (i !== idx) return s;
                                        return {
                                          ...s,
                                          selectedDeliverables: s.selectedDeliverables.map((sd) =>
                                            sd.deliverable.id === d.id ? { ...sd, quantity: qty } : sd
                                          ),
                                        };
                                      })
                                    );
                                  }}
                                  className="w-16 rounded border border-border-primary bg-bg-primary px-2 py-1 text-center text-xs text-text-primary outline-none focus:border-accent"
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-text-secondary">Valor a cobrar do cliente (R$)</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={sel.chargeValue}
                          onChange={(e) => updateSelected(idx, { chargeValue: e.target.value })}
                          placeholder="0,00"
                          className="w-full rounded-lg border border-border-primary bg-bg-secondary px-3 py-2 text-sm text-text-primary outline-none focus:border-accent placeholder:text-text-muted transition-colors"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-text-secondary">Notas</label>
                        <input
                          type="text"
                          value={sel.notes}
                          onChange={(e) => updateSelected(idx, { notes: e.target.value })}
                          placeholder="Notas específicas..."
                          className="w-full rounded-lg border border-border-primary bg-bg-secondary px-3 py-2 text-sm text-text-primary outline-none focus:border-accent placeholder:text-text-muted transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section 4: Pricing Model */}
      <section className="rounded-xl border border-border-primary bg-bg-secondary p-6">
        <h2 className="mb-4 text-lg font-bold text-text-primary">Modelo de Precificação</h2>
        <div className="flex gap-4 mb-4">
          <button
            type="button"
            onClick={() => setPricingModel('individual')}
            className={`flex-1 rounded-lg border p-4 text-left transition-colors ${
              pricingModel === 'individual' ? 'border-accent bg-accent/10' : 'border-border-primary hover:border-border-hover'
            }`}
          >
            <p className="text-sm font-medium text-text-primary">Individual por influenciador</p>
            <p className="text-xs text-text-muted mt-1">Defina o valor de cada influenciador separadamente</p>
          </button>
          <button
            type="button"
            onClick={() => setPricingModel('package')}
            className={`flex-1 rounded-lg border p-4 text-left transition-colors ${
              pricingModel === 'package' ? 'border-accent bg-accent/10' : 'border-border-primary hover:border-border-hover'
            }`}
          >
            <p className="text-sm font-medium text-text-primary">Pacote fechado</p>
            <p className="text-xs text-text-muted mt-1">Valor único para o pacote completo</p>
          </button>
        </div>
        {pricingModel === 'package' && (
          <div className="mb-4 max-w-sm">
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">Valor do pacote (R$)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={packagePrice}
              onChange={(e) => setPackagePrice(e.target.value)}
              placeholder="0,00"
              className="w-full rounded-lg border border-border-primary bg-bg-primary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent placeholder:text-text-muted transition-colors"
            />
          </div>
        )}
        <div className="max-w-sm">
          <label className="mb-1.5 block text-sm font-medium text-text-secondary">Taxa de agência (%)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={agencyFee}
            onChange={(e) => setAgencyFee(e.target.value)}
            placeholder="0"
            className="w-full rounded-lg border border-border-primary bg-bg-primary px-4 py-2.5 text-sm text-text-primary outline-none focus:border-accent placeholder:text-text-muted transition-colors"
          />
        </div>
      </section>

      {/* Section 5: Financial Summary */}
      {selected.length > 0 && (
        <section className="rounded-xl border border-accent/30 bg-accent/5 p-6">
          <h2 className="mb-4 text-lg font-bold text-text-primary">Resumo Financeiro</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-border-primary bg-bg-secondary p-4">
              <p className="text-xs text-text-muted mb-1">Custo (você paga)</p>
              <p className="text-xl font-bold text-error">{formatCurrency(totalCost)}</p>
            </div>
            <div className="rounded-lg border border-border-primary bg-bg-secondary p-4">
              <p className="text-xs text-text-muted mb-1">Cobrança (cliente paga)</p>
              <p className="text-xl font-bold text-text-primary">{formatCurrency(totalCharge)}</p>
            </div>
            <div className="rounded-lg border border-border-primary bg-bg-secondary p-4">
              <p className="text-xs text-text-muted mb-1">Margem</p>
              <p className={`text-xl font-bold ${margin >= 0 ? 'text-success' : 'text-error'}`}>
                {formatCurrency(margin)} <span className="text-sm font-normal">({marginPercent.toFixed(1)}%)</span>
              </p>
            </div>
            <div className="rounded-lg border border-border-primary bg-bg-secondary p-4">
              <p className="text-xs text-text-muted mb-1">Total c/ taxa</p>
              <p className="text-xl font-bold text-accent">{formatCurrency(totalWithFee)}</p>
            </div>
          </div>
        </section>
      )}

      {/* Submit */}
      <div className="flex justify-end gap-3 border-t border-border-primary pt-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-border-primary px-5 py-2.5 text-sm font-medium text-text-secondary hover:bg-bg-tertiary transition-colors"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={() => handleSubmit(true)}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-accent px-5 py-2.5 text-sm font-medium text-accent hover:bg-accent/10 disabled:opacity-50 transition-colors"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          Salvar como Rascunho
        </button>
        <button
          type="button"
          onClick={() => handleSubmit(false)}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-bg-primary hover:bg-accent-hover disabled:opacity-50 transition-colors"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />}
          Salvar e Gerar PDF
        </button>
      </div>
    </div>
  );
}
