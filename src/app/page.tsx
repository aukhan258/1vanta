import type { Metadata } from "next";
import MarketingHomePage from "@/components/marketing/HomePage";
import MarketingLayout from "@/components/marketing/MarketingLayout";
import PublicWebsiteEntry from "@/components/public/PublicWebsiteEntry";

export const metadata: Metadata = {
  title: "AI Website Builder & Multi-Tenant CMS",
  description:
    "Create, manage, and publish multiple websites with AI, flexible templates, and one connected workspace.",
};

export default function Home() {
  return (
    <PublicWebsiteEntry
      marketingContent={
        <MarketingLayout>
          <MarketingHomePage />
        </MarketingLayout>
      }
    />
  );
}
