"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";

import { Button, FieldError, Label, PasswordInput, TextInput } from "../Primitives";

interface SignInFormProps {
  onSubmit: (data: { email: string; password: string }) => void;
  isLoading?: boolean;
  serverError?: string;
}

type Field = "email" | "password";

export function SignInForm({ onSubmit, isLoading = false, serverError }: SignInFormProps) {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [form, setForm] = useState({ email: "", password: "" });

  const updateField = (name: Field, value: string) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Partial<Record<Field, string>> = {};

    if (!form.email.trim()) {
      nextErrors.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!form.password) {
      nextErrors.password = "Enter your password.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      // Wait for the error state to render before moving focus.
      requestAnimationFrame(() => document.querySelector<HTMLInputElement>("[aria-invalid='true']")?.focus());
      return;
    }

    onSubmit({ email: form.email.trim().toLowerCase(), password: form.password });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <Label htmlFor="email">Email</Label>
        <TextInput
          id="email"
          type="email"
          inputMode="email"
          icon={Mail}
          value={form.email}
          onChange={(event) => updateField("email", event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        <FieldError id="email-error">{errors.email}</FieldError>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <Label htmlFor="password">Password</Label>
          <Link href="/auth/forgot-password" className="text-[13px] font-bold text-accent-dark hover:underline hover:underline-offset-4">
            Forgot password?
          </Link>
        </div>
        <PasswordInput
          id="password"
          value={form.password}
          onChange={(event) => updateField("password", event.target.value)}
          placeholder="Enter your password"
          autoComplete="current-password"
          invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
        />
        <FieldError id="password-error">{errors.password}</FieldError>
      </div>

      {serverError && (
        <div role="alert" className="rounded-2xl border border-danger/20 bg-danger-tint px-4 py-3 text-sm leading-5 text-danger">
          {serverError}
          {/vouch/i.test(serverError) && (
            <p className="mt-2">
              <Link href="/auth/vouch-recovery" className="font-bold underline">
                Don’t have enough vouches? Click here
              </Link>
            </p>
          )}
        </div>
      )}

      <div className="pt-2">
        <Button type="submit" fullWidth loading={isLoading}>
          {isLoading ? "Signing in" : "Sign in"}
        </Button>
      </div>
    </form>
  );
}
