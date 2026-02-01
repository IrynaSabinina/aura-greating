
import React from 'react';
import { GreetingData } from '../types';

interface GreetingDisplayProps {
  data: GreetingData;
}

const GreetingDisplay: React.FC<GreetingDisplayProps> = ({ data }) => {
  return (
    <div className="w-full max-w-2xl bg-slate-800/30 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 md:p-12 animate-in fade-in zoom-in duration-700">
      <div className="space-y-8 text-center">
        <header className="space-y-2">
          <h2 className="text-sm font-bold tracking-[0.2em] text-indigo-400 uppercase">Personalized Welcome</h2>
          <h1 className="text-4xl md:text-5xl font-serif text-white italic">Greetings, {data.name}</h1>
        </header>

        <p className="text-xl text-slate-300 leading-relaxed font-light italic">
          "{data.message}"
        </p>

        <div className="pt-8 border-t border-slate-700/50">
          <h3 className="text-xs font-bold tracking-widest text-slate-500 uppercase mb-4">Your Name's Aura</h3>
          <div className="flex flex-wrap justify-center gap-3">
            {data.aura.map((trait, idx) => (
              <span 
                key={idx}
                className="px-4 py-1.5 rounded-full bg-slate-700/30 border border-slate-600/50 text-indigo-300 text-sm font-medium"
              >
                {trait}
              </span>
            ))}
          </div>
        </div>

        <div className="text-[10px] text-slate-500 uppercase tracking-widest pt-4">
          Saved to Records • {new Date(data.timestamp).toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
};

export default GreetingDisplay;
