import type { Metadata } from "next";
import PricingPage from "@/components/marketing/PricingPage";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Compare planned Free, Silver, and Gold 1Vanta plans. Pricing and usage limits will be announced when finalized.",
};

export default function Page() {
  return <PricingPage />;
}
