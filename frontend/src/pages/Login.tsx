import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Field';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';
import { AuthLayout } from './AuthLayout';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(email, password);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? (user.role === 'ADMIN' ? '/admin' : '/explore'), { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not log in. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <p className="text-xs font-bold uppercase tracking-wider text-brand">Your Eventora account</p>
      <h1 className="mt-2 text-4xl font-extrabold">Welcome back.</h1>
      <p className="mt-2 text-muted">Log in to find your plans and pick up where you left off.</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
        <Input label="Email address" type="email" autoComplete="email" placeholder="alex@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input label="Password" type="password" autoComplete="current-password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && (
          <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Log in
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        New to Eventora?{' '}
        <Link to="/register" className="font-semibold text-brand hover:underline">
          Create an account
        </Link>
      </p>
      <div className="mt-8 rounded-xl border border-dashed border-line p-4 text-sm text-muted">
        <p className="font-semibold text-ink">Demo accounts</p>
        <p className="mt-1">Attendee: alex@eventora.dev / Alex@12345</p>
        <p>Admin: admin@eventora.dev / Admin@12345</p>
      </div>
    </AuthLayout>
  );
}
