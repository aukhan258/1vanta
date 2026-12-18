import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "@/components/marketing/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Draft privacy policy placeholder for 1Vanta.",
};

const sections: LegalSection[] = [
  { title: "Who we are", content: "[Add the legal entity name, address, and privacy contact before publication.]" },
  { title: "Information we handle", content: "[Describe account, website, support, and any analytics information actually collected by the service.]" },
  { title: "How information is used", content: "[Document each actual purpose and the applicable legal basis, where required.]" },
  { title: "Sharing and service providers", content: "[List the approved processors, service providers, and any relevant data transfers.]" },
  { title: "Retention and security", content: "[Specify retention periods and accurately describe the security practices in place.]" },
  { title: "Your choices and rights", content: "[Describe applicable privacy rights, how to exercise them, and response timelines.]" },
  { title: "Contact", content: "[Add the privacy contact email and any required supervisory authority details.]" },
];

export default function Page() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="A placeholder for the policy describing how 1Vanta handles personal information."
      sections={sections}
    />
  );
}
