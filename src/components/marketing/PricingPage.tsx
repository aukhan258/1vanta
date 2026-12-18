import { CircleHelp } from "lucide-react";
import CTASection from "@/components/marketing/CTASection";
import PricingCard from "@/components/marketing/PricingCard";
import SectionHeading from "@/components/marketing/SectionHeading";
import { plans } from "@/components/marketing/marketingData";

const planRows = ["Plan price", "Website allowance", "AI generation allowance", "Team seats", "Included feature access"];

export default function PricingPage() {
  return (
    <>
      <section className="marketing-page-hero marketing-pricing-hero">
        <div className="marketing-container marketing-page-hero-inner">
          <span className="marketing-eyebrow">SIMPLE PLAN CHOICES</span>
          <h1>Choose your next step. Details coming into focus.</h1>
          <p>Free, Silver, and Gold plans are planned. We&apos;re finalizing prices and usage limits before publishing plan commitments.</p>
        </div>
      </section>
      <section className="marketing-section marketing-pricing-page">
        <div className="marketing-container">
          <SectionHeading
            align="center"
            description="No invented quotas or surprise limits—plan details will be updated when confirmed."
            eyebrow="1VANTA PLANS"
            title="Three ways to get started."
          />
          <div className="marketing-pricing-grid">{plans.map((plan) => <PricingCard key={plan.name} plan={plan} />)}</div>
          <div className="marketing-plan-comparison">
            <div className="marketing-comparison-heading">
              <div><span className="marketing-eyebrow">PLAN COMPARISON</span><h2>What&apos;s included?</h2></div>
              <span><CircleHelp size={15} /> Final allowances will be announced before plan selection.</span>
            </div>
            <div className="marketing-comparison-table" role="table" aria-label="Plan limits to be announced">
              <div className="marketing-comparison-row marketing-comparison-row-head" role="row">
                <span role="columnheader">Plan detail</span>
                {plans.map((plan) => <span key={plan.name} role="columnheader">{plan.name}</span>)}
              </div>
              {planRows.map((row) => (
                <div className="marketing-comparison-row" key={row} role="row">
                  <strong role="rowheader">{row}</strong>
                  {plans.map((plan) => <span key={plan.name} role="cell">To be announced</span>)}
                </div>
              ))}
            </div>
          </div>
          <p className="marketing-pricing-note">Prices, site counts, AI usage, team seats, and plan-specific features are TBD.</p>
        </div>
      </section>
      <CTASection
        eyebrow="START WITH 1VANTA"
        title="Your next website starts with a clear first step."
        description="Create an account and explore the existing 1Vanta registration flow."
      />
    </>
  );
}
