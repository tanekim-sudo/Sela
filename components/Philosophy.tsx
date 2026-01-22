import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Button } from './Button';

interface PhilosophyProps {
  user: UserProfile;
  onUpdateUser: (user: UserProfile) => void;
  onReset: () => void;
}

export const Philosophy: React.FC<PhilosophyProps> = ({ user, onUpdateUser, onReset }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(user.manifesto);

  const handleSave = () => {
    onUpdateUser({ ...user, manifesto: text });
    setIsEditing(false);
  };
  
  const handleCancel = () => {
    setText(user.manifesto);
    setIsEditing(false);
  };

  return (
    <div className="animate-fade-in w-full max-w-2xl mx-auto">
      {/* Sub Header */}
      <div className="flex justify-between items-center mb-8 border-b border-mist pb-4">
        <div className="text-[10px] font-sans uppercase tracking-[0.2em] text-ink/60">
            Manifesto
        </div>
        <div className="flex gap-4">
            {isEditing ? (
                <>
                  <Button variant="ghost" onClick={handleCancel} className="text-[10px] h-8 py-1">Cancel</Button>
                  <Button variant="text" onClick={handleSave}>Save</Button>
                </>
            ) : (
                <Button variant="ghost" onClick={() => setIsEditing(true)} className="text-[10px] h-8 py-1">Edit</Button>
            )}
        </div>
      </div>

      <div className="text-center mb-12">
        <h1 className="font-serif text-3xl text-ink italic mb-2">Living Philosophy</h1>
        <p className="text-[9px] font-sans uppercase tracking-[0.3em] text-ink/40">
            Automated by Insight · Pruned by You
        </p>
      </div>

      <div className="bg-paper border-t-4 border-forest/10 pt-12 relative min-h-[50vh]">
        {isEditing ? (
            <textarea 
                className="w-full h-screen bg-transparent font-serif text-lg leading-loose text-ink p-4 focus:outline-none"
                value={text}
                onChange={(e) => setText(e.target.value)}
            />
        ) : (
            <div className="prose prose-lg font-serif text-ink leading-[2.5rem] whitespace-pre-wrap first-letter:text-5xl first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-forest">
                {user.manifesto}
            </div>
        )}
      </div>
      
      <div className="mt-20 pt-12 border-t border-line text-center">
         <button onClick={onReset} className="text-[10px] font-sans text-red-900/40 uppercase tracking-widest hover:text-red-900 transition-colors">
             Reset Journey
         </button>
      </div>
    </div>
  );
};