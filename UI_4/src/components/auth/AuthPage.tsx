
import { useEffect, useState, type FormEvent } from 'react';

import {
  ArrowRight,
  Atom,
  Box,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  Layers3,
  LockKeyhole,
  Mail,
  Orbit,
  ShieldCheck,
  Sparkles,
  UserRound,
  Building2,
  LoaderCircle,
  AlertCircle,
  ScanLine,
  Wrench,
} from 'lucide-react';

import logoSvg from '../../x2-idoc.svg';
import {
  loginStudent,
  registerStudent,
} from '../../services/authService';

import type { ApplicationTheme } from '../../types';
import type { UserProfile } from '../AuthModal';

import './AuthPage.css';

interface AuthPageProps {
  theme: ApplicationTheme;
  initialMode: 'login' | 'signup';
  onModeChange: (mode: 'login' | 'signup') => void;
  onLoginSuccess: (user: UserProfile) => void;
  onBackToHome: () => void;
}

type AuthMode = 'login' | 'signup';

function AuthPage({
  theme,
  initialMode,
  onModeChange,
  onLoginSuccess,
  onBackToHome,
}: AuthPageProps) {
  const [authMode, setAuthMode] = useState<AuthMode>(initialMode);

  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [registrationResult, setRegistrationResult] = useState<{
    message: string;
    previewSetupUrl?: string;
  } | null>(null);

  const isDark = theme === 'dark-tactical';
  const isSignup = authMode === 'signup';

  useEffect(() => {
    setAuthMode(initialMode);
    setError('');
    setRegistrationResult(null);
  }, [initialMode]);

  const switchMode = (mode: AuthMode) => {
    setAuthMode(mode);
    setError('');
    setRegistrationResult(null);
    setPassword('');
    onModeChange(mode);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) return;

    setError('');
    setIsSubmitting(true);

    try {
      if (authMode === 'login') {
        const user = await loginStudent({
          email: email.trim(),
          password,
        });

        setPassword('');
        onLoginSuccess(user);
      } else {
        const result = await registerStudent({
          name: name.trim(),
          email: email.trim(),
          organization: organization.trim(),
        });

        setRegistrationResult({
          message: result.message,
          previewSetupUrl: result.previewSetupUrl,
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main
      className={`x2-auth-page ${isDark ? 'is-tactical' : 'is-cad'}`}
      data-theme={theme}
    >
      {/* Background */}
      <div className="auth-background" aria-hidden="true">
        <div className="auth-background-grid" />
        <div className="auth-background-glow auth-glow-one" />
        <div className="auth-background-glow auth-glow-two" />
        <div className="auth-background-glow auth-glow-three" />
      </div>

      {/* Header */}
      <header className="x2-auth-header">
        <div className="x2-auth-header-inner">
          <button
            type="button"
            className="x2-auth-logo"
            onClick={onBackToHome}
            aria-label="Back to home"
          >
            <img src={logoSvg} className="x2-logo" alt="X2-iDoc" />
          </button>


        </div>
      </header>

      {/* Main */}
      <section className="x2-auth-main">

        {/* Left visual section */}
        <section className="auth-visual-section">

          <div className="auth-visual-heading">
            <div className="auth-eyebrow">
              <Sparkles size={14} />
              <span>ADVANCED TECHNOLOGY LABORATORY</span>
            </div>

            <h1>
              Engineering
              <br />
              <span>made immersive.</span>
            </h1>

            <p>
              Discover a smarter way to learn technical documentation
              through interactive engineering content and augmented reality.
            </p>
          </div>

          {/* Engineering 3D illustration */}
          <div className="auth-3d-stage">
            <div className="auth-stage-aura" />

            <div className="auth-orbit auth-orbit-outer">
              <span className="orbit-node orbit-node-one" />
              <span className="orbit-node orbit-node-two" />
            </div>

            <div className="auth-orbit auth-orbit-middle">
              <span className="orbit-node orbit-node-three" />
            </div>

            <div className="auth-orbit auth-orbit-inner" />

            {/* Mechanical assembly */}
            <div className="auth-engine-core">
              <div className="engine-shadow" />

              <div className="engine-platform engine-platform-bottom" />
              <div className="engine-platform engine-platform-middle" />
              <div className="engine-platform engine-platform-top" />

              <div className="engine-shaft">
                <div className="engine-shaft-inner" />
              </div>

              <div className="engine-gear gear-large">
                <div className="gear-center"><div /></div>
                {Array.from({ length: 8 }, (_, index) => (
                  <span
                    className={`gear-tooth tooth-${index + 1}`}
                    key={index}
                  />
                ))}
              </div>

              <div className="engine-gear gear-small">
                <div className="gear-center"><div /></div>
              </div>

              <div className="engine-ring">
                <div className="engine-ring-inner" />
              </div>

              <div className="engine-component component-left" />
              <div className="engine-component component-right" />
              <div className="engine-component component-top" />

              <div className="engine-core-light" />
            </div>

            {/* Documentation panel */}
            <div className="auth-floating-card auth-doc-card">
              <div className="floating-card-top">
                <span className="floating-card-icon purple">
                  <FileText size={16} />
                </span>
                <span className="floating-card-label">01 / DOCUMENTATION</span>
                <span className="floating-card-live" />
              </div>

              <div className="doc-blueprint">
                <div className="doc-blueprint-shape">
                  <span /><span /><span />
                </div>
                <div className="doc-blueprint-lines">
                  <i /><i /><i /><i />
                </div>
              </div>

              <div className="floating-card-caption">
                <strong>Engineering blueprints</strong>
                <small>TECHNICAL KNOWLEDGE</small>
              </div>
            </div>

            {/* AR panel */}
            <div className="auth-floating-card auth-ar-card">
              <div className="floating-card-top">
                <span className="floating-card-icon pink">
                  <ScanLine size={16} />
                </span>
                <span className="floating-card-label">02 / AUGMENTED REALITY</span>
              </div>

              <div className="ar-scan-visual">
                <div className="ar-scan-ring">
                  <div className="ar-scan-object">
                    <Box size={30} strokeWidth={1.2} />
                  </div>
                </div>
                <span className="ar-scan-line" />
              </div>

              <div className="floating-card-caption">
                <strong>Explore in 3D space</strong>
                <small>INTERACTIVE EXPERIENCE</small>
              </div>
            </div>

            {/* Learning progress */}
            <div className="auth-floating-card auth-progress-card">
              <div className="progress-card-heading">
                <span className="floating-card-icon blue">
                  <GraduationCap size={16} />
                </span>
                <span>03 / LEARNING PATH</span>
              </div>

              <div className="progress-card-value">
                <strong>04</strong>
                <span>/ 06 STAGES</span>
              </div>

              <div className="progress-track">
                <span />
              </div>

              <div className="progress-card-bottom">
                <CheckCircle2 size={12} />
                <span>Skills in progress</span>
              </div>
            </div>

            {/* Technical tools */}
            <div className="auth-tool-orb auth-tool-one">
              <Wrench size={19} />
            </div>

            <div className="auth-tool-orb auth-tool-two">
              <Cpu size={20} />
            </div>

            <div className="auth-tool-orb auth-tool-three">
              <Layers3 size={19} />
            </div>

            <div className="auth-stage-label">
              <span className="stage-label-line" />
              <span>FIG. 01 — ENGINEERING LEARNING SYSTEM</span>
            </div>
          </div>

          {/* Platform features */}
          <div className="auth-visual-bottom">
            <div className="visual-feature">
              <span className="visual-feature-icon">
                <Atom size={17} />
              </span>
              <span>
                <strong>Understand</strong>
                <small>Technical concepts</small>
              </span>
            </div>

            <div className="visual-feature-divider" />

            <div className="visual-feature">
              <span className="visual-feature-icon">
                <Orbit size={17} />
              </span>
              <span>
                <strong>Visualize</strong>
                <small>Immersive AR models</small>
              </span>
            </div>

            <div className="visual-feature-divider" />

            <div className="visual-feature">
              <span className="visual-feature-icon">
                <ShieldCheck size={17} />
              </span>
              <span>
                <strong>Progress</strong>
                <small>Structured learning</small>
              </span>
            </div>
          </div>
        </section>

        {/* Authentication */}
        <section className="auth-form-section">
          <div className="auth-form-decoration auth-form-decoration-one" />
          <div className="auth-form-decoration auth-form-decoration-two" />

          <div className="auth-form-shell">

            <div className="auth-form-topline">
              <span className="auth-form-step">
                <span className="auth-form-step-dot" />
                SECURE ACCESS PORTAL
              </span>
              <span className="auth-form-version">X2 / 01.0</span>
            </div>

            {registrationResult ? (
              <div className="auth-success-state">
                <div className="auth-success-icon">
                  <CheckCircle2 size={34} />
                </div>

                <div className="auth-form-eyebrow">
                  REGISTRATION COMPLETE
                </div>

                <h2>
                  You're one step
                  <br />
                  <span>closer to discovery.</span>
                </h2>

                <p>{registrationResult.message}</p>

                {registrationResult.previewSetupUrl && (
                  <a
                    className="auth-setup-link"
                    href={registrationResult.previewSetupUrl}
                  >
                    Continue account setup
                    <ArrowRight size={16} />
                  </a>
                )}

                <button
                  type="button"
                  className="auth-submit-button"
                  onClick={() => switchMode('login')}
                >
                  <span>Return to sign in</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            ) : (
              <>
                <div className="auth-form-heading">
                  <div className="auth-form-eyebrow">
                    {isSignup ? 'CREATE YOUR ACCESS' : 'WELCOME BACK'}
                  </div>

                  <h2>
                    {isSignup ? (
                      <>
                        Begin your
                        <br />
                        <span>next discovery.</span>
                      </>
                    ) : (
                      <>
                        Enter the
                        <br />
                        <span>experience.</span>
                      </>
                    )}
                  </h2>

                  <p>
                    {isSignup
                      ? 'Create your X2-iDoc account and start exploring a new dimension of engineering.'
                      : 'Sign in to continue your engineering journey and pick up where you left off.'}
                  </p>
                </div>

                <div className="auth-mode-switch">
                  <button
                    type="button"
                    className={!isSignup ? 'active' : ''}
                    onClick={() => switchMode('login')}
                  >
                    Sign in
                  </button>

                  <button
                    type="button"
                    className={isSignup ? 'active' : ''}
                    onClick={() => switchMode('signup')}
                  >
                    Create account
                  </button>

                  <span
                    className={`auth-mode-indicator ${
                      isSignup ? 'indicator-signup' : ''
                    }`}
                  />
                </div>

                {error && (
                  <div className="auth-message auth-error" role="alert">
                    <AlertCircle size={17} />
                    <span>{error}</span>
                  </div>
                )}

                <form className="auth-form" onSubmit={handleSubmit}>
                  {isSignup && (
                    <>
                      <label className="auth-field">
                        <span className="auth-field-label">FULL NAME</span>
                        <span className="auth-input-wrap">
                          <UserRound size={17} />
                          <input
                            type="text"
                            name="name"
                            placeholder="Enter your full name"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            autoComplete="name"
                            required
                          />
                        </span>
                      </label>

                      <label className="auth-field">
                        <span className="auth-field-label">
                          ORGANIZATION / INSTITUTION
                        </span>
                        <span className="auth-input-wrap">
                          <Building2 size={17} />
                          <input
                            type="text"
                            name="organization"
                            placeholder="Enter your institution"
                            value={organization}
                            onChange={(event) =>
                              setOrganization(event.target.value)
                            }
                            autoComplete="organization"
                            required
                          />
                        </span>
                      </label>
                    </>
                  )}

                  <label className="auth-field">
                    <span className="auth-field-label">EMAIL ADDRESS</span>
                    <span className="auth-input-wrap">
                      <Mail size={17} />
                      <input
                        type="email"
                        name="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        autoComplete="email"
                        required
                      />
                    </span>
                  </label>

                  {!isSignup && (
                    <label className="auth-field">
                      <span className="auth-field-label">PASSWORD</span>
                      <span className="auth-input-wrap">
                        <LockKeyhole size={17} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          placeholder="Enter your password"
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          autoComplete="current-password"
                          required
                        />

                        <button
                          type="button"
                          className="auth-password-toggle"
                          onClick={() => setShowPassword((value) => !value)}
                          aria-label={
                            showPassword ? 'Hide password' : 'Show password'
                          }
                        >
                          {showPassword ? (
                            <EyeOff size={17} />
                          ) : (
                            <Eye size={17} />
                          )}
                        </button>
                      </span>
                    </label>
                  )}

                  <button
                    type="submit"
                    className="auth-submit-button"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <LoaderCircle className="auth-spinner" size={19} />
                        <span>
                          {isSignup ? 'Creating account...' : 'Signing in...'}
                        </span>
                      </>
                    ) : (
                      <>
                        <span>
                          {isSignup ? 'Create my account' : 'Enter X2-iDoc'}
                        </span>
                        <ArrowRight size={19} />
                      </>
                    )}
                  </button>
                </form>

                <div className="auth-form-footer">
                  <span className="auth-footer-shield">
                    <ShieldCheck size={15} />
                  </span>
                  <span>
                    Secure access to your
                    <strong> engineering workspace</strong>
                  </span>
                </div>

                <div className="auth-switch-copy">
                  {isSignup ? (
                    <>
                      Already have an account?
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                      >
                        Sign in
                        <ChevronRight size={14} />
                      </button>
                    </>
                  ) : (
                    <>
                      New to X2-iDoc?
                      <button
                        type="button"
                        onClick={() => switchMode('signup')}
                      >
                        Create an account
                        <ChevronRight size={14} />
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="auth-form-bottom">
            <span>© {new Date().getFullYear()} X2-iDoc</span>
            <span className="auth-bottom-separator" />
            <span>ADVANCED TECHNOLOGY LABORATORY</span>
          </div>
        </section>
      </section>
    </main>
  );
}

export default AuthPage;
