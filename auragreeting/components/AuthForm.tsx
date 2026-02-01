
import React, { useState } from 'react';
import { signInEmailPassword, signUpEmailPassword } from '../services/firebaseService';

interface AuthFormProps {
  onError: (msg: string) => void;
}

const AuthForm: React.FC<AuthFormProps> = ({ onError }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    onError('');
    
    try {
      // First attempt: Try to sign in the user
      try {
        await signInEmailPassword(email, password);
      } catch (signInErr: any) {
        // If the user doesn't exist, attempt to sign them up automatically
        if (signInErr.code === 'auth/user-not-found' || signInErr.code === 'auth/invalid-credential') {
          // Note: Some Firebase configs return 'invalid-credential' for both wrong pass and user not found
          // We attempt a sign-up. If it was just a wrong password for an existing user, 
          // signUp will fail with 'email-already-in-use', confirming the user exists but the pass was wrong.
          try {
            await signUpEmailPassword(email, password);
          } catch (signUpErr: any) {
            // Handle cases where sign-up fails (e.g., email exists but pass was wrong, or weak pass)
            if (signUpErr.code === 'auth/email-already-in-use') {
              throw new Error("auth/wrong-password"); // Re-map to wrong password if email exists
            }
            throw signUpErr;
          }
        } else {
          throw signInErr;
        }
      }
    } catch (err: any) {
      const message = err.message === 'auth/wrong-password' || err.code === 'auth/wrong-password'
        ? "Incorrect password for this account." 
        : err.code === 'auth/invalid-email'
        ? "Please enter a valid email address."
        : err.code === 'auth/weak-password'
        ? "Password should be at least 6 characters."
        : "Authentication failed. Please check your connection.";
      onError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2 text-left">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="celestial@example.com"
            required
            className="w-full px-6 py-4 bg-slate-800/40 border border-slate-700/50 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all backdrop-blur-sm"
          />
        </div>
        
        <div className="space-y-2 text-left">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-400 ml-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full px-6 py-4 bg-slate-800/40 border border-slate-700/50 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all backdrop-blur-sm"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-2xl shadow-xl shadow-indigo-500/10 transition-all disabled:opacity-50 active:scale-[0.98]"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Verifying...
            </span>
          ) : "Enter the Cosmos"}
        </button>
      </form>

      <p className="text-center text-[10px] text-slate-500 uppercase tracking-widest leading-relaxed">
        If you don't have an account, one will be created <br /> automatically for your journey.
      </p>
    </div>
  );
};

export default AuthForm;
