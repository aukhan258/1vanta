import { ArrowRight } from "lucide-react";
import CTASection from "@/components/marketing/CTASection";
import FAQList from "@/components/marketing/FAQList";
import MarketingButton from "@/components/marketing/MarketingButton";
import SectionHeading from "@/components/marketing/SectionHeading";
import { faqItems } from "@/components/marketing/marketingData";

export default function FAQPage() {
  return (
    <>
      <section className="marketing-page-hero marketing-faq-hero">
        <div className="marketing-container marketing-page-hero-inner">
          <span className="marketing-eyebrow">FREQUENTLY ASKED QUESTIONS</span>
          <h1>Clear answers for your next website.</h1>
          <p>Learn about the 1Vanta platform, its planned capabilities, and what is still being finalized.</p>
          <MarketingButton href="/contact" variant="text">Still have a question? Contact us <ArrowRight size={16} /></MarketingButton>
        </div>
      </section>
      <section className="marketing-section marketing-faq-page">
        <div className="marketing-container marketing-faq-page-grid">
          <div className="marketing-faq-sidebar">
            <SectionHeading
              align="left"
              description="Product capabilities and plan details can change before launch."
              eyebrow="HELP CENTER"
              title="The essentials."
            />
            <MarketingButton href="/features" variant="secondary">Browse features <ArrowRight size={16} /></MarketingButton>
          </div>
          <FAQList items={faqItems} />
        </div>
      </section>
      <CTASection
        eyebrow="READY TO EXPLORE?"
        title="Start with the 1Vanta workspace."
        description="Create an account to explore the existing product experience."
      />
    </>
  );
}
