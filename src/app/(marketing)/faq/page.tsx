import type { Metadata } from "next";
import FAQPage from "@/components/marketing/FAQPage";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers about the 1Vanta AI website builder, features, plans, and usage limits.",
};

export default function Page() {
  return <FAQPage />;
}
