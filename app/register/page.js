"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../context/AuthContext";

function RegisterForm() {
  const { user, register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/profile";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) router.replace(redirectTo);
  }, [user, router, redirectTo]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const result = register({ name, email, password });
    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.push(redirectTo);
  };

  return (
    <main className="flex min-h-[calc(100svh-80px)] items-center justify-center bg-cream px-5 py-14">
      <div className="w-full max-w-md rounded-2xl border border-forest/15 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-forest/65">
          Join Vizitorz
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-forest">
          Create your profile
        </h1>
        <p className="mt-2 text-sm text-forest/70">
          Register once to access member pages and personalize your trips.
        </p>

        {error && (
          <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-semibold text-forest">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="mt-1.5 h-11 w-full rounded-xl border border-forest/20 bg-cream/40 px-4 text-forest outline-none focus:border-forest"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-forest">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 h-11 w-full rounded-xl border border-forest/20 bg-cream/40 px-4 text-forest outline-none focus:border-forest"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-forest">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="mt-1.5 h-11 w-full rounded-xl border border-forest/20 bg-cream/40 px-4 text-forest outline-none focus:border-forest"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-semibold text-forest">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="mt-1.5 h-11 w-full rounded-xl border border-forest/20 bg-cream/40 px-4 text-forest outline-none focus:border-forest"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-leaf py-3 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white"
          >
            Register
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-forest/75">
          Already have an account?{" "}
          <Link
            href={`/login?redirect=${encodeURIComponent(redirectTo)}`}
            className="font-semibold text-forest underline decoration-leaf decoration-2 underline-offset-4"
          >
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<main className="min-h-[calc(100svh-80px)] bg-cream" />}>
      <RegisterForm />
    </Suspense>
  );
}