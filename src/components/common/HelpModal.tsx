import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { HELP_TOPICS } from '../../data/helpContent';

interface HelpModalProps {
  initialTopicId: string;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ initialTopicId, onClose }) => {
  const topics = Object.values(HELP_TOPICS);
  const [selectedId, setSelectedId] = useState(
    HELP_TOPICS[initialTopicId] ? initialTopicId : 'overview'
  );
  const topic = HELP_TOPICS[selectedId] ?? topics[0];

  return (
    <ModalShell
      title="MICSS Help System"
      subtitle="Appendix B Documentation & Operational Reference"
      onClose={onClose}
      maxWidth="xl"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors"
        >
          Close
        </button>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <nav aria-label="Help topics" className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 pb-4 md:pb-0 md:pr-4 space-y-1">
          <div className="text-xs font-semibold text-slate-500 pb-1.5">Help Contents</div>
          {topics.map((t) => {
            const active = t.id === selectedId;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className={`w-full text-left px-3 py-2 text-xs rounded-md transition-colors flex items-center justify-between ${
                  active
                    ? 'bg-sky-50 text-sky-900 font-semibold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="truncate">{t.title}</span>
                <span className="text-[11px] text-slate-400 ml-2 shrink-0">{t.category}</span>
              </button>
            );
          })}
        </nav>

        <div className="md:col-span-8 space-y-4">
          <div className="flex items-start gap-2.5">
            <BookOpen className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-base font-semibold text-slate-900">{topic.title}</h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">{topic.summary}</p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-3 space-y-2">
            <h4 className="text-xs font-semibold text-slate-800">Operational Mechanics</h4>
            <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
              {topic.details.map((d, i) => (
                <li key={i} className="leading-relaxed">
                  {d}
                </li>
              ))}
            </ul>
          </div>

          {topic.indicators && topic.indicators.length > 0 && (
            <div className="border-t border-slate-200 pt-3 space-y-2">
              <h4 className="text-xs font-semibold text-slate-800">Key Indicators & Terms</h4>
              <dl className="divide-y divide-slate-100 border border-slate-200 rounded-md">
                {topic.indicators.map((ind) => (
                  <div key={ind.term} className="px-3 py-2 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-3 text-xs">
                    <dt className="font-semibold text-slate-800">{ind.term}</dt>
                    <dd className="sm:col-span-2 text-slate-600">{ind.meaning}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {topic.policyConsequences && topic.policyConsequences.length > 0 && (
            <div className="border-t border-slate-200 pt-3 space-y-1.5">
              <h4 className="text-xs font-semibold text-slate-800">Documented Policy Consequences</h4>
              {topic.policyConsequences.map((c, idx) => (
                <p key={idx} className="text-xs text-slate-600 leading-relaxed">
                  {c}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
};
