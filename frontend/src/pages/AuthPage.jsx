import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest, setToken } from '../api/client';

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

function normalizeIndianPhone(value) {
  let cleaned = value.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+91')) {
    cleaned = cleaned.slice(3);
  } else if (cleaned.startsWith('91') && cleaned.length === 12) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.startsWith('0') && cleaned.length === 11) {
    cleaned = cleaned.slice(1);
  }
  return INDIAN_MOBILE_REGEX.test(cleaned) ? cleaned : null;
}

export default function AuthPage({ initialMode = 'login', onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get('redirect');
  const ticketsParam = searchParams.get('tickets');

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setSuccess('');
  }, [initialMode]);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setSuccess('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    setError('');
    setSuccess('');

    if (mode === 'register') {
      const normalizedPhone = normalizeIndianPhone(phone);
      if (!normalizedPhone) {
        setError(
          'Please enter a valid 10-digit Indian mobile number (starting with 6–9).'
        );
        return;
      }

      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      setLoading(true);
      try {
        await apiRequest('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: normalizedPhone,
            password,
          }),
        });
        setSuccess('Account created! Please sign in.');
        setMode('login');
        setPassword('');
        setConfirmPassword('');
      } catch (err) {
        setError(err.message || 'Registration failed. Please try again.');
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      setToken(data.token);
      onAuthSuccess(data.user);

      if (redirectPath) {
        const target = ticketsParam
          ? `${redirectPath}?tickets=${ticketsParam}`
          : redirectPath;
        navigate(target, { replace: true });
      } else if (data.user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#00BCD4] focus:outline-none dark:border-slate-700 dark:bg-[#0B0F17] dark:text-slate-100';

  return (
    <div className="mx-auto w-full max-w-md py-4 sm:py-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A26] sm:p-6">
        <h1 className="text-xl font-bold text-[#0F172A] dark:text-slate-100">
          {mode === 'login' ? 'Sign In to TicketSetu' : 'Create Your Account'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {redirectPath
            ? 'Sign in to complete your ticket booking.'
            : 'Access your bookings or manage events.'}
        </p>

        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mt-4 flex gap-2 border-b border-slate-200 pb-3 dark:border-slate-800"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            disabled={loading}
            onClick={() => switchMode('login')}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition disabled:opacity-60 ${
              mode === 'login'
                ? 'bg-[#1C2B3A] text-white dark:bg-[#00BCD4] dark:text-[#0B0F17]'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            disabled={loading}
            onClick={() => switchMode('register')}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition disabled:opacity-60 ${
              mode === 'register'
                ? 'bg-[#1C2B3A] text-white dark:bg-[#00BCD4] dark:text-[#0B0F17]'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        )}
        {success && (
          <div
            role="status"
            className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-[#4CAF50] dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-phone"
                  className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Phone Number
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  inputMode="numeric"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                  placeholder="10-digit Indian mobile (e.g. 9876543210)"
                />
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="••••••••"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label
                htmlFor="auth-confirm-password"
                className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Confirm Password
              </label>
              <input
                id="auth-confirm-password"
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClass}
                placeholder="••••••••"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#00BCD4] py-2.5 text-sm font-semibold text-white transition hover:bg-[#00acc1] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? mode === 'register'
                ? 'Creating account...'
                : 'Signing in...'
              : mode === 'register'
                ? 'Create Account'
                : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <Link
            to="/"
            className="text-xs text-slate-500 hover:underline dark:text-slate-400"
          >
            Back to Events
          </Link>
        </div>
      </div>
    </div>
  );
}
