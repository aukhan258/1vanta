import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "@/components/marketing/LegalPage";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Draft cookie policy placeholder for 1Vanta.",
};

const sections: LegalSection[] = [
  { title: "What cookies are", content: "[Explain cookies and similar technologies in terms appropriate to the service.]" },
  { title: "Technologies we use", content: "[List only the cookies and similar technologies actually used, with their purposes and durations.]" },
  { title: "Your choices", content: "[Describe consent choices, browser controls, and how preferences can be changed.]" },
  { title: "Policy updates", content: "[Explain how changes will be announced and when the policy takes effect.]" },
  { title: "Contact", content: "[Add the approved privacy contact details.]" },
];

export default function Page() {
  return (
    <LegalPage
      title="Cookie Policy"
      intro="A placeholder explaining how cookies and similar technologies may be used on 1Vanta."
      sections={sections}
    />
  );
}
