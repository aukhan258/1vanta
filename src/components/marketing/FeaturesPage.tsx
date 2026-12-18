import { ArrowRight, Sparkles } from "lucide-react";
import CTASection from "@/components/marketing/CTASection";
import FeatureCard from "@/components/marketing/FeatureCard";
import MarketingButton from "@/components/marketing/MarketingButton";
import SectionHeading from "@/components/marketing/SectionHeading";
import { features } from "@/components/marketing/marketingData";

export default function FeaturesPage() {
  return (
    <>
      <section className="marketing-page-hero">
        <div className="marketing-container marketing-page-hero-inner">
          <span className="marketing-eyebrow"><Sparkles size={14} /> THE 1VANTA PLATFORM</span>
          <h1>One toolkit for your whole web presence.</h1>
          <p>Build with AI, shape every page, and manage multiple websites through a CMS designed to keep the work connected.</p>
          <MarketingButton href="/register">Get started <ArrowRight size={16} /></MarketingButton>
        </div>
      </section>
      <section className="marketing-section marketing-features-page">
        <div className="marketing-container">
          <SectionHeading
            align="center"
            description="Explore the capabilities planned for creating and managing modern websites in one place."
            eyebrow="FEATURES"
            title="Tools for the entire website lifecycle."
          />
          <div className="marketing-feature-grid marketing-feature-grid-three">
            {features.map((feature, index) => <FeatureCard {...feature} index={index} key={feature.title} />)}
          </div>
        </div>
      </section>
      <CTASection
        eyebrow="READY TO BUILD?"
        title="Give your next website a stronger start."
        description="Create an account to begin exploring the 1Vanta workspace."
      />
    </>
  );
}
