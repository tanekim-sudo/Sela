import React, { useState } from 'react';
import { ONBOARDING_QUESTIONS } from '../constants';
import { Button } from './Button';
import { geminiService } from '../services/geminiService';
import { UserProfile } from '../types';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

type Step = 'WELCOME' | 'CHOICE' | 'MANIFESTO' | 'QUESTIONS' | 'ANALYSIS';

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState<Step>('WELCOME');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [manifestoText, setManifestoText] = useState('');
  const [isFading, setIsFading] = useState(false);

  const question = ONBOARDING_QUESTIONS[currentIndex];

  const handleStart = () => {
    setStep('CHOICE');
  };

  const handleChoice = (mode: 'MANIFESTO' | 'QUESTIONS') => {
    setIsFading(true);
    setTimeout(() => {
      setStep(mode);
      setIsFading(false);
    }, 400);
  };

  const handleBack = () => {
    setIsFading(true);
    setTimeout(() => {
      if (step === 'CHOICE') {
        setStep('WELCOME');
      } else if (step === 'MANIFESTO') {
        setStep('CHOICE');
      } else if (step === 'QUESTIONS') {
        if (currentIndex > 0) {
          // Go to previous question
          const prevIndex = currentIndex - 1;
          const prevQuestionId = ONBOARDING_QUESTIONS[prevIndex].id;
          setCurrentIndex(prevIndex);
          setCurrentAnswer(answers[prevQuestionId] || '');
        } else {
          // Back to choice
          setStep('CHOICE');
        }
      }
      setIsFading(false);
    }, 400);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setManifestoText(text);
    };
    reader.readAsText(file);
  };

  const handleManifestoSubmit = async () => {
    if (!manifestoText.trim()) return;
    setStep('ANALYSIS');
    const { identityStatement, becomingStatement, coreValues, manifesto } = await geminiService.generateIdentityProfile(manifestoText, 'manifesto');
    
    const profile: UserProfile = {
      answers: { 'manifesto': manifestoText },
      name: 'Seeker', 
      identityStatement,
      becomingStatement,
      manifesto,
      coreValues,
      createdAt: new Date().toISOString()
    };
    
    onComplete(profile);
  };

  const handleQuestionNext = async (answerValue: string) => {
    // Only require answer if moving forward, though we allow empty if user really wants? 
    // Let's enforce non-empty for better results.
    if (!answerValue.trim()) return;

    setIsFading(true);

    setTimeout(async () => {
      const newAnswers = { ...answers, [question.id]: answerValue };
      setAnswers(newAnswers);
      
      if (currentIndex < ONBOARDING_QUESTIONS.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setCurrentAnswer(''); // Clear for next question, or load if we had one? Usually clear.
      } else {
        setStep('ANALYSIS');
        const { identityStatement, becomingStatement, coreValues, manifesto } = await geminiService.generateIdentityProfile(newAnswers, 'questions');
        
        const profile: UserProfile = {
          answers: newAnswers,
          name: 'Seeker', 
          identityStatement,
          becomingStatement,
          manifesto,
          coreValues,
          createdAt: new Date().toISOString()
        };
        
        onComplete(profile);
      }
      setIsFading(false);
    }, 400); 
  };

  const renderBackHeader = () => (
    <div className="absolute top-0 left-0 p-6 z-20 animate-fade-in">
       <button 
        onClick={handleBack}
        className="flex items-center gap-2 text-ink/40 hover:text-ink transition-colors group"
      >
        <span className="text-xl group-hover:-translate-x-1 transition-transform font-serif">←</span>
        <span className="text-[10px] font-sans uppercase tracking-widest pt-0.5">Back</span>
      </button>
    </div>
  );

  if (step === 'WELCOME') {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] text-center space-y-8 animate-fade-in relative">
        <h1 className="text-4xl md:text-5xl font-serif italic text-ink tracking-tight">Sela</h1>
        <div className="flex flex-col gap-1">
             <p className="text-[12px] font-sans font-bold text-ink uppercase tracking-[0.2em]">
              The First Identity Engine
            </p>
            <p className="text-[10px] font-serif text-ink/60 italic">
               A living personal philosophy
            </p>
        </div>
        <div className="pt-12">
          <Button variant="text" onClick={handleStart}>Enter</Button>
        </div>
      </div>
    );
  }

  if (step === 'CHOICE') {
    return (
      <div className={`flex flex-col items-center justify-center h-[80vh] text-center space-y-12 animate-fade-in transition-opacity duration-500 relative ${isFading ? 'opacity-0' : 'opacity-100'}`}>
        {renderBackHeader()}
        
        <h2 className="text-xl font-serif text-ink italic">Initialize Identity Engine</h2>
        
        <div className="flex flex-col gap-6 w-full max-w-xs">
          <button 
            onClick={() => handleChoice('QUESTIONS')}
            className="p-6 border border-line bg-white hover:border-forest hover:shadow-md transition-all text-center group"
          >
            <span className="block text-xs font-bold uppercase tracking-widest text-ink mb-2 group-hover:text-forest">
              Configure
            </span>
            <span className="text-sm font-serif text-ink/60">
              Answer the 9 Core Questions.
            </span>
          </button>

          <button 
            onClick={() => handleChoice('MANIFESTO')}
            className="p-6 border border-line bg-white hover:border-forest hover:shadow-md transition-all text-center group"
          >
            <span className="block text-xs font-bold uppercase tracking-widest text-ink mb-2 group-hover:text-forest">
              Import Philosophy
            </span>
            <span className="text-sm font-serif text-ink/60">
              Upload existing text.
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (step === 'MANIFESTO') {
    return (
      <div className={`flex flex-col h-full justify-center w-full max-w-xl mx-auto transition-opacity duration-500 relative ${isFading ? 'opacity-0' : 'opacity-100'}`}>
        {renderBackHeader()}
        
        <div className="mb-8 text-center mt-8">
          <h3 className="text-2xl font-serif italic text-ink mb-2">Philosophy Source</h3>
        </div>

        <div className="mb-8">
           <textarea
            className="w-full p-6 text-sm md:text-base font-serif text-ink bg-white border border-line focus:border-forest focus:outline-none resize-none h-64 shadow-inner"
            placeholder="I believe..."
            value={manifestoText}
            onChange={(e) => setManifestoText(e.target.value)}
          />
          <div className="mt-4 flex justify-center">
             <input 
                type="file" 
                accept=".txt,.md"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
             />
             <label htmlFor="file-upload" className="cursor-pointer text-[10px] font-mono text-forest uppercase tracking-widest border-b border-forest/20 hover:border-forest">
               Upload Text
             </label>
          </div>
        </div>

        <div className="flex justify-center gap-4 pt-6">
           <Button 
              variant="primary"
              onClick={handleManifestoSubmit}
              disabled={!manifestoText.trim()}
            >
              Analyze
            </Button>
        </div>
      </div>
    );
  }

  if (step === 'ANALYSIS') {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] animate-fade-in text-center space-y-8">
        <div className="w-px h-20 bg-forest/20 relative overflow-hidden">
            <div className="absolute top-0 w-full h-1/2 bg-forest animate-slide-up"></div>
        </div>
        <h2 className="text-xs font-sans text-ink/40 uppercase tracking-widest">Synthesizing Core Identity...</h2>
      </div>
    );
  }

  // QUESTIONS step
  return (
    <div className={`flex flex-col h-full justify-center w-full transition-all duration-500 ease-out relative ${isFading ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}`}>
      {renderBackHeader()}

      <div className="mb-12 text-center mt-12">
        <span className="text-[10px] font-sans text-forest/60 uppercase tracking-widest">
             {question.category} · {currentIndex + 1} / {ONBOARDING_QUESTIONS.length}
         </span>
      </div>

      <div className="mb-8 text-center px-4">
        <h3 className="text-xl md:text-2xl font-serif italic text-ink mb-2 leading-relaxed">
          {question.text}
        </h3>
      </div>

      <div className="mb-12">
        <textarea
          className="w-full text-center text-xl font-serif text-ink focus:outline-none resize-none min-h-[120px] placeholder:text-ink/10 bg-transparent"
          placeholder={question.placeholder}
          value={currentAnswer}
          onChange={(e) => setCurrentAnswer(e.target.value)}
          autoFocus
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleQuestionNext(currentAnswer);
            }
          }}
        />
      </div>

      <div className="flex justify-center pt-6 items-center">
           <Button 
              variant="text"
              onClick={() => handleQuestionNext(currentAnswer)}
            >
              {currentIndex === ONBOARDING_QUESTIONS.length - 1 ? 'Finish' : 'Next'}
            </Button>
      </div>
    </div>
  );
};