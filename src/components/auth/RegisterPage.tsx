"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  UserRoundPlus,
} from "lucide-react";
import Swal from "sweetalert2";
import AuthLayout from "@/components/auth/AuthLayout";
import { ApiRequestError, registerAdmin } from "@/lib/auth-api";

type RegistrationField =
  | "firstName"
  | "lastName"
  | "email"
  | "password"
  | "password_confirmation";

function firstValidationError(
  errors: Record<string, string[]>,
  fields: string[],
): string | undefined {
  for (const field of fields) {
    const message = errors[field]?.[0];
    if (message) return message;
  }

  return undefined;
}

export default function RegisterPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<RegistrationField, string>>
  >({});

  function clearFieldError(field: RegistrationField) {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    const formData = new FormData(event.currentTarget);
    const firstName = String(formData.get("firstName") ?? "").trim();
    const lastName = String(formData.get("lastName") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const confirmation = String(formData.get("password_confirmation") ?? "");

    if (password !== confirmation) {
      setFieldErrors({ password_confirmation: "Passwords do not match." });
      return;
    }

    setIsSubmitting(true);
    try {
      const message = await registerAdmin({ firstName, lastName, email, password });
      await Swal.fire({
        icon: "success",
        title: "Registration received",
        text: message ?? "Your admin account has been created. You can now sign in.",
        confirmButtonText: "Go to sign in",
        customClass: { popup: "vanto-alert", confirmButton: "vanto-alert-button" },
        buttonsStyling: false,
      });
      router.push("/login");
    } catch (error) {
      if (error instanceof ApiRequestError) {
        const errors = error.validationErrors;
        const nextFieldErrors = {
          firstName: firstValidationError(errors, [
            "firstName",
            "firstname",
            "first_name",
          ]),
          lastName: firstValidationError(errors, [
            "lastName",
            "lastname",
            "last_name",
          ]),
          email: firstValidationError(errors, ["email"]),
          password: firstValidationError(errors, ["password"]),
          password_confirmation: firstValidationError(errors, [
            "password_confirmation",
            "passwordConfirmation",
          ]),
        };
        setFieldErrors(nextFieldErrors);

        if (Object.values(nextFieldErrors).some(Boolean)) return;
      }

      await Swal.fire({
        icon: "error",
        title: "Registration couldn't be completed",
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
          <span className="form-icon"><UserRoundPlus size={21} /></span>
          <span className="eyebrow">JOIN YOUR WORKSPACE</span>
          <h2>Create your account</h2>
          <p>Register to get started.</p>
        </div>

        <form className="signin-form register-form" onSubmit={handleSubmit}>
          <label htmlFor="register-first-name">First name</label>
          <div className={`input-wrap${fieldErrors.firstName ? " has-error" : ""}`}>
            <UserRound size={18} aria-hidden="true" />
            <input
              aria-describedby={fieldErrors.firstName ? "register-first-name-error" : undefined}
              aria-invalid={Boolean(fieldErrors.firstName)}
              autoComplete="given-name"
              id="register-first-name"
              maxLength={80}
              name="firstName"
              onChange={() => clearFieldError("firstName")}
              placeholder="First name"
              required
              type="text"
            />
          </div>
          {fieldErrors.firstName && (
            <p className="auth-field-error" id="register-first-name-error" role="alert">
              {fieldErrors.firstName}
            </p>
          )}

          <label htmlFor="register-last-name">Last name</label>
          <div className={`input-wrap${fieldErrors.lastName ? " has-error" : ""}`}>
            <UserRound size={18} aria-hidden="true" />
            <input
              aria-describedby={fieldErrors.lastName ? "register-last-name-error" : undefined}
              aria-invalid={Boolean(fieldErrors.lastName)}
              autoComplete="family-name"
              id="register-last-name"
              maxLength={80}
              name="lastName"
              onChange={() => clearFieldError("lastName")}
              placeholder="Last name"
              required
              type="text"
            />
          </div>
          {fieldErrors.lastName && (
            <p className="auth-field-error" id="register-last-name-error" role="alert">
              {fieldErrors.lastName}
            </p>
          )}

          <label htmlFor="register-email">Email</label>
          <div className={`input-wrap${fieldErrors.email ? " has-error" : ""}`}>
            <Mail size={18} aria-hidden="true" />
            <input
              aria-describedby={fieldErrors.email ? "register-email-error" : undefined}
              aria-invalid={Boolean(fieldErrors.email)}
              autoComplete="email"
              id="register-email"
              maxLength={160}
              name="email"
              onChange={() => clearFieldError("email")}
              placeholder="you@company.com"
              required
              type="email"
            />
          </div>
          {fieldErrors.email && (
            <p className="auth-field-error" id="register-email-error" role="alert">
              {fieldErrors.email}
            </p>
          )}

          <label htmlFor="register-password">Password</label>
          <div className={`input-wrap${fieldErrors.password ? " has-error" : ""}`}>
            <LockKeyhole size={18} aria-hidden="true" />
            <input
              aria-describedby={fieldErrors.password ? "register-password-error" : undefined}
              aria-invalid={Boolean(fieldErrors.password)}
              autoComplete="new-password"
              id="register-password"
              minLength={8}
              name="password"
              onChange={() => clearFieldError("password")}
              placeholder="At least 8 characters"
              required
              type={showPassword ? "text" : "password"}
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
          {fieldErrors.password && (
            <p className="auth-field-error" id="register-password-error" role="alert">
              {fieldErrors.password}
            </p>
          )}

          <label htmlFor="register-confirmation">Confirm password</label>
          <div className={`input-wrap margin-bottom-md${fieldErrors.password_confirmation ? " has-error" : ""}`}>
            <LockKeyhole size={18} aria-hidden="true" />
            <input
              aria-describedby={fieldErrors.password_confirmation ? "register-confirmation-error" : undefined}
              aria-invalid={Boolean(fieldErrors.password_confirmation)}
              autoComplete="new-password"
              id="register-confirmation"
              minLength={8}
              name="password_confirmation"
              onChange={() => clearFieldError("password_confirmation")}
              placeholder="Enter your password again"
              required
              type={showConfirmation ? "text" : "password"}
            />
            <button
              aria-label={showConfirmation ? "Hide password confirmation" : "Show password confirmation"}
              className="password-toggle"
              onClick={() => setShowConfirmation((visible) => !visible)}
              type="button"
            >
              {showConfirmation ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {fieldErrors.password_confirmation && (
            <p className="auth-field-error" id="register-confirmation-error" role="alert">
              {fieldErrors.password_confirmation}
            </p>
          )}

          <button className="primary-button signin-button" disabled={isSubmitting} type="submit">
            <span>{isSubmitting ? "Creating your account..." : "Create account"}</span>
            <ArrowRight size={17} />
          </button>
        </form>

        <div className="auth-form-footer">
          <span>Already have an account?</span>
          <Link href="/login">Sign in <ArrowRight size={14} /></Link>
        </div>
      </div>
    </AuthLayout>
  );
}
