import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Onboarding } from './components/Onboarding';
import { Home } from './components/Home';
import { IdentityProfile } from './components/IdentityProfile';
import { DecisionCompass } from './components/DecisionCompass';
import { Philosophy } from './components/Philosophy';
import { Journal } from './components/Journal'; 
import { View, UserProfile, JournalEntry } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<View>(View.ONBOARDING);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [entries, setEntries] = useState<JournalEntry[]>([]);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('sela_user');
      const storedEntries = localStorage.getItem('sela_entries');

      if (storedUser) {
        setUser(JSON.parse(storedUser));
        setView(View.HOME);
      }
      if (storedEntries) {
        setEntries(JSON.parse(storedEntries));
      }
    } catch (error) {
      console.error("Error loading data from local storage", error);
      localStorage.removeItem('sela_user');
    }
  }, []);

  const handleOnboardingComplete = (profile: UserProfile) => {
    setUser(profile);
    localStorage.setItem('sela_user', JSON.stringify(profile));
    setView(View.HOME);
  };

  const handleUpdateUser = (updatedUser: UserProfile) => {
    setUser(updatedUser);
    localStorage.setItem('sela_user', JSON.stringify(updatedUser));
  };

  const handleAddEntry = (entry: JournalEntry) => {
    const newEntries = [entry, ...entries];
    setEntries(newEntries);
    localStorage.setItem('sela_entries', JSON.stringify(newEntries));
  };
  
  const handleResetData = () => {
    if(confirm("Are you sure you want to reset your journey? This cannot be undone.")) {
        localStorage.removeItem('sela_user');
        localStorage.removeItem('sela_entries');
        setUser(null);
        setEntries([]);
        setView(View.ONBOARDING);
    }
  };

  const renderView = () => {
    // Force onboarding if no user
    if (!user) {
        return <Onboarding onComplete={handleOnboardingComplete} />;
    }

    switch (view) {
      case View.ONBOARDING:
        return <Onboarding onComplete={handleOnboardingComplete} />;
      
      case View.HOME:
        return (
          <Home 
            user={user}
            onAddEntry={handleAddEntry}
            onUpdateUser={handleUpdateUser}
          />
        );

      case View.IDENTITY:
        return (
          <IdentityProfile 
            user={user} 
          />
        );

      case View.DECISION:
        return (
            <DecisionCompass 
                user={user} 
                entries={entries}
            />
        );

      case View.PHILOSOPHY:
      case View.LIBRARY:
        return (
          <Philosophy 
            user={user} 
            onUpdateUser={handleUpdateUser}
            onReset={handleResetData}
          />
        );
        
      case View.HISTORY:
        return (
            <Journal
                entries={entries}
            />
        );

      default:
        return <div>Unknown View</div>;
    }
  };

  return (
    <Layout 
      onNavigate={user ? setView : undefined}
      currentView={view}
      showNav={!!user && view !== View.ONBOARDING}
    >
      {renderView()}
    </Layout>
  );
};

export default App;