import React, { useState } from 'react';
import { UserProfile, JournalEntry } from '../types';
import { geminiService } from '../services/geminiService';
import { Button } from './Button';

interface HomeProps {
  user: UserProfile;
  onAddEntry: (entry: JournalEntry) => void;
  onUpdateUser: (user: UserProfile) => void;
}

export const Home: React.FC<HomeProps> = ({ user, onAddEntry, onUpdateUser }) => {
  const [input, setInput] = useState('');
  const [stage, setStage] = useState<'IDLE' | 'CONTEMPLATING' | 'REVEAL'>('IDLE');
  const [deepenedText, setDeepenedText] = useState('');
  
  const handleRitualStart = async () => {
    if (!input.trim()) return;
    setStage('CONTEMPLATING');
    
    // 1. Deepen the insight
    const sacredText = await geminiService.deepenInsight(input, user);
    setDeepenedText(sacredText);
    setStage('REVEAL');

    // 2. Automate Manifesto Update in Background
    const newManifesto = await geminiService.amendManifesto(user.manifesto, sacredText);
    onUpdateUser({ ...user, manifesto: newManifesto });
  };

  const handleAccept = () => {
    const entry: JournalEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      text: input,
      expandedText: deepenedText,
      type: 'insight'
    };
    onAddEntry(entry);
    reset();
  };

  const reset = () => {
    setInput('');
    setDeepenedText('');
    setStage('IDLE');
  };

  if (stage === 'CONTEMPLATING') {
    return (
      <div className="flex flex-col items-center justify-center h-full animate-breathe space-y-6">
        <h2 className="font-serif text-xl italic text-ink/60">Processing...</h2>
        <div className="w-1 h-12 bg-forest/20 rounded-full overflow-hidden">
            <div className="w-full h-full bg-forest animate-slide-up"></div>
        </div>
      </div>
    );
  }

  if (stage === 'REVEAL') {
    return (
      <div className="flex flex-col h-full animate-fade-in pt-12 pb-20 max-w-xl mx-auto">
        <h2 className="text-center text-xs font-sans uppercase tracking-[0.2em] text-ink/30 mb-8">
          The Principle
        </h2>
        
        <div className="flex-grow flex flex-col justify-center space-y-8">
          <div className="opacity-50 text-center font-serif italic text-ink/60 text-sm">
            "{input}"
          </div>
          
          <div className="text-center font-serif text-xl md:text-2xl text-ink leading-loose drop-shadow-sm px-4">
            {deepenedText}
          </div>
        </div>

        <div className="flex gap-4 justify-center mt-12">
            <Button variant="ghost" onClick={() => setStage('IDLE')}>Discard</Button>
            <Button variant="primary" onClick={handleAccept}>Integrate</Button>
        </div>
        <p className="text-center text-[10px] text-forest/40 mt-4 uppercase tracking-widest">
            Identity Engine Updated
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full animate-fade-in relative pt-8 pb-20">
      <header className="mb-12 text-center">
        <h1 className="font-serif text-3xl italic text-ink mb-2">The Engine</h1>
        <p className="text-xs font-sans uppercase tracking-widest text-ink/40">
          Input your raw thoughts. Refine your truth.
        </p>
      </header>

      <div className="flex-grow flex flex-col justify-center items-center max-w-xl mx-auto w-full">
        <textarea
          className="w-full text-center text-2xl font-serif text-ink placeholder:text-ink/10 bg-transparent focus:outline-none resize-none leading-relaxed"
          placeholder="I realized..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={5}
        />
        
        <div className={`mt-12 transition-all duration-700 ease-in-out ${input.trim() ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <Button variant="text" onClick={handleRitualStart}>
                Analyze and Refine
            </Button>
        </div>
      </div>
    </div>
  );
};