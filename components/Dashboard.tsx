import React, { useState } from 'react';
import { UserProfile, JournalEntry, Emotion, View } from '../types';
import { Button } from './Button';
import { geminiService } from '../services/geminiService';

interface DashboardProps {
  user: UserProfile;
  recentEntries: JournalEntry[];
  onNavigate: (view: View) => void;
  onUpdateUser: (user: UserProfile) => void;
  onAddEntry: (entry: JournalEntry) => void;
}

const EMOTIONS: Emotion[] = [
  'Peace', 'Clarity', 'Presence', 'Gratitude', 
  'Confusion', 'Striving', 'Urgency', 'Pressure',
  'Identity', 'Decision', 'Integrity', 'Joy'
];

export const Dashboard: React.FC<DashboardProps> = ({ user, recentEntries, onNavigate, onUpdateUser, onAddEntry }) => {
  const [selectedEmotion, setSelectedEmotion] = useState<Emotion | null>(null);
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isEditingIdentity, setIsEditingIdentity] = useState(false);
  const [identityText, setIdentityText] = useState(user.identityStatement);

  const handleEmotionClick = (emotion: Emotion) => {
    setSelectedEmotion(emotion);
  };

  const handleSaveMicroMoment = async () => {
    if (!selectedEmotion) return;

    setIsSaving(true);
    
    // Optimistic UI
    const tempId = Date.now().toString();
    
    // Generate reflection in background
    const reflection = await geminiService.reflectOnMicroMoment([selectedEmotion], note);

    const newEntry: JournalEntry = {
      id: tempId,
      date: new Date().toISOString(),
      emotions: [selectedEmotion],
      note: note,
      aiReflection: reflection,
      type: 'moment'
    };

    onAddEntry(newEntry);
    setIsSaving(false);
    setSelectedEmotion(null);
    setNote('');
  };

  const handleSaveIdentity = () => {
    onUpdateUser({ ...user, identityStatement: identityText });
    setIsEditingIdentity(false);
  };

  return (
    <div className="animate-fade-in w-full flex flex-col space-y-12 pb-20">
      
      {/* Micro Moments - Top for Busy User */}
      <section className="space-y-6 pt-4">
        <h2 className="text-center text-sm font-display font-medium uppercase tracking-widest text-graphite">
          What did you learn about yourself today?
        </h2>
        
        <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
          {EMOTIONS.map(emotion => (
            <button
              key={emotion}
              onClick={() => handleEmotionClick(emotion)}
              className="py-4 px-2 border border-line bg-white hover:border-sage hover:text-sage transition-all duration-200 text-xs md:text-sm font-display uppercase tracking-wider text-graphite shadow-sm"
            >
              {emotion}
            </button>
          ))}
        </div>
      </section>

      {/* Identity Card */}
      <section className="relative group">
        <div className="bg-white border border-line p-8 md:p-10 shadow-sm transition-all duration-500 hover:shadow-md">
          {isEditingIdentity ? (
            <div className="animate-fade-in">
              <textarea 
                value={identityText}
                onChange={(e) => setIdentityText(e.target.value)}
                className="w-full h-48 p-0 text-xl md:text-2xl font-display font-light text-ink bg-transparent focus:outline-none resize-none leading-relaxed"
              />
              <div className="mt-4 flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setIsEditingIdentity(false)}>Cancel</Button>
                <Button variant="primary" onClick={handleSaveIdentity}>Save</Button>
              </div>
            </div>
          ) : (
            <div onClick={() => setIsEditingIdentity(true)} className="cursor-text">
              <p className="text-xl md:text-2xl font-display font-light text-ink leading-relaxed whitespace-pre-wrap">
                {user.identityStatement}
              </p>
            </div>
          )}
        </div>
        {!isEditingIdentity && (
           <p className="mt-4 text-[10px] text-graphite font-mono text-center opacity-60">
             Tap text to rewrite. Your identity evolves with you.
           </p>
        )}
      </section>

      {/* Micro Moment Capture Modal/Overlay */}
      {selectedEmotion && (
        <div className="fixed inset-0 bg-paper/90 z-50 flex items-center justify-center p-6 animate-fade-in backdrop-blur-sm">
          <div className="bg-white border border-line p-8 w-full max-w-md shadow-lift relative">
            <h3 className="text-xl font-display text-ink mb-6 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-sage"></span>
              {selectedEmotion}
            </h3>
            
            <textarea
              autoFocus
              className="w-full bg-subtle/30 p-4 text-base text-ink focus:outline-none resize-none h-32 mb-6 font-sans rounded-sm"
              placeholder="Want to write a sentence? (Optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <div className="flex justify-between items-center">
              <button 
                onClick={() => setSelectedEmotion(null)}
                className="text-xs font-mono text-graphite hover:text-ink uppercase"
              >
                Cancel
              </button>
              <Button variant="primary" onClick={handleSaveMicroMoment} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Insights Stream */}
      {recentEntries.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-line border-dashed">
           <div className="flex items-center justify-between">
             <h2 className="text-xs font-bold font-display uppercase tracking-widest text-graphite">Reflections</h2>
             <button onClick={() => onNavigate(View.HISTORY)} className="text-[10px] font-mono text-sage hover:underline cursor-pointer">View All</button>
           </div>
           
           <div className="space-y-4">
             {recentEntries.slice(0, 3).map(entry => (
               <div key={entry.id} className="bg-white border border-line p-6 transition-all hover:border-graphite/30">
                 <div className="flex justify-between items-baseline mb-2">
                   <div className="flex gap-2">
                      {entry.emotions && entry.emotions.map(e => (
                        <span key={e} className="text-[10px] font-bold uppercase tracking-wider text-sage">{e}</span>
                      ))}
                   </div>
                   <span className="text-[10px] font-mono text-graphite opacity-50">
                     {new Date(entry.date).toLocaleDateString()}
                   </span>
                 </div>
                 {(entry.note || entry.text) && (
                   <p className="text-sm text-ink mb-3 font-serif italic">"{entry.note || entry.text}"</p>
                 )}
                 {entry.aiReflection && (
                   <p className="text-sm text-graphite font-sans leading-relaxed border-l-2 border-sage/30 pl-3">
                     {entry.aiReflection}
                   </p>
                 )}
               </div>
             ))}
           </div>
        </section>
      )}

      {/* Tools Footer */}
      <section className="grid grid-cols-2 gap-4 pt-8">
          <button 
              onClick={() => onNavigate(View.DECISION)}
              className="group border border-line p-6 text-center hover:border-ink transition-all bg-white"
          >
             <span className="block text-xs font-bold uppercase tracking-widest text-ink mb-1">Discernment</span>
             <span className="text-[10px] font-mono text-graphite">Make a decision</span>
          </button>
          
          <button 
              onClick={() => onNavigate(View.PHILOSOPHY)}
              className="group border border-line p-6 text-center hover:border-ink transition-all bg-white"
          >
             <span className="block text-xs font-bold uppercase tracking-widest text-ink mb-1">Manifesto</span>
             <span className="text-[10px] font-mono text-graphite">View my philosophy</span>
          </button>
      </section>

    </div>
  );
};