import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Lock, LogIn, Mail, ShieldCheck } from 'lucide-react';
import { LOGO_SRC } from '../../components/ui/Brand';
import { useOASIS } from '../../context/OASISContext';
import { demoCredentials, PORTAL_EMAIL_DOMAIN } from '../../data/mockData';
import { cn } from '../../lib/format';
import { Link, navigate } from '../../lib/router';
import { Tooltip } from '../../components/ui/Tooltip';

const STAFF_DEMOS = [
  { role: 'admin', label: 'Administrator' },
  { role: 'registrar', label: 'Registrar' },
  { role: 'accounting', label: 'Accounting' },
] as const;

export function LoginPage() {
  const { login, pushToast, signInStaff } = useOASIS();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const normalized = email.trim().toLowerCase();
    if (!normalized || !password) {
      setError('Please enter your student email and password.');
      return;
    }
    if (!normalized.endsWith(PORTAL_EMAIL_DOMAIN)) {
      setError(`Only ${PORTAL_EMAIL_DOMAIN} accounts can access this portal.`);
      return;
    }
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      if (login(normalized, password)) navigate('/portal');
      else setError('Incorrect email or password. Please try again.');
    }, 700);
  };

  const requestHelp = () =>
    pushToast({ tone: 'info', title: 'Help request', message: 'Visit the Registrar’s Office or email oactech1953@gmail.com for account recovery.' });

  return (
    <div className="relative min-h-screen overflow-hidden bg-primary">
      {/* Accent line + soft glow */}
      <div className="absolute inset-x-0 top-0 h-0.5 bg-accent" />
      <div className="pointer-events-none absolute top-[33%] left-1/2 h-[600px] w-[700px] -translate-x-1/2 rounded-full bg-[rgba(26,92,173,0.15)] blur-[64px]" />

      <div className="relative mx-auto max-w-[1280px] px-4 pt-5 sm:px-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm leading-5 text-white/50 hover:text-white/80">
          <ArrowLeft className="size-[13px]" /> Home
        </Link>
      </div>

      <div className="relative flex min-h-[calc(100vh-44px)] flex-col items-center justify-center px-4 py-12">
        {/* Brand */}
        <div className="flex flex-col items-center pb-6">
          <div className="mb-4 grid size-20 place-items-center rounded-full border-2 border-white/20 bg-white/10 p-0.5 shadow-lg">
            <img src={LOGO_SRC} alt="Orson Aerospace College and Technology seal" className="size-16 rounded-full bg-white object-contain" />
          </div>
          <h1 className="font-display text-2xl leading-8 font-semibold tracking-[-0.6px] text-white">My OASIS</h1>
          <p className="pt-1 text-xs leading-4 tracking-[0.3px] text-white/50">Student Portal</p>
        </div>

        {/* Card */}
        <div className="w-full max-w-[384px] overflow-hidden rounded-2xl bg-white shadow-2xl">
          <div className="px-8 pt-8 pb-6">
            <h2 className="text-center font-display text-xl leading-7 font-semibold text-primary">Welcome, OACTI!</h2>
            <p className="pt-1 text-center text-xs leading-[19.5px] text-muted-foreground">Sign in with your official OASIS student email</p>

            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 pt-7">
              {error && (
                <div role="alert" className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  <AlertCircle className="mt-px size-3.5 shrink-0" /> {error}
                </div>
              )}

              <div>
                <label htmlFor="login-email" className="block text-[10px] leading-[15px] font-bold tracking-[1px] text-primary uppercase">
                  Student Email
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute top-[14px] left-3 size-3.5 text-muted-foreground" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={`yourname${PORTAL_EMAIL_DOMAIN}`}
                    className="h-[42px] w-full rounded-md border border-primary/15 pr-[13px] pl-[37px] text-sm text-primary placeholder:text-muted-foreground/40 focus:border-link focus:ring-3 focus:ring-link/15 focus:outline-none"
                  />
                </div>
                <p className="pt-1.5 text-[10px] leading-[15px] text-muted-foreground/60">
                  Only <span className="font-medium text-muted-foreground">{PORTAL_EMAIL_DOMAIN.slice(1)}</span> accounts can access this portal.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className="text-[10px] leading-[15px] font-bold tracking-[1px] text-primary uppercase">
                    Password
                  </label>
                  <button type="button" onClick={() => pushToast({ tone: 'info', title: 'Password reset', message: `A reset link would be sent to your ${PORTAL_EMAIL_DOMAIN.slice(1)} inbox.` })} className="text-[10px] leading-[15px] text-link hover:underline">
                    Forgot password?
                  </button>
                </div>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute top-[14px] left-3 size-3.5 text-muted-foreground" />
                  <input
                    id="login-password"
                    type={show ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="h-[42px] w-full rounded-md border border-primary/15 pr-[41px] pl-[37px] text-sm text-primary placeholder:text-muted-foreground/40 focus:border-link focus:ring-3 focus:ring-link/15 focus:outline-none"
                  />
                  <Tooltip content={show ? 'Hide password' : 'Show password'} labelOnly>
                    <button type="button" onClick={() => setShow((s) => !s)} className="absolute top-[14px] right-3 text-muted-foreground hover:text-primary" aria-label={show ? 'Hide password' : 'Show password'}>
                      {show ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                    </button>
                  </Tooltip>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={cn('mt-1 flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3 text-sm leading-5 font-bold text-white transition-colors hover:bg-navy-900', loading && 'opacity-80')}
              >
                {loading ? <Loader2 className="size-[15px] animate-spin" /> : <LogIn className="size-[15px]" />}
                Sign In to OASIS
              </button>
            </form>

            <p className="pt-5 text-center text-[11px] leading-[17.875px] text-muted-foreground">
              Can’t access your account?{' '}
              <button type="button" onClick={requestHelp} className="font-medium text-link hover:underline">Request help here</button>
            </p>
          </div>

          <div className="flex gap-2.5 border-t border-primary/[0.06] bg-[#f8fafd] px-8 pt-[17px] pb-4">
            <ShieldCheck className="mt-0.5 size-[13px] shrink-0 text-muted-foreground/70" />
            <p className="text-[10px] leading-[16.25px] text-muted-foreground/70">
              By signing in, you consent to the collection and processing of your personal data in accordance with{' '}
              <span className="font-bold text-muted-foreground">Republic Act No. 10173</span> (Data Privacy Act of 2012).{' '}
              <span className="text-link">Privacy Policy</span>
            </p>
          </div>
        </div>

        <p className="pt-8 text-center text-[10px] leading-[15px] tracking-[1px] text-white/25">OASIS — Orson Aerospace College and Technology, Inc.</p>
        <p className="pt-1 text-center text-[9px] leading-[13.5px] tracking-[0.9px] text-white/20 uppercase">Student Information System · ver 1.0.0</p>

        {/* Prototype-only helper (not part of the Figma frame) */}
        <button
          type="button"
          onClick={() => { setEmail(demoCredentials.email); setPassword(demoCredentials.password); setError(''); }}
          className="mt-6 rounded-full border border-white/10 px-3 py-1 text-[10px] text-white/40 hover:border-white/25 hover:text-white/70"
        >
          Prototype: fill demo account ({demoCredentials.email})
        </button>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-[10px] text-white/30">
          Staff panels:
          {STAFF_DEMOS.map((s) => (
            <button
              key={s.role}
              type="button"
              onClick={() => { signInStaff(s.role); navigate(`/${s.role}`); }}
              className="rounded-full border border-white/10 px-3 py-1 text-white/40 hover:border-white/25 hover:text-white/70"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
