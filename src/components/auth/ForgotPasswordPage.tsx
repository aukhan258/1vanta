"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  ShieldCheck,
} from "lucide-react";
import Swal from "sweetalert2";
import AuthLayout from "@/components/auth/AuthLayout";
import { requestPasswordReset } from "@/lib/auth-api";

export default function ForgotPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    setIsSubmitting(true);

    try {
      const message = await requestPasswordReset(email);
      await Swal.fire({
        icon: "success",
        title: "Check your inbox",
        text: message ?? "If an account exists for this email, you'll receive password reset instructions shortly.",
        confirmButtonText: "Done",
        customClass: { popup: "vanto-alert", confirmButton: "vanto-alert-button" },
        buttonsStyling: false,
      });
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Reset request couldn't be sent",
        text: error instanceof Error ? error.message : "Please try again.",
        confirmButtonText: "Close",
        customClass: { popup: "vanto-alert", confirmButton: "vanto-alert-button" },
        buttonsStyling: false,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="auth-card">
        <div className="form-heading">
          <span className="form-icon"><ShieldCheck size={21} /></span>
          <span className="eyebrow">ACCOUNT RECOVERY</span>
          <h2>Forgot your password?</h2>
          <p>No worries. Enter your work email and we&apos;ll send reset instructions.</p>
        </div>

        <form className="signin-form" onSubmit={handleSubmit}>
          <label htmlFor="reset-email">Work email</label>
          <div className="input-wrap margin-bottom-md">
            <Mail size={18} aria-hidden="true" />
            <input
              autoComplete="email"
              id="reset-email"
              name="email"
              placeholder="you@company.com"
              required
              type="email"
            />
          </div>
          <button className="primary-button signin-button" disabled={isSubmitting} type="submit">
            <span>{isSubmitting ? "Sending instructions..." : "Send reset instructions"}</span>
            <ArrowRight size={17} />
          </button>
        </form>

        <p className="auth-note auth-recovery-note">
          For your security, we won&apos;t reveal whether an email address has an account.
        </p>
        <Link className="auth-back-link" href="/login"><ArrowLeft size={14} /> Back to sign in</Link>
      </div>
    </AuthLayout>
  );
}
