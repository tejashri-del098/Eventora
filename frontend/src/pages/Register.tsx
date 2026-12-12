import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Field';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';
import { AuthLayout } from './AuthLayout';

type Errors = Partial<Record<'name' | 'email' | 'password' | 'form', string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Client-side checks mirror the API's rules so people get instant feedback. */
export function validateRegistration(values: { name: string; email: string; password: string }): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = 'Enter your name.';
  if (!EMAIL.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (values.password.length < 8) errors.password = 'Use at least 8 characters.';
  return errors;
}

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const set = (field: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined, form: undefined }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validateRegistration(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await register(values.name.trim(), values.email.trim(), values.password);
      navigate('/explore', { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.code === 'EMAIL_TAKEN') setErrors({ email: 'An account with this email already exists.' });
      else if (err instanceof ApiError) setErrors({ form: err.message, email: err.fieldError('email'), password: err.fieldError('password'), name: err.fieldError('name') });
      else setErrors({ form: 'Could not create your account. Check your connection and try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <p className="text-xs font-bold uppercase tracking-wider text-brand">Your Eventora account</p>
      <h1 className="mt-2 text-4xl font-extrabold">Make more plans.</h1>
      <p className="mt-2 text-muted">Save favorites, book tickets, and keep every event in one place.</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
        <Input label="Full name" autoComplete="name" placeholder="Alex Morgan" value={values.name} onChange={set('name')} error={errors.name} />
        <Input label="Email address" type="email" autoComplete="email" placeholder="alex@example.com" value={values.email} onChange={set('email')} error={errors.email} />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="Create a password"
          value={values.password}
          onChange={set('password')}
          error={errors.password}
          hint="Use at least 8 characters."
        />
        {errors.form && (
          <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
            {errors.form}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Create account
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Already a member?{' '}
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
