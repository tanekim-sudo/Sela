import React from 'react';
import { Button } from './Button';
import { JournalEntry } from '../types';

interface JournalProps {
  entries: JournalEntry[];
}

export const Journal: React.FC<JournalProps> = ({ entries }) => {
  return (
    <div className="animate-fade-in w-full max-w-2xl mx-auto">
      <div className="flex items-center justify-between pb-6 border-b border-mist mb-8">
        <h2 className="text-[10px] font-sans uppercase tracking-[0.2em] text-ink/60">Insights Log</h2>
      </div>

      <div className="space-y-8 relative">
        <div className="absolute left-4 top-0 bottom-0 w-px bg-line z-0"></div>

        {entries.map((entry) => (
          <div key={entry.id} className="relative pl-12 z-10 animate-slide-up">
             <div className="absolute left-[13px] top-2 w-1.5 h-1.5 bg-forest/40 rounded-full border border-paper ring-4 ring-paper"></div>
             
             <div className="bg-white border border-line p-6 hover:shadow-sm transition-shadow">
               <div className="flex flex-wrap gap-2 mb-3">
                  {entry.emotions && entry.emotions.map(e => (
                    <span key={e} className="px-2 py-0.5 bg-mist text-[10px] font-bold uppercase tracking-wider text-ink">{e}</span>
                  ))}
               </div>
               
               {(entry.note || entry.text) && (
                 <p className="text-lg font-serif italic text-ink mb-4 leading-relaxed">"{entry.note || entry.text}"</p>
               )}
               
               {entry.aiReflection && (
                 <p className="text-sm text-ink/70 font-sans bg-mist/30 p-4 border-l-2 border-forest/20 leading-relaxed">
                   {entry.aiReflection}
                 </p>
               )}
               
               {entry.expandedText && (
                 <div className="mt-4 pt-4 border-t border-line border-dashed">
                    <p className="text-sm font-serif text-ink">{entry.expandedText}</p>
                 </div>
               )}

               <div className="mt-4 text-[10px] font-mono text-ink/30 uppercase tracking-widest">
                 {new Date(entry.date).toLocaleDateString()}
               </div>
             </div>
          </div>
        ))}

        {entries.length === 0 && (
          <div className="text-center py-12 text-ink/40 font-serif italic">
            No history yet. The path is waiting.
          </div>
        )}
      </div>
    </div>
  );
};