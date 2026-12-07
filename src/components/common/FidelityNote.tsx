import React from 'react';
import { FidelityTag } from '../../types/micss';

interface FidelityNoteProps {
  tag: FidelityTag;
  text: string;
}

const LABELS: Record<FidelityTag, { prefix: string; colorClass: string }> = {
  original: { prefix: 'Source-Documented (Appendix B)', colorClass: 'text-slate-600' },
  inferred: { prefix: 'Engineering Interpretation (Inferred)', colorClass: 'text-amber-700' },
  enhanced: { prefix: 'Modern Workspace Extension', colorClass: 'text-sky-700' },
};

export const FidelityNote: React.FC<FidelityNoteProps> = ({ tag, text }) => {
  const meta = LABELS[tag];
  return (
    <p className="text-xs text-slate-500 leading-relaxed">
      <span className={`font-semibold ${meta.colorClass}`}>{meta.prefix}:</span> {text}
    </p>
  );
};
