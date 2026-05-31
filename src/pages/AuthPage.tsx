import { FormEvent, useState } from 'react';
import { useAuth } from '../store/AuthContext';

type AuthMode = 'signin' | 'signup';

interface PasswordFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  autoComplete: string;
  onChange: (value: string) => void;
}

function EyeIcon({ hidden }: { hidden: boolean }) {
  if (hidden) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 3l18 18" />
        <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
        <path d="M9.9 5.1A9.7 9.7 0 0 1 12 4.9c5.3 0 8.7 4.6 9.7 6.1a1.8 1.8 0 0 1 0 2c-.4.7-1.3 1.8-2.5 2.9" />
        <path d="M6.1 6.5C4.3 7.8 3 9.6 2.3 11a1.8 1.8 0 0 0 0 2C3.3 14.6 6.7 19.1 12 19.1c1.5 0 2.8-.3 4-.9" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.3 11a1.8 1.8 0 0 0 0 2C3.3 14.6 6.7 19.1 12 19.1s8.7-4.5 9.7-6.1a1.8 1.8 0 0 0 0-2C20.7 9.4 17.3 4.9 12 4.9S3.3 9.4 2.3 11Z" />
      <path d="M12 15a3 3 0 1 0 0-6a3 3 0 0 0 0 6Z" />
    </svg>
  );
}

function PasswordField({ label, value, placeholder, autoComplete, onChange }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="field-label">
      {label}

      <div className="password-field">
        <input
          value={value}
          type={visible ? 'text' : 'password'}
          placeholder={placeholder || '••••••••'}
          autoComplete={autoComplete}
          onChange={(event) => onChange(event.target.value)}
        />

        <button
          className="password-toggle"
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        >
          <EyeIcon hidden={!visible} />
        </button>
      </div>
    </label>
  );
}

export function AuthPage() {
  const { signIn, signUp } = useAuth();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const logoSrc = `${import.meta.env.BASE_URL}latte-logo.png`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setSubmitting(true);

    if (mode === 'signin') {
      const result = await signIn({ identifier, password });

      if (!result.ok) {
        setMessage({ type: 'error', text: result.message || 'Failed to sign in.' });
        setSubmitting(false);
        return;
      }

      setSubmitting(false);
      return;
    }

    if (password !== confirmPassword) {
      setMessage({ type: 'error', text: 'Password confirmation does not match.' });
      setSubmitting(false);
      return;
    }

    const result = await signUp({ email, username, password });

    if (!result.ok) {
      setMessage({ type: 'error', text: result.message || 'Failed to create account.' });
      setSubmitting(false);
      return;
    }

    setMessage({
      type: 'success',
      text: result.message || 'Account created successfully.'
    });

    setSubmitting(false);
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setMessage(null);
    setIdentifier('');
    setEmail('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <span className="auth-logo">
            <img src={logoSrc} alt="" />
          </span>

          <div>
            <h1>Latte</h1>
            <p>Track money. Stay calm.</p>
          </div>
        </div>

        <div className="auth-heading">
          <p className="eyebrow">{mode === 'signin' ? 'Welcome back' : 'Create account'}</p>
          <h2>{mode === 'signin' ? 'Sign in to your wallet' : 'Start your calm finance space'}</h2>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === 'signin' ? 'active' : ''}
            onClick={() => switchMode('signin')}
          >
            Sign In
          </button>

          <button
            type="button"
            className={mode === 'signup' ? 'active' : ''}
            onClick={() => switchMode('signup')}
          >
            Sign Up
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'signin' ? (
            <label className="field-label">
              Email or username
              <input
                value={identifier}
                placeholder="example@email.com or dewa17"
                autoComplete="username"
                onChange={(event) => setIdentifier(event.target.value)}
              />
            </label>
          ) : (
            <>
              <label className="field-label">
                Email
                <input
                  value={email}
                  type="email"
                  placeholder="example@email.com"
                  autoComplete="email"
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>

              <label className="field-label">
                Username
                <input
                  value={username}
                  placeholder="dewa17"
                  autoComplete="username"
                  onChange={(event) => setUsername(event.target.value)}
                />
              </label>
            </>
          )}

          <PasswordField
            label="Password"
            value={password}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            onChange={setPassword}
          />

          {mode === 'signup' ? (
            <PasswordField
              label="Confirm password"
              value={confirmPassword}
              autoComplete="new-password"
              onChange={setConfirmPassword}
            />
          ) : null}

          {message ? (
            <div className={message.type === 'success' ? 'auth-message success' : 'auth-message error'}>
              {message.text}
            </div>
          ) : null}

          <button className="primary-button full" type="submit" disabled={submitting}>
            {submitting ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footnote">
          Google login and cloud sync will be added after email/password login is stable.
        </p>
      </section>
    </main>
  );
}