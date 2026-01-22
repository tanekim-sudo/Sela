import React from 'react';
import { View } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  onNavigate?: (view: View) => void;
  currentView?: View;
  showNav?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, onNavigate, currentView, showNav = false }) => {
  
  const navItems = [
    { view: View.HOME, label: 'Center', icon: '◉' },
    { view: View.IDENTITY, label: 'Identity', icon: '○' },
    { view: View.DECISION, label: 'Compass', icon: '◈' },
    { view: View.PHILOSOPHY, label: 'Principles', icon: '◪' },
    { view: View.HISTORY, label: 'History', icon: '▥' },
  ];

  const handleHeaderBack = () => {
    if (onNavigate) {
      onNavigate(View.HOME);
    }
  };

  return (
    <div className="min-h-screen bg-paper text-ink font-sans flex flex-col items-center overflow-x-hidden relative selection:bg-forest selection:text-white">
      
      {/* Top Header - Only visible when logged in (showNav is true) */}
      {showNav && (
        <header className="fixed top-0 left-0 right-0 h-16 bg-paper/95 backdrop-blur-sm border-b border-line z-50 flex items-center justify-center transition-all duration-500 px-6 shadow-sm">
           {currentView !== View.HOME && (
             <button 
               onClick={handleHeaderBack}
               className="absolute left-6 flex items-center gap-2 text-ink/40 hover:text-ink transition-colors group"
               aria-label="Back to Center"
             >
               <span className="text-xl group-hover:-translate-x-1 transition-transform font-serif">←</span>
               <span className="text-[10px] font-sans uppercase tracking-widest pt-0.5 hidden md:block">Center</span>
             </button>
           )}
           <span className="font-serif italic text-xl text-ink tracking-tight">Sela</span>
        </header>
      )}

      {/* Main Content Area */}
      <main className={`w-full max-w-lg px-6 flex-grow flex flex-col relative z-10 transition-all duration-500 ${showNav ? 'pt-24 pb-32' : 'py-12'}`}>
        {children}
      </main>

      {/* Bottom Navigation Bar */}
      {showNav && onNavigate && (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-paper/95 backdrop-blur-md border-t border-line pb-safe shadow-[0_-1px_3px_rgba(0,0,0,0.02)]">
           <div className="max-w-lg mx-auto flex justify-between items-end px-6 py-3">
             {navItems.map((item) => (
               <button 
                 key={item.view}
                 onClick={() => onNavigate(item.view)}
                 className={`flex flex-col items-center gap-1.5 group w-14 transition-all duration-300 ${currentView === item.view ? '-translate-y-1' : ''}`}
               >
                 <span className={`text-lg leading-none transition-colors duration-300 ${currentView === item.view ? 'text-forest' : 'text-ink/30 group-hover:text-ink/60'}`}>
                    {item.icon}
                 </span>
                 <span className={`text-[9px] uppercase tracking-wider font-sans transition-colors duration-300 ${currentView === item.view ? 'text-forest font-bold' : 'text-ink/40 group-hover:text-ink/60'}`}>
                   {item.label}
                 </span>
               </button>
             ))}
           </div>
        </nav>
      )}
    </div>
  );
};