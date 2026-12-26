'use client';

import { FormEvent, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { BrandLogo, Button, Input } from '@/components/atoms';
import { AlertBanner, FormField } from '@/components/molecules';
import { ApiClientError, loginUser } from '@/lib/api';
import { AUTH_STORAGE_KEY } from '@/lib/constants';

interface LoginFormProps {
  onSuccess: () => void;
}

/**
 * Organism: Authentication login form with validation and credential autofill helper.
 */
export function LoginForm({ onSuccess }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFillDemo = () => {
    setEmail('testuser@gmail.com');
    setPassword('test123');
    setErrorMessage(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    setIsSubmitting(true);

    try {
      const session = await loginUser({ email: trimmedEmail, password });
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
      onSuccess();
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Authentication failed. Please try again.');
      }
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-sm space-y-6">
      <div className="flex flex-col items-center text-center">
        <p className="text-2xl font-bold tracking-tight text-[#17212B] sm:text-3xl">
          Welcome to
        </p>
        <BrandLogo showIcon={false} size="lg" className="mt-1" />
      </div>

      <div className="space-y-4">
        <p className="text-xs text-[#64748B] sm:text-sm">
          Please enter your details to sign in to your account
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {errorMessage && (
            <AlertBanner variant="error" message={errorMessage} />
          )}

          <FormField
            htmlFor="auth-email"
            label="Email"
            labelClassName="text-xs font-semibold"
          >
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="testuser@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              className="h-11 rounded-md px-4"
            />
          </FormField>

          <FormField
            htmlFor="auth-password"
            label="Password"
            labelClassName="text-xs font-semibold"
          >
            <div className="relative">
              <Input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                className="h-11 rounded-md px-4 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-[#64748B] hover:bg-[#EEF9F0] hover:text-[#046D31]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </FormField>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleFillDemo}
              className="text-xs text-[#64748B]"
            >
              Demo user?{' '}
              <span className="font-semibold text-[#046D31] underline">
                Fill Credentials
              </span>
            </button>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-11 w-full rounded-md text-sm font-semibold"
          >
            {isSubmitting ? 'Signing in...' : 'Login'}
          </Button>
        </form>
      </div>
    </div>
  );
}
