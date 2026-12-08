import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';

interface LoginPageProps {
  onNavigateRegister: () => void;
  onNavigateLanding: () => void;
  onNavigateForgotPassword: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigateRegister,
  onNavigateLanding,
  onNavigateForgotPassword,
}) => {
  const { login } = useAuth();
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const result = await login(email, password);
    setIsLoading(false);

    if (!result.success) {
      setError(result.error || 'Authentication failed. Please verify credentials.');
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-mono relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(6,182,212,0.18),rgba(255,255,255,0))]"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10">
        <button
          type="button"
          onClick={onNavigateLanding}
          className="inline-flex items-center space-x-2 text-xs font-bold text-slate-400 hover:text-cyan-400 mb-6 transition-colors"
        >
          <span>← RETURN TO TELEMETRY OVERVIEW</span>
        </button>

        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-slate-950 mx-auto shadow-[0_0_20px_rgba(6,182,212,0.4)] mb-3">
          <Sparkles className="w-7 h-7 font-bold" />
        </div>
        <h2 className="text-2xl font-black text-slate-100 tracking-tight">
          AUTHENTICATE TO SKILLSCORE.AI
        </h2>
        <p className="mt-1 text-xs text-cyan-400/80">
          P.E.S. College of Engineering, Mandya • Security Deck
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="cyber-glass py-8 px-6 shadow-[0_0_40px_rgba(6,182,212,0.15)] rounded-3xl border border-cyan-500/30 sm:px-10 space-y-6 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-500"></div>

          {error && (
            <div className="p-3 bg-rose-950/60 border border-rose-500/40 rounded-xl text-xs text-rose-300 flex items-center space-x-2 font-mono">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4 font-mono" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1">
                Institutional Email Address
              </label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@pesce.ac.in"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-950 border border-slate-700/80 rounded-lg text-cyan-200 placeholder:text-slate-600 focus:ring-1 focus:ring-cyan-400 focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Password
                </label>
                <button
                  type="button"
                  onClick={onNavigateForgotPassword}
                  className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-950 border border-slate-700/80 rounded-lg text-cyan-200 placeholder:text-slate-600 focus:ring-1 focus:ring-cyan-400 focus:border-cyan-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all shadow-[0_0_20px_rgba(6,182,212,0.35)] disabled:opacity-50"
            >
              <span>{isLoading ? 'AUTHENTICATING CONSOLE...' : 'ENTER SECURE CONSOLE'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-[11px] text-cyan-200/90 text-center space-y-1">
            <div>
              <strong className="text-cyan-300">Faculty &amp; HOD:</strong> sign in with credentials issued by the Administrator.
            </div>
            <div>
              <strong className="text-cyan-300">Students:</strong> sign in with credentials issued by your Department HOD.
            </div>
          </div>

          <div className="text-center text-xs text-slate-400 font-mono">
            Administrator setup?{' '}
            <button
              type="button"
              onClick={onNavigateRegister}
              className="font-bold text-cyan-400 hover:text-cyan-300"
            >
              Register Admin credentials
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

