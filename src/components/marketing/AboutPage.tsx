import { ArrowRight, Compass, Layers, Sparkles } from "lucide-react";
import CTASection from "@/components/marketing/CTASection";
import FeatureSection from "@/components/marketing/FeatureSection";
import MarketingButton from "@/components/marketing/MarketingButton";

const principles = [
  { icon: Layers, title: "One connected system", text: "Keep website building and multi-site management together instead of spread across disconnected tools." },
  { icon: Sparkles, title: "A thoughtful use of AI", text: "Use AI assistance to move from a starting idea toward a structured website workflow." },
  { icon: Compass, title: "Built for what comes next", text: "Create room for templates, custom code, collaboration, and a growing web presence." },
];

export default function AboutPage() {
  return (
    <>
      <section className="marketing-page-hero marketing-about-hero">
        <div className="marketing-container marketing-page-hero-inner">
          <span className="marketing-eyebrow">ABOUT 1VANTA</span>
          <h1>A more considered way to build for the web.</h1>
          <p>1Vanta is a multi-tenant AI website builder CMS for creating, managing, and publishing websites without relying on traditional plugin stacks.</p>
          <MarketingButton href="/features" variant="secondary">Explore the platform <ArrowRight size={16} /></MarketingButton>
        </div>
      </section>
      <FeatureSection
        className="marketing-about-principles"
        description="We believe the tools behind a website should help teams focus on what they want to make."
        eyebrow="OUR VISION"
        title="Make website work feel connected again."
      >
        <div className="marketing-principle-grid">
          {principles.map(({ icon: Icon, title, text }, index) => (
            <article className="marketing-principle-card" key={title}>
              <span className="marketing-principle-number">0{index + 1}</span>
              <span className="marketing-feature-icon"><Icon size={20} /></span>
              <h3>{title}</h3><p>{text}</p>
            </article>
          ))}
        </div>
      </FeatureSection>
      <section className="marketing-about-mission">
        <div className="marketing-container marketing-about-mission-inner">
          <span className="marketing-eyebrow marketing-eyebrow-light">OUR MISSION</span>
          <h2>Give every team a clear, capable home for its websites.</h2>
          <p>From a first landing page to a portfolio of sites, 1Vanta brings the tools, content, and people closer together.</p>
        </div>
      </section>
      <CTASection
        eyebrow="BUILD WITH 1VANTA"
        title="Bring your next idea into focus."
        description="Start with the existing 1Vanta registration flow and explore the workspace."
      />
    </>
  );
}
