
import React, { useState, useEffect } from 'react';
import InputForm from './components/InputForm';
import GreetingDisplay from './components/GreetingDisplay';
import AuthForm from './components/AuthForm';
import { GreetingData } from './types';
import { generateAuraGreeting } from './services/geminiService';
import { 
  saveGreetingToFirestore, 
  getRecentGreetings, 
  signOutUser, 
  onAuthChange 
} from './services/firebaseService';
import { User } from 'firebase/auth';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [greeting, setGreeting] = useState<GreetingData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recentNames, setRecentNames] = useState<string[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthChange((currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      const loadRecent = async () => {
        // Fetch only the greetings for this specific user ID
        const recent = await getRecentGreetings(user.uid);
        if (recent.length > 0) {
          setRecentNames(recent.map((r: any) => r.name));
        }
      };
      loadRecent();
    }
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOutUser();
      setGreeting(null);
      setRecentNames([]);
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  const handleGreetingRequest = async (name: string) => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    try {
      const aiResponse = await generateAuraGreeting(name);
      
      const newGreeting: GreetingData = {
        name,
        message: aiResponse.message,
        aura: aiResponse.aura,
        timestamp: Date.now(),
        userId: user.uid
      };

      // Save to hierarchical structure: user document + greeting subcollection
      await saveGreetingToFirestore(newGreeting, user.email || undefined);

      setGreeting(newGreeting);
      // Update local UI state
      setRecentNames(prev => Array.from(new Set([name, ...prev])).slice(0, 5));
    } catch (err) {
      console.error(err);
      setError("The cosmos are slightly misaligned. Please try again in a moment.");
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setGreeting(null);
    setError(null);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="animate-pulse text-indigo-400 font-serif text-xl italic">Aligning with the cosmos...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-900/20 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/20 blur-[120px] rounded-full"></div>

      {user && (
        <header className="absolute top-6 right-6 z-20 flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-slate-400 font-medium">{user.email}</p>
            <button onClick={handleLogout} className="text-[10px] text-indigo-400 hover:text-indigo-300 uppercase tracking-widest font-bold transition-colors">Sign Out</button>
          </div>
          <div className="w-10 h-10 rounded-full border border-slate-700 bg-slate-800 flex items-center justify-center text-indigo-400 font-bold shadow-xl">
            {user.email?.charAt(0).toUpperCase()}
          </div>
        </header>
      )}

      <main className="z-10 w-full flex flex-col items-center gap-12 max-w-4xl">
        {!user ? (
          <div className="text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 w-full flex flex-col items-center">
             <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-serif text-white font-bold leading-tight">
                Aura<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Greeting</span>
              </h1>
              <p className="text-lg text-slate-400 max-w-lg mx-auto leading-relaxed">
                Unlock your celestial welcome. Join us to experience personalized AI greetings.
              </p>
            </div>
            
            <AuthForm onError={setError} />
            {error && <p className="text-red-400 text-sm font-medium">{error}</p>}
          </div>
        ) : !greeting ? (
          <div className="text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="space-y-4">
              <div className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold tracking-widest uppercase mb-2">
                Signed in as {user.email?.split('@')[0]}
              </div>
              <h1 className="text-5xl md:text-7xl font-serif text-white font-bold leading-tight">
                Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Aura</span> Awaits
              </h1>
              <p className="text-lg text-slate-400 max-w-lg mx-auto leading-relaxed">
                Enter your name to receive your poetic greeting and aura analysis.
              </p>
            </div>

            <div className="flex flex-col items-center gap-6">
              <InputForm onSubmit={handleGreetingRequest} isLoading={isLoading} />
              
              {error && (
                <p className="text-red-400 text-sm font-medium animate-pulse">{error}</p>
              )}
            </div>

            {recentNames.length > 0 && (
              <div className="pt-12 space-y-4">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Your Recent Invocations</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {recentNames.map((n, i) => (
                    <span key={i} className="text-sm text-slate-400 bg-slate-800/30 px-3 py-1 rounded-lg border border-slate-700/50 italic font-serif">
                      {n}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-8">
            <GreetingDisplay data={greeting} />
            <button
              onClick={reset}
              className="text-slate-500 hover:text-white text-sm font-medium transition-colors flex items-center gap-2 group"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Generate another
            </button>
          </div>
        )}
      </main>

      <footer className="absolute bottom-8 text-slate-600 text-[10px] uppercase tracking-[0.3em] font-semibold">
        Exquisite Design & Intelligence
      </footer>
    </div>
  );
};

export default App;
