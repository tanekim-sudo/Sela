import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, ChatMessage, JournalEntry } from '../types';
import { Button } from './Button';
import { geminiService } from '../services/geminiService';

interface DecisionCompassProps {
  user: UserProfile;
  entries: JournalEntry[]; 
}

export const DecisionCompass: React.FC<DecisionCompassProps> = ({ user, entries }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Spirit Management
  const [guestSpirit, setGuestSpirit] = useState<UserProfile | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [importString, setImportString] = useState('');

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'init',
          role: 'model',
          text: `I am the voice of your Identity Engine. I speak from your truth. What discernment do you seek?`
        }
      ]);
    }
  }, [user.name]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const responseText = await geminiService.getCounselChatResponse(user, guestSpirit, [...messages, userMsg]);

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText
    };

    setMessages(prev => [...prev, aiMsg]);
    setLoading(false);
  };

  const handleCopyEssence = () => {
    const essence = btoa(JSON.stringify(user));
    navigator.clipboard.writeText(essence);
    alert("Your Persona (Profile Data) has been copied. Share this code with a friend.");
  };

  const handleImportSpirit = () => {
    try {
        const decoded = atob(importString);
        const profile = JSON.parse(decoded) as UserProfile;
        setGuestSpirit(profile);
        setShowImport(false);
        setMessages([{
            id: 'guest-init',
            role: 'model',
            text: `I am the invoked persona of ${profile.name || "Unknown"}. I speak from their philosophy. Ask me.`
        }]);
    } catch (e) {
        alert("Invalid Persona Code.");
    }
  };

  const handleRevertToSelf = () => {
    setGuestSpirit(null);
    setMessages([{
        id: 'revert',
        role: 'model',
        text: `I am your own voice once more.`
    }]);
  };

  if (showImport) {
    return (
        <div className="flex flex-col items-center justify-center h-full animate-fade-in space-y-8">
            <h2 className="font-serif text-2xl italic text-ink">Invoke a Persona</h2>
            <p className="text-center font-sans text-sm text-ink/60 max-w-xs">
                Paste the Persona Code shared by a friend to consult their philosophy.
            </p>
            <textarea 
                className="w-full h-32 border border-line p-4 text-xs font-mono bg-white resize-none focus:border-forest outline-none"
                placeholder="Paste code here..."
                value={importString}
                onChange={e => setImportString(e.target.value)}
            />
            <div className="flex gap-4">
                <Button variant="ghost" onClick={() => setShowImport(false)}>Cancel</Button>
                <Button variant="primary" onClick={handleImportSpirit}>Summon</Button>
            </div>
        </div>
    );
  }

  return (
    <div className="animate-fade-in h-[80vh] flex flex-col w-full max-w-2xl mx-auto">
      {/* Sub Header */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-mist flex-shrink-0">
        <div className="flex flex-col">
            <h1 className="font-sans text-[10px] uppercase tracking-[0.2em] text-ink/60">
                {guestSpirit ? `Channeling: ${guestSpirit.name}` : "Counsel"}
            </h1>
            {guestSpirit && (
                <button onClick={handleRevertToSelf} className="text-[10px] uppercase text-forest text-left hover:underline font-bold mt-1">
                    Return to Self
                </button>
            )}
        </div>
        <div className="flex gap-2">
            {!guestSpirit && (
                <>
                <Button variant="ghost" onClick={handleCopyEssence} className="text-[10px] px-2 py-2 h-8">Share</Button>
                <Button variant="ghost" onClick={() => setShowImport(true)} className="text-[10px] px-2 py-2 h-8">Import</Button>
                </>
            )}
        </div>
      </div>

      {/* Chat Area */}
      <div ref={scrollRef} className="flex-grow overflow-y-auto space-y-12 pr-2 pb-4 scroll-smooth">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-center'} animate-slide-up`}
          >
            <div 
              className={`max-w-[90%] md:max-w-[80%] ${
                msg.role === 'user' 
                  ? 'text-right' 
                  : 'text-center'
              }`}
            >
              <p className={`text-lg leading-relaxed ${
                msg.role === 'user' 
                  ? 'font-sans text-ink/60' 
                  : 'font-serif text-ink'
              }`}>
                {msg.text}
              </p>
            </div>
          </div>
        ))}
        {loading && (
           <div className="flex justify-center w-full animate-pulse my-4">
                <span className="font-serif text-sm italic text-ink/30">Processing...</span>
           </div>
        )}
      </div>

      {/* Input Area */}
      <div className="pt-6 border-t border-mist flex-shrink-0 bg-paper">
        <div className="relative flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={guestSpirit ? `Ask ${guestSpirit.name}'s philosophy...` : "Consult your principles..."}
            className="w-full bg-transparent text-base font-serif italic text-ink placeholder:text-ink/20 focus:outline-none py-3"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="text-forest disabled:opacity-30 hover:opacity-80 transition-opacity uppercase text-xs tracking-widest font-bold"
          >
            Ask
          </button>
        </div>
      </div>
    </div>
  );
};