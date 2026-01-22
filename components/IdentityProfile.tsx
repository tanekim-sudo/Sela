import React from 'react';
import { UserProfile } from '../types';

interface IdentityProfileProps {
  user: UserProfile;
}

export const IdentityProfile: React.FC<IdentityProfileProps> = ({ user }) => {
  return (
    <div className="animate-fade-in w-full max-w-2xl mx-auto">
      {/* Content */}
      <div className="space-y-16">
        
        {/* Header */}
        <section className="text-center border-b border-mist pb-12">
          <h1 className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40 mb-6">
            Core Identity
          </h1>
          <div className="prose prose-lg mx-auto">
            <p className="font-serif text-3xl text-ink leading-relaxed italic">
              {user.identityStatement}
            </p>
          </div>
        </section>

        {/* Becoming */}
        <section className="text-center px-4">
          <h1 className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40 mb-6">
            Trajectory
          </h1>
          <div className="prose prose-lg mx-auto">
             <p className="font-serif text-xl text-ink/80 leading-loose">
               {user.becomingStatement}
             </p>
          </div>
        </section>

        {/* Core Values */}
        <section className="text-center pt-8 pb-8">
           <h1 className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink/40 mb-8">
            Pillars
          </h1>
          <div className="flex flex-wrap justify-center gap-x-12 gap-y-6">
            {user.coreValues.map(val => (
                <span key={val} className="font-serif text-lg text-forest italic border-b border-forest/10 pb-1">
                    {val}
                </span>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
};