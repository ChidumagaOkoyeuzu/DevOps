// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { friendlyMessage } from "@/lib/auth-errors";
import { safeNextPath } from "@/lib/redirects";
import {
  isEmail,
  validateLogIn,
  type LogInErrors,
} from "@/lib/validation/log-in";

// Green links from the Figma frame (swap for the exact hex or theme class)
const LINK = "text-brand underline underline-offset-2";

type FieldProps = {
  id: string;
  label: string;
  type?: string;
  autoComplete: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
};

// One input with its label inside the box (it shrinks up when you type).
// It's still a real <label>, and the error stays linked for screen readers.
function Field({
  id,
  label,
  type = "text",
  autoComplete,
  value,
  error,
  onChange,
}: FieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1">
      <div className="relative">
        <input
          id={id}
          name={id}
          type={type}
          autoComplete={autoComplete}
          placeholder=" "
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="peer h-14 w-full border border-field bg-transparent px-4 pt-4 text-[15px] placeholder-transparent"
        />
        <label
          htmlFor={id}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[15px] text-muted transition-all peer-focus:top-2.5 peer-focus:translate-y-0 peer-focus:text-xs peer-[:not(:placeholder-shown)]:top-2.5 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:text-xs"
        >
          {label}
        </label>
      </div>
      {error && (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function LogInForm() {
  const searchParams = useSearchParams();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<LogInErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // stop the page reloading
    setFormError(null);

    const fieldErrors = validateLogIn({ identifier, password });
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return; // show errors, don't send

    setSubmitting(true);
    const value = identifier.trim();
    // Log in with whichever the person typed: email or username
    const { error } = isEmail(value)
      ? await authClient.signIn.email({ email: value, password, rememberMe })
      : await authClient.signIn.username({
          username: value,
          password,
          rememberMe,
        });
    setSubmitting(false);

    if (error) {
      setFormError(friendlyMessage(error));
      return;
    }
    // A full page load, not router.push: the app may have pre-loaded the next
    // page while logged out (e.g. My kitchen from the footer) and would reuse
    // that "go to log in" answer, sending people back here
    window.location.assign(safeNextPath(searchParams.get("next")));
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-10 flex flex-col gap-5"
    >
      {formError && (
        <p
          role="alert"
          className="border border-danger p-3 text-sm text-danger"
        >
          {formError}
        </p>
      )}

      <Field
        id="identifier"
        label="Email or username"
        autoComplete="username"
        value={identifier}
        error={errors.identifier}
        onChange={setIdentifier}
      />
      <Field
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        value={password}
        error={errors.password}
        onChange={setPassword}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-3 text-[15px]">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="size-5 accent-primary"
          />
          Keep me signed in
        </label>
        {/* Password reset needs email sending, a stretch goal */}
        <span
          className="text-[15px] font-semibold text-muted"
          title="Coming soon"
        >
          Forgot password? (coming soon)
        </span>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="h-15 bg-primary text-[13px] font-bold text-on-primary disabled:opacity-60"
      >
        {submitting ? "Logging in…" : "Log in"}
      </button>

      <p className="text-[15px]">
        Don&apos;t have an account?{" "}
        <Link href="/sign-up" className={`ml-1 ${LINK}`}>
          Sign up
        </Link>
      </p>
    </form>
  );
}
