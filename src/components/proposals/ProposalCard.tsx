'use client';

import Link from 'next/link';
import { Calendar, Users, FileText, Eye, Pencil, Download } from 'lucide-react';
import { Proposal } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  draft: { label: 'Rascunho', className: 'bg-gray-500/15 text-gray-400' },
  sent: { label: 'Enviada', className: 'bg-info/15 text-info' },
  accepted: { label: 'Aceita', className: 'bg-success/15 text-success' },
  rejected: { label: 'Recusada', className: 'bg-error/15 text-error' },
};

export default function ProposalCard({ proposal }: { proposal: Proposal & { influencer_count?: number } }) {
  const status = STATUS_CONFIG[proposal.status] || STATUS_CONFIG.draft;

  return (
    <div className="group rounded-xl border border-border-primary bg-bg-secondary p-5 transition-all hover:border-border-hover hover:shadow-lg hover:shadow-accent/5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-text-primary text-lg truncate">{proposal.title}</h3>
          <p className="mt-1 text-sm text-text-secondary truncate">
            {proposal.client_name}
            {proposal.client_company && ` — ${proposal.client_company}`}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${status.className}`}>
          {status.label}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-text-secondary">
        <span className="flex items-center gap-1">
          <Calendar size={13} />
          {formatDate(proposal.created_at)}
        </span>
        {proposal.valid_until && (
          <span className="flex items-center gap-1">
            <FileText size={13} />
            Válida até {formatDate(proposal.valid_until)}
          </span>
        )}
        {typeof proposal.influencer_count === 'number' && (
          <span className="flex items-center gap-1">
            <Users size={13} />
            {proposal.influencer_count} influenciador{proposal.influencer_count !== 1 ? 'es' : ''}
          </span>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border-primary pt-4">
        <span className="text-lg font-bold text-accent">
          {proposal.total_charge ? formatCurrency(proposal.total_charge) : '—'}
        </span>
        <div className="flex gap-2">
          <Link
            href={`/proposals/${proposal.id}`}
            className="flex items-center gap-1.5 rounded-lg bg-bg-tertiary px-3 py-1.5 text-xs font-medium text-text-secondary hover:text-text-primary transition-colors"
          >
            <Eye size={14} />
            Ver
          </Link>
          <Link
            href={`/proposals/${proposal.id}?edit=true`}
            className="flex items-center gap-1.5 rounded-lg bg-accent/15 px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent/25 transition-colors"
          >
            <Pencil size={14} />
            Editar
          </Link>
          <Link
            href={`/proposals/${proposal.id}/preview`}
            className="flex items-center gap-1.5 rounded-lg bg-bg-tertiary px-3 py-1.5 text-xs font-medium text-text-secondary hover:text-text-primary transition-colors"
          >
            <Download size={14} />
            PDF
          </Link>
        </div>
      </div>
    </div>
  );
}
