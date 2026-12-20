import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, Mail, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { isSupabaseConfigured } from "../supabaseClient";
import AuthShell from "../components/auth/AuthShell";

export default function LoginPage() {
  const { signIn, signInWithGoogle, resendVerificationEmail } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendStatus, setResendStatus] = useState("");

  const redirectPath = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResendStatus("");
    setNeedsVerification(false);

    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setSubmitting(true);
    const { data, error: signInError } = await signIn({ email, password });
    setSubmitting(false);

    if (signInError) {
      const msg = signInError.message || "Invalid email or password.";
      if (msg.toLowerCase().includes("email not confirmed")) {
        setNeedsVerification(true);
        setError(
          "Your email is not verified yet. Please check your inbox for the verification link."
        );
      } else {
        setError(msg);
      }
      return;
    }

    if (data?.session) {
      navigate(redirectPath, { replace: true });
    }
  };

  const handleResend = async () => {
    if (!email.trim()) return;
    setResendStatus("");
    const { error: resendErr } = await resendVerificationEmail(email);
    if (resendErr) {
      setError(resendErr.message || "Could not resend verification email.");
    } else {
      setResendStatus(`Verification email resent to ${email.trim()}.`);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access your GrindMap workspace"
    >
      {!isSupabaseConfigured && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-600 dark:text-amber-400">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Supabase is not configured for this build. Add{" "}
            <strong>REACT_APP_SUPABASE_URL</strong> and{" "}
            <strong>REACT_APP_SUPABASE_ANON_KEY</strong> in Vercel Environment
            Variables and redeploy.
          </span>
        </div>
      )}

      {error && (
        <div className="mb-4 space-y-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-400">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          {needsVerification && (
            <button
              type="button"
              onClick={handleResend}
              className="inline-flex items-center gap-1.5 font-semibold text-violet-600 hover:underline dark:text-violet-400"
            >
              <Mail className="h-3.5 w-3.5" />
              Resend verification email
            </button>
          )}
        </div>
      )}

      {resendStatus && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-teal-500/30 bg-teal-500/10 p-3 text-xs text-teal-600 dark:text-teal-400">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{resendStatus}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-zinc-300"
          >
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="text-xs font-medium text-slate-700 dark:text-zinc-300"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-violet-600 hover:underline dark:text-violet-400"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-2.5 rounded p-1 text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500 dark:text-zinc-400">
        Don&apos;t have an account?{" "}
        <Link
          to="/signup"
          className="font-semibold text-violet-600 hover:underline dark:text-violet-400"
        >
          Create account
        </Link>
      </p>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200 dark:bg-zinc-800" />
        <span className="text-[11px] text-slate-400 dark:text-zinc-500">OR</span>
        <div className="h-px flex-1 bg-slate-200 dark:bg-zinc-800" />
      </div>

      <button
        type="button"
        onClick={async () => {
          setError("");
          const { error: oauthErr } = await signInWithGoogle();
          if (oauthErr) setError(oauthErr.message);
        }}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        Continue with Google
      </button>
    </AuthShell>
  );
}
