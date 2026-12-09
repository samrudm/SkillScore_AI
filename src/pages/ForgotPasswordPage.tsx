import React, { useState, useEffect } from 'react';
import { Sparkles, Mail, ArrowRight, CheckCircle2, AlertCircle, ArrowLeft, Lock } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface ForgotPasswordPageProps {
  onNavigateLogin: () => void;
  initialMode?: 'request' | 'update_password';
  onRecoveryComplete?: () => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({
  onNavigateLogin,
  initialMode = 'request',
  onRecoveryComplete,
}) => {
  const [email, setEmail] = useState<string>('');
  const [step, setStep] = useState<'request' | 'sent' | 'update_password' | 'success'>(initialMode);
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    setStep(initialMode);
  }, [initialMode]);

  const validatePassword = (pass: string): string | null => {
    if (pass.length < 8) return 'Password must be at least 8 characters long.';
    if (!/[A-Z]/.test(pass)) return 'Password must contain at least one uppercase letter.';
    if (!/[a-z]/.test(pass)) return 'Password must contain at least one lowercase letter.';
    if (!/[0-9]/.test(pass)) return 'Password must contain at least one number.';
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pass))
      return 'Password must contain at least one special character.';
    return null;
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase Authentication is not configured.');
      return;
    }

    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setError('Enter your registered email address.');
      return;
    }

    setIsLoading(true);
    const { error: resetErr } = await supabase.auth.resetPasswordForEmail(trimmed, {
      redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
    });
    setIsLoading(false);

    if (resetErr) {
      setError(resetErr.message);
      return;
    }

    setStep('sent');
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase Authentication is not configured.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const passErr = validatePassword(newPassword);
    if (passErr) {
      setError(passErr);
      return;
    }

    setIsLoading(true);
    const { error: updErr } = await supabase.auth.updateUser({ password: newPassword });
    setIsLoading(false);

    if (updErr) {
      setError(updErr.message);
      return;
    }

    setStep('success');
    onRecoveryComplete?.();
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-mono relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(6,182,212,0.18),rgba(255,255,255,0))]"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10">
        <button
          type="button"
          onClick={onNavigateLogin}
          className="inline-flex items-center space-x-2 text-xs font-bold text-slate-400 hover:text-cyan-400 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Sign In</span>
        </button>

        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-slate-950 mx-auto shadow-[0_0_20px_rgba(6,182,212,0.4)] mb-3">
          <Sparkles className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight">
          {step === 'request'
            ? 'Reset Your Password'
            : step === 'sent'
            ? 'Check Your Email'
            : step === 'update_password'
            ? 'Set New Password'
            : 'Password Updated'}
        </h2>
        <p className="mt-1 text-xs text-cyan-400/80">
          Supabase Auth Password Recovery • SkillScore AI
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="cyber-glass py-8 px-6 shadow-[0_0_40px_rgba(6,182,212,0.15)] rounded-3xl border border-cyan-500/30 sm:px-10 space-y-6">
          {error && (
            <div className="p-3 bg-rose-950/60 border border-rose-500/40 rounded-xl text-xs text-rose-300 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 'request' && (
            <form onSubmit={handleRequestReset} className="space-y-4 text-xs">
              <p className="text-slate-300 leading-relaxed">
                Enter your registered account email address. Supabase Authentication will send a secure password recovery link to your inbox.
              </p>

              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-300 mb-1">
                  Account Email Address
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
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-cyan-200 placeholder:text-slate-600 focus:ring-1 focus:ring-cyan-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center space-x-2 py-2.5 px-4 rounded-xl font-bold text-slate-950 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all disabled:opacity-50"
              >
                <span>{isLoading ? 'SENDING RECOVERY EMAIL...' : 'Send Recovery Link'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {step === 'sent' && (
            <div className="text-center space-y-4 py-2 text-xs">
              <div className="w-12 h-12 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/40 mx-auto flex items-center justify-center">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Recovery Email Sent</h3>
              <p className="text-slate-300 leading-relaxed">
                If an account exists for <strong className="text-cyan-300">{email}</strong>, Supabase has sent a password reset link. Click the link in your email to return here and set a new password.
              </p>
              <button
                type="button"
                onClick={onNavigateLogin}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-slate-950 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400"
              >
                Return to Sign In
              </button>
            </div>
          )}

          {step === 'update_password' && (
            <form onSubmit={handleUpdatePassword} className="space-y-4 text-xs">
              <p className="text-slate-300 leading-relaxed">
                Enter your new strong password below to complete Supabase Auth recovery.
              </p>

              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-300 mb-1">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 chars, A-Z, a-z, 0-9, symbol"
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-cyan-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-300 mb-1">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700/80 rounded-lg text-cyan-200"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center space-x-2 py-2.5 px-4 rounded-xl font-bold text-slate-950 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 disabled:opacity-50"
              >
                <span>{isLoading ? 'UPDATING PASSWORD...' : 'Update Password'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {step === 'success' && (
            <div className="text-center space-y-4 py-2 text-xs">
              <div className="w-12 h-12 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/40 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-white">Password Updated Successfully</h3>
              <p className="text-slate-300 leading-relaxed">
                Your Supabase Auth password has been updated. You can now sign in with your new credentials.
              </p>
              <button
                type="button"
                onClick={onNavigateLogin}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-slate-950 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400"
              >
                Proceed to Sign In
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
