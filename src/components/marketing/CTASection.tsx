import { ArrowUpRight, Sparkles } from "lucide-react";
import MarketingButton from "@/components/marketing/MarketingButton";

export default function CTASection({
  eyebrow = "YOUR NEXT WEBSITE STARTS HERE",
  title = "Make room for a better way to build.",
  description = "Bring your ideas, your content, and your websites into one focused workspace.",
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
}) {
  return (
    <section className="marketing-cta-section">
      <div className="marketing-cta-orb marketing-cta-orb-one" aria-hidden="true" />
      <div className="marketing-cta-orb marketing-cta-orb-two" aria-hidden="true" />
      <div className="marketing-cta-content">
        <span className="marketing-eyebrow marketing-eyebrow-light"><Sparkles size={14} />{eyebrow}</span>
        <h2>{title}</h2>
        <p>{description}</p>
        <MarketingButton href="/register">
          Get started <ArrowUpRight size={17} aria-hidden="true" />
        </MarketingButton>
      </div>
    </section>
  );
}
