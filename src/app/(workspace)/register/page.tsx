import type { Metadata } from "next";
import RegisterPage from "@/components/auth/RegisterPage";

export const metadata: Metadata = {
  title: "Create an admin account",
};

export const instant = false;

export default function Page() {
  return <RegisterPage />;
}
