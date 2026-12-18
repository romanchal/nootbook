"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import { signInWithPassword, signUpWithPassword } from "@/features/auth/actions";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isMarketplaceWalletEnabled } from "@/lib/features";

export function InteractiveNootbookLogin() {
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleGoogleSignIn() {
    setError(null);
    setSuccessMessage(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const origin =
        typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${origin}/auth/confirm`,
        },
      });
      if (oauthError) {
        if (
          oauthError.message.includes("provider is not enabled") ||
          oauthError.message.includes("Unsupported provider")
        ) {
          setError(
            "Google Sign-In is not yet configured in Supabase. Please add your Google Client ID & Secret in Supabase Auth > Providers, or sign in with Email & Password below.",
          );
        } else {
          setError(oauthError.message);
        }
        setLoading(false);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes("Failed to fetch") ||
        msg.includes("ENOTFOUND") ||
        msg.includes("ERR_NAME_NOT_RESOLVED")
      ) {
        setError(
          "Supabase project is currently PAUSED. Open https://supabase.com/dashboard and click 'Restore project'.",
        );
      } else {
        setError(msg);
      }
      setLoading(false);
    }
  }

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setLoading(true);
    try {
      const res = await signInWithPassword({ email, password });
      if (res?.error) {
        setError(res.error);
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes("NEXT_REDIRECT")) {
        throw err;
      }
      setError(err instanceof Error ? err.message : "Invalid email or password");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setLoading(true);
    try {
      const res = await signUpWithPassword({ email, password, name });
      if (res?.error) {
        if (res.error.toLowerCase().includes("already registered")) {
          setError(
            "This email is already registered. Switched to Sign in — enter your password to continue.",
          );
          setAuthMode("signin");
        } else {
          setError(res.error);
        }
      } else if (res?.message) {
        setSuccessMessage(res.message);
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes("NEXT_REDIRECT")) {
        throw err;
      }
      setError(err instanceof Error ? err.message : "Failed to create account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Top Minimal Header */}
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-glass)] backdrop-blur-[var(--surface-blur)]">
        <div className="mx-auto flex h-16 max-w-[var(--container-max)] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-inner)] bg-[var(--accent-primary)] text-[var(--accent-foreground)] font-display text-sm font-semibold">
              N
            </div>
            <div className="flex flex-col">
              <span className="font-display text-lg font-semibold tracking-tight text-[var(--text-primary)] leading-none">
                Nootbook
              </span>
              <span className="hidden sm:block text-xs text-[var(--text-secondary)] mt-0.5 leading-none">
                PBCOE Autonomous
              </span>
            </div>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to home</span>
          </Link>
        </div>
      </header>

      {/* Main Asymmetric 2-Pane Portal */}
      <main className="mx-auto flex w-full max-w-[var(--container-max)] flex-1 items-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Open Canvas Context */}
          <div className="lg:col-span-7 space-y-6">
            <p className="font-mono text-xs text-[var(--text-secondary)]">
              Priyadarshini Bhagwati College of Engineering, Nagpur
            </p>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--text-primary)] leading-[1.1] [text-wrap:balance]">
              Student and faculty workspace access
            </h1>

            <p className="max-w-[65ch] text-base text-[var(--text-secondary)] leading-relaxed [text-wrap:pretty]">
              {isMarketplaceWalletEnabled
                ? "Sign in with your college email or Google account to access department syllabi, verified Term I & II question papers, and the escrow-backed peer task marketplace."
                : "Sign in with your college email or Google account to access department syllabi, verified Term I & II question papers, bookmarks, and resource uploads."}
            </p>

            <div className="max-w-xl divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              <div className="flex items-baseline justify-between py-3.5 text-sm">
                <span className="font-medium text-[var(--text-primary)]">Academic library</span>
                <span className="text-[var(--text-secondary)]">
                  8 branches · Term I &amp; II papers
                </span>
              </div>
              {isMarketplaceWalletEnabled ? (
                <div className="flex items-baseline justify-between py-3.5 text-sm">
                  <span className="font-medium text-[var(--text-primary)]">Peer marketplace</span>
                  <span className="text-[var(--text-secondary)]">
                    Double-entry escrow protection
                  </span>
                </div>
              ) : (
                <div className="flex items-baseline justify-between py-3.5 text-sm">
                  <span className="font-medium text-[var(--text-primary)]">Study workspace</span>
                  <span className="text-[var(--text-secondary)]">
                    Bookmarks, search &amp; PDF sheets
                  </span>
                </div>
              )}
              <div className="flex items-baseline justify-between py-3.5 text-sm">
                <span className="font-medium text-[var(--text-primary)]">Governance scopes</span>
                <span className="text-[var(--text-secondary)]">
                  Student, Class, College &amp; Super admin
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Single Elevated Auth Card */}
          <div className="lg:col-span-5">
            <section className="atelier-card mx-auto w-full max-w-md p-6 sm:p-8">
              <div className="space-y-5">
                <div className="space-y-1 border-b border-[var(--border-subtle)] pb-4">
                  <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                    {authMode === "signin" ? "Sign in to your account" : "Create student account"}
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Continue with Google or your college credentials.
                  </p>
                </div>

                {/* Google OAuth */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="flex h-10 w-full items-center justify-center gap-2.5 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)] disabled:opacity-50 cursor-pointer"
                >
                  <svg width="16" height="16" className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <div className="relative flex items-center justify-center">
                  <div className="w-full border-t border-[var(--border-hairline)]" />
                  <span className="absolute bg-[var(--bg-elevated)] px-3 text-xs text-[var(--text-secondary)]">
                    or with email
                  </span>
                </div>

                {/* Mode Switcher */}
                <div className="grid grid-cols-2 gap-1 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] p-1 text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("signin");
                      setError(null);
                      setSuccessMessage(null);
                    }}
                    className={`rounded-[calc(var(--radius-inner)-2px)] py-1.5 font-medium transition-colors cursor-pointer ${
                      authMode === "signin"
                        ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-[var(--shadow-surface)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("signup");
                      setError(null);
                      setSuccessMessage(null);
                    }}
                    className={`rounded-[calc(var(--radius-inner)-2px)] py-1.5 font-medium transition-colors cursor-pointer ${
                      authMode === "signup"
                        ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-[var(--shadow-surface)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    Create account
                  </button>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-[var(--radius-inner)] border border-[var(--status-danger)] bg-[var(--bg-sunken)] p-3 text-xs text-[var(--status-danger)]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {successMessage && (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-[var(--radius-inner)] border border-[var(--status-success)] bg-[var(--bg-sunken)] p-3 text-xs text-[var(--status-success)]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{successMessage}</span>
                  </div>
                )}

                <form
                  onSubmit={authMode === "signin" ? handleSignIn : handleSignUp}
                  className="space-y-4"
                >
                  {authMode === "signup" && (
                    <div className="space-y-1.5 text-left">
                      <Label htmlFor="signupName" className="text-sm font-medium text-[var(--text-primary)]">
                        Full name
                      </Label>
                      <Input
                        id="signupName"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Rohan Sharma"
                        className="h-10 rounded-[var(--radius-inner)] border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5 text-left">
                    <Label htmlFor="loginEmail" className="text-sm font-medium text-[var(--text-primary)]">
                      College email
                    </Label>
                    <Input
                      id="loginEmail"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@pbcoe.edu"
                      className="h-10 rounded-[var(--radius-inner)] border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                    />
                  </div>

                  <div className="space-y-1.5 text-left">
                    <Label htmlFor="loginPassword" className="text-sm font-medium text-[var(--text-primary)]">
                      Password
                    </Label>
                    <Input
                      id="loginPassword"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={authMode === "signup" ? "At least 6 characters" : "Enter password"}
                      className="h-10 rounded-[var(--radius-inner)] border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary h-10 w-full rounded-[var(--radius-inner)] text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
                  >
                    {loading
                      ? authMode === "signin"
                        ? "Signing in..."
                        : "Creating account..."
                      : authMode === "signin"
                        ? "Sign in to Nootbook"
                        : "Create account"}
                  </button>
                </form>

                <p className="border-t border-[var(--border-subtle)] pt-3 text-center text-xs text-[var(--text-secondary)]">
                  {isMarketplaceWalletEnabled
                    ? "Multi-tenant academic library and peer task marketplace"
                    : "Multi-tenant academic library for PBCOE Autonomous"}
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
