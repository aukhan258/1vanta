import { ArrowRight, Check } from "lucide-react";
import MarketingButton from "@/components/marketing/MarketingButton";

export type MarketingPlan = {
  name: "Free" | "Silver" | "Gold";
  description: string;
  featured?: boolean;
  details: string[];
};

export default function PricingCard({ plan }: { plan: MarketingPlan }) {
  return (
    <article className={`marketing-pricing-card${plan.featured ? " marketing-pricing-card-featured" : ""}`}>
      {plan.featured && <span className="marketing-plan-badge">A popular place to start</span>}
      <div className="marketing-plan-heading">
        <span className="marketing-plan-name">{plan.name}</span>
        <p>{plan.description}</p>
      </div>
      <div className="marketing-plan-price">
        <strong>Price to be announced</strong>
        <span>Final pricing and usage limits are being confirmed.</span>
      </div>
      <ul className="marketing-plan-details">
        {plan.details.map((detail) => (
          <li key={detail}><Check size={16} aria-hidden="true" />{detail}</li>
        ))}
      </ul>
      <MarketingButton
        className="marketing-plan-button"
        href="/register"
        variant={plan.featured ? "primary" : "secondary"}
      >
        Get started <ArrowRight size={16} aria-hidden="true" />
      </MarketingButton>
    </article>
  );
}
