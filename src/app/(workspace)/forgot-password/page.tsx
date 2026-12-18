import type { Metadata } from "next";
import ForgotPasswordPage from "@/components/auth/ForgotPasswordPage";

export const metadata: Metadata = {
  title: "Forgot password",
};

export const instant = false;

export default function Page() {
  return <ForgotPasswordPage />;
}
