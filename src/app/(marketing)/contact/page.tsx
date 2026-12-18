import type { Metadata } from "next";
import ContactPage from "@/components/marketing/ContactPage";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact the 1Vanta team. Public contact details are being prepared.",
};

export default function Page() {
  return <ContactPage />;
}
