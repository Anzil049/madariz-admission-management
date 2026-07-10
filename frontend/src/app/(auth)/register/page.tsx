'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { registerSchema, RegisterInput } from '@/validators/auth.validator';
import { authService } from '@/services/auth.service';
import { FormField } from '@/components/forms/form-field';

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverSuccess, setServerSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'parent',
    },
  });

  const onSubmit = async (data: RegisterInput) => {
    setIsSubmitting(true);
    setServerError(null);
    setServerSuccess(null);

    try {
      const { confirmPassword, ...payload } = data;
      await authService.register(payload);
      setServerSuccess('Registration successful! Redirecting to login portal...');
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (err: any) {
      setServerError(
        err.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6/8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 border border-gray-200 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-col items-center mb-6">
            <img src="/logo.png" alt="Madariz Logo" className="h-20 w-auto object-contain mb-3" />
            <h2 className="text-center text-2xl font-black text-gray-900 tracking-tight">
              MADARIZ
            </h2>
            <span className="text-[10px] uppercase font-bold text-indigo-600 tracking-widest mt-0.5">International School, KSA</span>
          </div>
          <h3 className="text-center text-lg font-bold text-gray-700 tracking-tight">
            Create Portal Account
          </h3>
          <p className="mt-2 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
              Sign in
            </Link>
          </p>
        </div>

        {serverError && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
            <p className="text-sm text-red-700">{serverError}</p>
          </div>
        )}

        {serverSuccess && (
          <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded-md">
            <p className="text-sm text-green-700">{serverSuccess}</p>
          </div>
        )}

        <form className="mt-8 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <FormField
            label="Full Name"
            name="name"
            placeholder="John Doe"
            register={register('name')}
            error={errors.name}
          />

          <FormField
            label="Email Address"
            name="email"
            type="email"
            placeholder="parent@example.com"
            register={register('email')}
            error={errors.email}
          />

          <FormField
            label="Password"
            name="password"
            type="password"
            placeholder="••••••••"
            register={register('password')}
            error={errors.password}
          />

          <FormField
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            placeholder="••••••••"
            register={register('confirmPassword')}
            error={errors.confirmPassword}
          />

          <div>
            <button
              type="submit"
              disabled={isSubmitting || !!serverSuccess}
              className="group relative w-full flex justify-center py-2.5 px-4 border border-transparent text-sm font-semibold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:bg-indigo-400 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Registering...' : 'Register'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
