import React from 'react';
import { UserProfile, JournalEntry } from '../types';
import { Button } from './Button';

interface PhilosophyLibraryProps {
  user: UserProfile;
  entries: JournalEntry[];
  onBack: () => void;
  onClearData: () => void;
}

export const PhilosophyLibrary: React.FC<PhilosophyLibraryProps> = ({ user, entries, onBack, onClearData }) => {
  return (
    <div className="animate-slide-up pb-20">
      <div className="mb-8">
        <Button variant="ghost" onClick={onBack} className="pl-0 hover:bg-transparent">
          ← Home
        </Button>
      </div>

      <header className="mb-12">
         <h1 className="font-serif text-3xl text-ink italic">Library</h1>
      </header>

      <div className="space-y-8">
         <section className="border-b border-mist pb-8">
            <h3 className="font-sans text-xs uppercase tracking-widest text-ink/40 mb-4">Collected Wisdom</h3>
            <p className="font-serif text-lg text-ink mb-2">
                {entries.length} reflections captured.
            </p>
            <div className="space-y-4 mt-6">
                {entries.slice(0, 5).map(entry => (
                    <div key={entry.id} className="text-sm font-serif text-ink/70 italic">
                        "{entry.text}"
                    </div>
                ))}
            </div>
         </section>

         <section className="border-b border-mist pb-8">
            <h3 className="font-sans text-xs uppercase tracking-widest text-ink/40 mb-4">Values</h3>
            <p className="font-serif text-ink/80">
                {user.coreValues.join(' · ')}
            </p>
         </section>

         <section className="pt-4">
             <button onClick={onClearData} className="text-xs font-sans text-red-900/40 uppercase tracking-widest hover:text-red-900 transition-colors">
                 Reset Identity
             </button>
         </section>
      </div>
    </div>
  );
};