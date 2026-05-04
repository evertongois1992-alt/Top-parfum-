'use client';

import { PDFDownloadLink } from '@react-pdf/renderer';
import { Loader2, Download } from 'lucide-react';
import ProposalPDF from './ProposalPDF';

interface Props {
  data: Parameters<typeof ProposalPDF>[0]['data'];
  fileName: string;
}

export default function PDFDownloadButton({ data, fileName }: Props) {
  return (
    <PDFDownloadLink document={<ProposalPDF data={data} />} fileName={fileName}>
      {({ loading }) => (
        <button
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-bg-primary hover:bg-accent-hover disabled:opacity-50 transition-colors"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
          Baixar PDF
        </button>
      )}
    </PDFDownloadLink>
  );
}
