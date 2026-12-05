import { useState } from 'react';
import { AlertCircle, CheckCircle2, KeyRound, LoaderCircle } from 'lucide-react';
import { ApplicationTheme } from '../types';
import { setStudentPassword } from '../services/authService';
import type { UserProfile } from './AuthModal';


export interface SetPasswordPageProps {
  theme: ApplicationTheme;
  onComplete: (user: UserProfile) => void;
}

export default function SetPasswordPage({ theme, onComplete }: SetPasswordPageProps) {
  const isCad = theme === 'cad-paper';
  const token = new URLSearchParams(window.location.search).get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token) return setError('The account setup link is missing its security token.');
    if (password !== confirmation) return setError('The passwords do not match.');
    setError('');
    setIsSubmitting(true);
    try {
      onComplete(await setStudentPassword({ token, password }));
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Password setup failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={`min-h-screen pt-32 px-4 flex justify-center ${isCad ? 'cad-grid-light text-slate-900' : 'bg-[#090a0f] text-white'}`}>
      <section className={`w-full max-w-md h-fit rounded-2xl border p-7 shadow-2xl ${isCad ? 'bg-white border-slate-300' : 'bg-[#11131c] border-[#222638]'}`}>
        <div className="w-12 h-12 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-500 flex items-center justify-center"><KeyRound size={23} /></div>
        <h1 className="text-2xl font-bold mt-5">Create your password</h1>
        <p className="text-sm text-slate-500 mt-2">Finish activating your X2-iDoc student account.</p>
        <form onSubmit={submit} className="space-y-4 mt-6">
          <label className="block space-y-1"><span className="font-mono text-[10px] uppercase text-slate-500">New password</span><input type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className={`w-full px-3 py-3 rounded-lg border outline-none focus:border-purple-500 ${isCad ? 'bg-slate-50 border-slate-300' : 'bg-[#090a0f] border-[#30364b]'}`} /></label>
          <label className="block space-y-1"><span className="font-mono text-[10px] uppercase text-slate-500">Confirm password</span><input type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className={`w-full px-3 py-3 rounded-lg border outline-none focus:border-purple-500 ${isCad ? 'bg-slate-50 border-slate-300' : 'bg-[#090a0f] border-[#30364b]'}`} /></label>
          {error && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex gap-2"><AlertCircle size={15} className="shrink-0" />{error}</div>}
          <button disabled={isSubmitting} className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-60 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">{isSubmitting ? <LoaderCircle size={16} className="animate-spin" /> : <CheckCircle2 size={16} />} ACTIVATE ACCOUNT</button>
        </form>
      </section>
    </main>
  );
} 