"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, KeyRound, Loader2, LogIn, UserPlus, X } from "lucide-react";
import type { PublicWorkshopState, UserProgressBundle } from "@/lib/workshopRepo";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: "student" | "presenter";
}

interface AuthModalProps {
  open: boolean;
  dbConfigured: boolean;
  onClose: () => void;
  onSuccess: (payload: {
    user: AuthUser;
    workshop: PublicWorkshopState;
    progress: UserProgressBundle;
  }) => void;
}

type AuthTab = "login" | "signup" | "forgot";

export default function AuthModal({
  open,
  dbConfigured,
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [tab, setTab] = useState<AuthTab>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [recoveryPin, setRecoveryPin] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!open) return null;

  const resetMessages = () => {
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);

    try {
      if (tab === "login") {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Login failed.");
          return;
        }
        onSuccess(data);
        onClose();
      } else if (tab === "signup") {
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, recoveryPin }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Signup failed.");
          return;
        }
        onSuccess(data);
        onClose();
      } else {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, recoveryPin, newPassword }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Could not reset password.");
          return;
        }
        setNotice(data.message || "Password updated! Please log in.");
        setPassword("");
        setNewPassword("");
        setTab("login");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#181818] p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5">
          <div className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
            System Design Workshop
          </div>
          <h2 className="mt-1 text-2xl font-extrabold text-white">
            {tab === "login"
              ? "Welcome back"
              : tab === "signup"
                ? "Create your student pass"
                : "Reset your password"}
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            {tab === "login"
              ? "Log in to restore your unlocked episodes and quiz scores."
              : tab === "signup"
                ? "Quick signup (no email OTP) so your progress stays saved."
                : "Use the Recovery PIN or secret word you set at signup."}
          </p>
        </div>

        {!dbConfigured && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              <strong>DATABASE_URL</strong> is not configured yet. Add your Neon PostgreSQL
              connection string in <code className="font-mono">.env.local</code> to enable
              accounts and progress saving.
            </span>
          </div>
        )}

        {/* 3-Tab Switcher */}
        <div className="mb-5 grid grid-cols-3 gap-1.5 rounded-lg bg-[#111111] p-1">
          <button
            type="button"
            onClick={() => {
              setTab("login");
              resetMessages();
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition ${
              tab === "login"
                ? "bg-[#E50914] text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("signup");
              resetMessages();
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition ${
              tab === "signup"
                ? "bg-[#E50914] text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("forgot");
              resetMessages();
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition ${
              tab === "forgot"
                ? "bg-[#E50914] text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            Forgot
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#46D369]" />
            <span>{notice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {tab === "signup" && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Ayesha Khan"
                className="w-full rounded-lg border border-white/15 bg-[#121212] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#E50914] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-white/15 bg-[#121212] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#E50914] focus:outline-none"
            />
          </div>

          {tab !== "forgot" && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-lg border border-white/15 bg-[#121212] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#E50914] focus:outline-none"
              />
            </div>
          )}

          {(tab === "signup" || tab === "forgot") && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                {tab === "signup"
                  ? "Recovery PIN or Secret Word (for password reset, no OTP)"
                  : "Your Recovery PIN or Secret Word"}
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={recoveryPin}
                onChange={(e) => setRecoveryPin(e.target.value)}
                placeholder="e.g., 4829 or blue-tiger"
                className="w-full rounded-lg border border-white/15 bg-[#121212] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#E50914] focus:outline-none"
              />
            </div>
          )}

          {tab === "forgot" && (
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-lg border border-white/15 bg-[#121212] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#E50914] focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E50914] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#f6121d] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {tab === "login"
              ? "Log In & Enter Workshop"
              : tab === "signup"
                ? "Create Account & Start"
                : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
