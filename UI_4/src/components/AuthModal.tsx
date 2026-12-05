import { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Building2, CheckCircle2, LoaderCircle, Lock, Mail, User, X } from 'lucide-react';
import logoSvg from '../x2-idoc.svg';
import { loginStudent, registerStudent } from '../services/authService';
import { ApplicationTheme } from '../types';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  organization: string;
  readinessScore: number;
  completedMissions: string[];
}

interface AuthModalProps {
  theme: ApplicationTheme;
  isOpen: boolean;
  initialMode?: 'login' | 'signup';
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
}

export default function AuthModal({ theme, isOpen, initialMode = 'login', onClose, onLoginSuccess }: AuthModalProps) {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationResult, setRegistrationResult] = useState<{ message: string; previewSetupUrl?: string } | null>(null);

  useEffect(() => {
    setAuthMode(initialMode);
    setError('');
    setRegistrationResult(null);
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      if (authMode === 'login') {
        const user = await loginStudent({ email, password });
        onLoginSuccess(user);
        setPassword('');
        onClose();
      } else {
        setRegistrationResult(await registerStudent({ name, email, organization }));
      }
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setError('');
    setRegistrationResult(null);
  };
  const isCad = theme === 'cad-paper';
  const inputClass = `w-full pl-9 pr-3 py-2.5 border rounded-lg font-mono text-xs focus:outline-none focus:border-purple-500 transition-colors ${
    isCad
      ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
      : 'bg-[#11131c] border-[#222638] text-white placeholder:text-slate-500'
  }`;
  const labelClass = `font-mono text-[10px] uppercase ${isCad ? 'text-slate-600' : 'text-slate-400'}`;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md p-4 animate-fade-in ${isCad ? 'bg-slate-950/35' : 'bg-black/80'}`}>
      <div className={`w-full max-w-md border rounded-2xl shadow-2xl overflow-hidden ${isCad ? 'bg-white border-slate-200 text-slate-800' : 'bg-[#0c0e17] border-[#222638] text-slate-200'}`}>
        <div className={`p-6 border-b flex items-center justify-between ${isCad ? 'bg-white border-slate-200' : 'bg-[#11131c] border-[#222638]'}`}>
          <div className="flex items-center gap-3">
            <div className="w-[72px] h-11 rounded-xl bg-white border border-purple-200 shadow-sm overflow-hidden flex items-center justify-center shrink-0">
              <img src={logoSvg} alt="X2-iDoc" className="w-full h-full object-contain scale-[1.9]" />
            </div>
            <span className={`font-mono text-xs font-bold uppercase tracking-widest border-l pl-3 ${isCad ? 'text-purple-700 border-slate-300' : 'text-purple-400 border-slate-700'}`}>{authMode === 'login' ? 'Student sign in' : 'Create student account'}</span>
          </div>
          <button type="button" onClick={onClose} className={`p-1.5 rounded-lg cursor-pointer transition-colors ${isCad ? 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900' : 'bg-[#222638] text-slate-400 hover:text-white'}`} aria-label="Close authentication dialog"><X size={16} /></button>
        </div>

        {registrationResult ? (
          <div className="p-6 space-y-4 text-center">
            <CheckCircle2 size={38} className="mx-auto text-emerald-400" />
            <h2 className={`text-xl font-bold ${isCad ? 'text-slate-900' : 'text-white'}`}>Check your email</h2>
            <p className={`text-sm leading-relaxed ${isCad ? 'text-slate-600' : 'text-slate-400'}`}>{registrationResult.message}</p>
            {registrationResult.previewSetupUrl && <a href={registrationResult.previewSetupUrl} className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl border font-mono text-xs font-bold ${isCad ? 'bg-amber-50 border-amber-300 text-amber-800' : 'bg-amber-500/10 border-amber-500/30 text-amber-300'}`}>OPEN LOCAL SETUP LINK <ArrowRight size={14} /></a>}
            <button type="button" onClick={() => switchMode('login')} className="block mx-auto text-purple-600 font-mono text-xs font-bold hover:underline cursor-pointer">RETURN TO SIGN IN</button>
          </div>
        ) : <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {authMode === 'signup' && <>
            <label className="block space-y-1"><span className={labelClass}>Full name</span><span className="relative block"><User size={14} className="absolute left-3 top-3 text-slate-500" /><input type="text" required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your full name" className={inputClass} /></span></label>
            <label className="block space-y-1"><span className={labelClass}>College / university</span><span className="relative block"><Building2 size={14} className="absolute left-3 top-3 text-slate-500" /><input type="text" required minLength={2} maxLength={160} autoComplete="organization" value={organization} onChange={(event) => setOrganization(event.target.value)} placeholder="Your institution" className={inputClass} /></span></label>
          </>}
          <label className="block space-y-1"><span className={labelClass}>Student email address</span><span className="relative block"><Mail size={14} className="absolute left-3 top-3 text-slate-500" /><input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="student@university.edu" className={inputClass} /></span></label>
          {authMode === 'login' && <label className="block space-y-1"><span className={labelClass}>Password</span><span className="relative block"><Lock size={14} className="absolute left-3 top-3 text-slate-500" /><input type="password" required minLength={8} maxLength={128} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" className={inputClass} /></span></label>}
          {error && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2" role="alert"><AlertCircle size={15} className="shrink-0 mt-0.5" /><span>{error}</span></div>}
          <button type="submit" disabled={isSubmitting} className="w-full py-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-60 disabled:cursor-wait text-white font-mono text-xs font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer">
            {isSubmitting ? <LoaderCircle size={15} className="animate-spin" /> : <ArrowRight size={14} />}
            <span>{isSubmitting ? 'Connecting...' : authMode === 'login' ? 'Sign in to dashboard' : 'Register student account'}</span>
          </button>
        </form>}

        {!registrationResult && <div className={`px-6 pb-5 text-center font-mono text-xs ${isCad ? 'text-slate-500' : 'text-slate-400'}`}>
          {authMode === 'login' ? <>Don&apos;t have a student account? <button type="button" onClick={() => switchMode('signup')} className="text-purple-600 font-bold hover:underline cursor-pointer">Sign up</button></> : <>Already have a student account? <button type="button" onClick={() => switchMode('login')} className="text-purple-600 font-bold hover:underline cursor-pointer">Sign in</button></>}
        </div>}
      </div>
    </div>
  );
}
