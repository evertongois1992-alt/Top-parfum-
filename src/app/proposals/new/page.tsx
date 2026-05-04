'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import ProposalForm from '@/components/proposals/ProposalForm';

export default function NewProposalPage() {
  return (
    <div>
      <div className="mb-6">
        <Link
          href="/proposals"
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
        >
          <ArrowLeft size={16} />
          Voltar para propostas
        </Link>
        <h1 className="text-2xl font-bold text-text-primary">Nova Proposta</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Configure os detalhes da proposta, selecione influenciadores e defina a precificação.
        </p>
      </div>

      <ProposalForm />
    </div>
  );
}
