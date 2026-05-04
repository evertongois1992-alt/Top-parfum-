'use client';

import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import { Proposal, ProposalInfluencer, ContractDeliverable } from '@/lib/types';

Font.register({
  family: 'Helvetica',
  fonts: [
    { src: 'https://cdn.jsdelivr.net/npm/@canvas-fonts/helvetica@1.0.4/Helvetica.ttf', fontWeight: 'normal' },
    { src: 'https://cdn.jsdelivr.net/npm/@canvas-fonts/helvetica@1.0.4/Helvetica-Bold.ttf', fontWeight: 'bold' },
  ],
});

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: 'Helvetica', fontSize: 10, color: '#1a1a1a' },
  coverPage: { padding: 40, fontFamily: 'Helvetica', justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f0f0f' },
  coverTitle: { fontSize: 28, fontWeight: 'bold', color: '#f59e0b', marginBottom: 12, textAlign: 'center' },
  coverSubtitle: { fontSize: 14, color: '#a0a0a0', marginBottom: 40, textAlign: 'center' },
  coverClient: { fontSize: 16, color: '#f0f0f0', marginBottom: 4, textAlign: 'center' },
  coverCompany: { fontSize: 12, color: '#a0a0a0', marginBottom: 30, textAlign: 'center' },
  coverDate: { fontSize: 10, color: '#6b7280', textAlign: 'center' },
  coverLogo: { fontSize: 20, fontWeight: 'bold', color: '#f59e0b', marginBottom: 40, textAlign: 'center' },
  coverTagline: { fontSize: 10, color: '#6b7280', textAlign: 'center', marginTop: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#e5e7eb', paddingBottom: 8, marginBottom: 20 },
  headerTitle: { fontSize: 8, color: '#6b7280' },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#1a1a1a', marginBottom: 12, marginTop: 16 },
  introText: { fontSize: 10, color: '#4b5563', lineHeight: 1.5, marginBottom: 16 },
  influencerBlock: { marginBottom: 16, borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 4, padding: 12 },
  influencerName: { fontSize: 12, fontWeight: 'bold', color: '#1a1a1a', marginBottom: 4 },
  influencerHandles: { fontSize: 9, color: '#6b7280', marginBottom: 8 },
  metricsRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  metricItem: { fontSize: 8, color: '#4b5563' },
  table: { width: '100%', marginTop: 4 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f3f4f6', padding: 6, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  tableRow: { flexDirection: 'row', padding: 6, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  col1: { flex: 2, fontSize: 9 },
  col2: { flex: 3, fontSize: 9 },
  col3: { flex: 1, fontSize: 9, textAlign: 'center' },
  col4: { flex: 3, fontSize: 9 },
  colBold: { fontWeight: 'bold' },
  investmentSection: { marginTop: 20, borderWidth: 1, borderColor: '#f59e0b', borderRadius: 4, padding: 16 },
  investmentTitle: { fontSize: 14, fontWeight: 'bold', color: '#1a1a1a', marginBottom: 12 },
  investmentRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  investmentLabel: { fontSize: 10, color: '#4b5563' },
  investmentValue: { fontSize: 10, fontWeight: 'bold', color: '#1a1a1a' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, marginTop: 8, borderTopWidth: 2, borderTopColor: '#f59e0b' },
  totalLabel: { fontSize: 12, fontWeight: 'bold', color: '#1a1a1a' },
  totalValue: { fontSize: 14, fontWeight: 'bold', color: '#f59e0b' },
  validityText: { fontSize: 10, color: '#6b7280', marginTop: 20, textAlign: 'center', fontStyle: 'italic' },
  footer: { position: 'absolute', bottom: 20, left: 40, right: 40, textAlign: 'center', fontSize: 8, color: '#9ca3af', borderTopWidth: 1, borderTopColor: '#e5e7eb', paddingTop: 8 },
});

function formatCurrencyPDF(value: number): string {
  return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDatePDF(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatNumberPDF(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toLocaleString('pt-BR');
}

interface PDFData {
  proposal: Proposal;
  influencers: (ProposalInfluencer & {
    influencer: {
      name: string;
      instagram_handle: string | null;
      tiktok_handle: string | null;
      youtube_handle: string | null;
      ig_followers: number | null;
      ig_engagement_rate: number | null;
      ig_avg_views: number | null;
      tt_followers: number | null;
      tt_engagement_rate: number | null;
      tt_avg_views: number | null;
      yt_subscribers: number | null;
      yt_avg_views: number | null;
    };
    proposal_deliverables: {
      quantity: number;
      contract_deliverable: ContractDeliverable;
    }[];
  })[];
}

export default function ProposalPDF({ data }: { data: PDFData }) {
  const { proposal, influencers } = data;

  return (
    <Document>
      {/* Cover Page */}
      <Page size="A4" style={styles.coverPage}>
        <Text style={styles.coverLogo}>InfluManager</Text>
        <Text style={styles.coverTitle}>{proposal.title}</Text>
        <Text style={styles.coverSubtitle}>Proposta de Marketing com Influenciadores</Text>
        <Text style={styles.coverClient}>{proposal.client_name}</Text>
        {proposal.client_company && (
          <Text style={styles.coverCompany}>{proposal.client_company}</Text>
        )}
        <Text style={styles.coverDate}>
          Criada em {formatDatePDF(proposal.created_at)}
          {proposal.valid_until && ` · Válida até ${formatDatePDF(proposal.valid_until)}`}
        </Text>
        <Text style={styles.coverTagline}>Proposta personalizada para sua marca</Text>
      </Page>

      {/* Content Pages */}
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>InfluManager</Text>
          <Text style={styles.headerTitle}>{proposal.title}</Text>
        </View>

        <Text style={styles.sectionTitle}>Sobre a Proposta</Text>
        <Text style={styles.introText}>
          Apresentamos abaixo nossa proposta de marketing com influenciadores digitais, cuidadosamente selecionados para maximizar o alcance e engajamento da sua marca. Cada influenciador foi escolhido com base em seu nicho, audiência e capacidade de entrega.
        </Text>

        <Text style={styles.sectionTitle}>Influenciadores Incluídos</Text>

        {influencers.map((pi) => {
          const inf = pi.influencer;
          const handles: string[] = [];
          if (inf.instagram_handle) handles.push(`IG: @${inf.instagram_handle}`);
          if (inf.tiktok_handle) handles.push(`TT: @${inf.tiktok_handle}`);
          if (inf.youtube_handle) handles.push(`YT: @${inf.youtube_handle}`);

          return (
            <View key={pi.id} style={styles.influencerBlock}>
              <Text style={styles.influencerName}>{inf.name}</Text>
              <Text style={styles.influencerHandles}>{handles.join(' · ')}</Text>

              <View style={styles.metricsRow}>
                {inf.ig_followers && (
                  <Text style={styles.metricItem}>IG: {formatNumberPDF(inf.ig_followers)} seg. | {inf.ig_engagement_rate}% eng. | {formatNumberPDF(inf.ig_avg_views || 0)} views</Text>
                )}
                {inf.tt_followers && (
                  <Text style={styles.metricItem}>TT: {formatNumberPDF(inf.tt_followers)} seg. | {inf.tt_engagement_rate}% eng.</Text>
                )}
                {inf.yt_subscribers && (
                  <Text style={styles.metricItem}>YT: {formatNumberPDF(inf.yt_subscribers)} inscritos | {formatNumberPDF(inf.yt_avg_views || 0)} views/vídeo</Text>
                )}
              </View>

              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.col1, styles.colBold]}>Plataforma</Text>
                  <Text style={[styles.col2, styles.colBold]}>Tipo</Text>
                  <Text style={[styles.col3, styles.colBold]}>Qtd</Text>
                  <Text style={[styles.col4, styles.colBold]}>Descrição</Text>
                </View>
                {(pi.proposal_deliverables || []).map((pd, pdIdx) => (
                  <View key={pdIdx} style={styles.tableRow}>
                    <Text style={styles.col1}>
                      {pd.contract_deliverable?.platform === 'instagram' ? 'Instagram' : pd.contract_deliverable?.platform === 'tiktok' ? 'TikTok' : 'YouTube'}
                    </Text>
                    <Text style={styles.col2}>{pd.contract_deliverable?.content_type}</Text>
                    <Text style={styles.col3}>{pd.quantity}</Text>
                    <Text style={styles.col4}>{pd.contract_deliverable?.description || '—'}</Text>
                  </View>
                ))}
              </View>
            </View>
          );
        })}

        <View style={styles.investmentSection}>
          <Text style={styles.investmentTitle}>Investimento</Text>

          {proposal.pricing_model === 'individual' ? (
            <>
              {influencers.map((pi) => (
                <View key={pi.id} style={styles.investmentRow}>
                  <Text style={styles.investmentLabel}>{pi.influencer.name}</Text>
                  <Text style={styles.investmentValue}>{formatCurrencyPDF(pi.charge_value)}</Text>
                </View>
              ))}
            </>
          ) : (
            <View style={styles.investmentRow}>
              <Text style={styles.investmentLabel}>Pacote completo</Text>
              <Text style={styles.investmentValue}>{formatCurrencyPDF(proposal.package_price || 0)}</Text>
            </View>
          )}

          {(proposal.agency_fee_percent || 0) > 0 && (
            <View style={styles.investmentRow}>
              <Text style={styles.investmentLabel}>Taxa de agência ({proposal.agency_fee_percent}%)</Text>
              <Text style={styles.investmentValue}>
                {formatCurrencyPDF(
                  ((proposal.pricing_model === 'package' ? (proposal.package_price || 0) : influencers.reduce((s, pi) => s + pi.charge_value, 0)) * (proposal.agency_fee_percent || 0)) / 100
                )}
              </Text>
            </View>
          )}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatCurrencyPDF(proposal.total_charge || 0)}</Text>
          </View>
        </View>

        {proposal.valid_until && (
          <Text style={styles.validityText}>
            Esta proposta é válida até {formatDatePDF(proposal.valid_until)}
          </Text>
        )}

        <View style={styles.footer}>
          <Text>InfluManager — Gestão de Influenciadores e Marketing Digital</Text>
        </View>
      </Page>
    </Document>
  );
}
