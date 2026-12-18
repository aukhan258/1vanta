import type { Metadata } from "next";
import UsersPage from "@/components/dashboard/UsersPage";

export const metadata: Metadata = {
  title: "People",
};

export const instant = false;

export default function Page() {
  return <UsersPage />;
}
