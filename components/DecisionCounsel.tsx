import React, { useState } from 'react';
import { Button } from './Button';

interface DecisionCounselProps {
  onBack: () => void;
}

type Step = 'INPUT' | 'COMPARE' | 'RESULT';

export const DecisionCounsel: React.FC<DecisionCounselProps> = ({ onBack }) => {
  const [step, setStep] = useState<Step>('INPUT');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [result, setResult] = useState('');

  const handleCompare = (peacefulOption: string | null) => {
    if (peacefulOption) {
        setResult(`Proceed with "${peacefulOption}". Peace is the signal of alignment.`);
    } else {
        setResult("Wait. Peace is not present yet. Do not force direction. Return to silence.");
    }
    setStep('RESULT');
  };

  return (
    <div className="flex flex-col h-[80vh] items-center justify-center animate-fade-in w-full max-w-xl mx-auto">
      
      {step === 'INPUT' && (
        <div className="w-full space-y-8 text-center animate-slide-up">
           <h2 className="text-2xl font-display font-medium text-ink">What are you weighing?</h2>
           <div className="space-y-4">
             <input 
               className="w-full bg-white border border-line p-4 text-center text-lg focus:outline-none focus:border-sage"
               placeholder="Option A"
               value={optionA}
               onChange={e => setOptionA(e.target.value)}
             />
             <div className="text-xs font-mono text-graphite uppercase">VS</div>
             <input 
               className="w-full bg-white border border-line p-4 text-center text-lg focus:outline-none focus:border-sage"
               placeholder="Option B"
               value={optionB}
               onChange={e => setOptionB(e.target.value)}
             />
           </div>
           <div className="pt-8 flex gap-4 justify-center">
             <Button variant="ghost" onClick={onBack}>Cancel</Button>
             <Button 
               variant="primary" 
               onClick={() => setStep('COMPARE')}
               disabled={!optionA || !optionB}
              >
                Next
              </Button>
           </div>
        </div>
      )}

      {step === 'COMPARE' && (
        <div className="w-full space-y-12 text-center animate-slide-up">
           <h2 className="text-2xl font-display font-medium text-ink">Which option feels peaceful?</h2>
           <p className="text-sm font-sans text-graphite">Don't think. Close your eyes. Feel the body.</p>
           
           <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={() => handleCompare(optionA)}
                className="p-6 border border-line bg-white hover:bg-sage/10 hover:border-sage transition-all text-lg font-display text-ink"
              >
                {optionA}
              </button>
              
              <button 
                onClick={() => handleCompare(optionB)}
                className="p-6 border border-line bg-white hover:bg-sage/10 hover:border-sage transition-all text-lg font-display text-ink"
              >
                {optionB}
              </button>
              
              <button 
                onClick={() => handleCompare(null)}
                className="p-4 border border-transparent text-graphite hover:text-ink font-mono text-xs uppercase tracking-widest mt-4"
              >
                Neither / Not Sure
              </button>
           </div>
        </div>
      )}

      {step === 'RESULT' && (
        <div className="w-full space-y-8 text-center animate-fade-in">
           <div className="w-16 h-16 bg-sage/20 rounded-full mx-auto flex items-center justify-center mb-6">
              <div className="w-2 h-2 bg-sage rounded-full animate-pulse"></div>
           </div>
           <h2 className="text-3xl font-display font-medium text-ink leading-tight">
             {result}
           </h2>
           <div className="pt-12">
             <Button variant="secondary" onClick={onBack}>Done</Button>
           </div>
        </div>
      )}

    </div>
  );
};
