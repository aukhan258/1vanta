import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "@/components/marketing/LegalPage";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Draft terms and conditions placeholder for 1Vanta.",
};

const sections: LegalSection[] = [
  { title: "Who may use the service", content: "[Define eligibility and any account requirements.]" },
  { title: "Accounts and access", content: "[Set out account security, user responsibilities, and authorized team access.]" },
  { title: "Plans, fees, and billing", content: "[Add confirmed plans, prices, billing periods, taxes, and cancellation terms.]" },
  { title: "Your content", content: "[Explain ownership, permissions, and responsibilities for content users submit or publish.]" },
  { title: "Acceptable use", content: "[Describe prohibited uses and the process for reporting or addressing violations.]" },
  { title: "Availability and changes", content: "[Document service availability, maintenance, changes, and support commitments.]" },
  { title: "Termination and liability", content: "[Add reviewed termination, warranty, liability, and dispute terms.]" },
  { title: "Governing law and contact", content: "[Specify the governing law, venue, legal entity, and contact information.]" },
];

export default function Page() {
  return (
    <LegalPage
      title="Terms and Conditions"
      intro="A placeholder for the terms governing access to and use of 1Vanta."
      sections={sections}
    />
  );
}
