"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  LockKeyhole,
  Mail,
} from "lucide-react";
import Swal from "sweetalert2";
import AuthLayout from "@/components/auth/AuthLayout";
import { signIn as signInWithApi } from "@/lib/auth-api";
import { signIn as saveSession } from "@/store/usersSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export default function SignInPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { status, currentUser } = useAppSelector((state) => state.users);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (status === "ready" && currentUser) router.replace("/dashboard");
  }, [router, status, currentUser]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const currentUser = await signInWithApi({ email, password });
      dispatch(saveSession(currentUser));
      router.push("/dashboard");
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "We couldn't sign you in",
        text: error instanceof Error ? error.message : "Please try again.",
        confirmButtonText: "Close",
        customClass: { popup: "vanto-alert", confirmButton: "vanto-alert-button" },
        buttonsStyling: false,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (status === "loading" || currentUser) {
    return <div className="auth-loading" aria-label="Loading sign-in" />;
  }

  return (
    <AuthLayout>
      <div className="auth-card">
        <div className="form-heading">
          <span className="form-icon"><Fingerprint size={22} /></span>
          <span className="eyebrow">YOUR WORKSPACE AWAITS</span>
          <h2>Welcome back</h2>
          <p>Sign in to pick up right where you left off.</p>
        </div>

        <form className="signin-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Work email</label>
          <div className="input-wrap">
            <Mail size={18} aria-hidden="true" />
            <input
              autoComplete="username"
              id="email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.com"
              required
              type="email"
              value={email}
            />
          </div>

          <div className="password-label">
            <label htmlFor="password">Password</label>
            <Link className="text-button" href="/forgot-password">Forgot password?</Link>
          </div>
          <div className="input-wrap margin-bottom-md">
            <LockKeyhole size={18} aria-hidden="true" />
            <input
              autoComplete="current-password"
              id="password"
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
              type={showPassword ? "text" : "password"}
              value={password}
            />
            <button
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="password-toggle"
              onClick={() => setShowPassword((visible) => !visible)}
              type="button"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <button className="primary-button signin-button" disabled={isSubmitting} type="submit">
            <span>{isSubmitting ? "Signing you in..." : "Sign in to your account"}</span>
            <ArrowRight size={17} />
          </button>
        </form>

        <div className="auth-form-footer">
          <span>New user?</span>
          <Link href="/register">Create an account <ArrowRight size={14} /></Link>
        </div>

        <p className="auth-note">
          Account registration is open.
        </p>
      </div>
    </AuthLayout>
  );
}
