import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Globe,
  Layers,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";
import CTASection from "@/components/marketing/CTASection";
import FAQList from "@/components/marketing/FAQList";
import FeatureCard from "@/components/marketing/FeatureCard";
import FeatureSection from "@/components/marketing/FeatureSection";
import MarketingButton from "@/components/marketing/MarketingButton";
import PricingCard from "@/components/marketing/PricingCard";
import SectionHeading from "@/components/marketing/SectionHeading";
import TestimonialCard from "@/components/marketing/TestimonialCard";
import { faqItems, features, plans } from "@/components/marketing/marketingData";

function ProductPreview() {
  return (
    <div className="marketing-product-preview" aria-label="Illustration of the 1Vanta website workspace">
      <div className="marketing-preview-window">
        <div className="marketing-preview-chrome">
          <span /><span /><span />
          <div className="marketing-preview-address">studio.1vanta.com / site / home</div>
          <span className="marketing-preview-avatar">A</span>
        </div>
        <div className="marketing-preview-app">
          <aside className="marketing-preview-sidebar">
            <div className="marketing-preview-mini-brand"><span>1</span> vanta</div>
            <small>WORKSPACE</small>
            <div className="marketing-preview-side-item"><Globe size={14} /> Websites</div>
            <div className="marketing-preview-side-item is-active"><LayoutDashboard size={14} /> Site builder</div>
            <div className="marketing-preview-side-item"><Layers size={14} /> Pages &amp; sections</div>
            <div className="marketing-preview-side-item"><Code2 size={14} /> Custom code</div>
            <div className="marketing-preview-sidebar-foot"><span /> All changes saved</div>
          </aside>
          <div className="marketing-preview-editor">
            <div className="marketing-preview-toolbar">
              <span>Home page <span className="marketing-preview-chevron">⌄</span></span>
              <span className="marketing-preview-toolbar-actions">Preview <b>Publish <ArrowUpRight size={12} /></b></span>
            </div>
            <div className="marketing-preview-site">
              <div className="marketing-preview-site-nav">
                <span className="marketing-preview-site-mark">N</span>
                <span className="marketing-preview-site-links">About&nbsp;&nbsp; Services&nbsp;&nbsp; Journal</span>
                <span className="marketing-preview-site-contact">Let&apos;s talk <ArrowRight size={11} /></span>
              </div>
              <div className="marketing-preview-site-hero">
                <div>
                  <span className="marketing-preview-kicker">A STUDIO FOR WHAT&apos;S NEXT</span>
                  <strong>Make space<br />for good ideas.</strong>
                  <span className="marketing-preview-line" />
                  <span className="marketing-preview-link">Discover our work <ArrowRight size={11} /></span>
                </div>
                <div className="marketing-preview-art" aria-hidden="true">
                  <div className="marketing-preview-art-circle" />
                  <div className="marketing-preview-art-block" />
                  <div className="marketing-preview-art-orbit" />
                </div>
              </div>
              <div className="marketing-preview-floating"><Sparkles size={14} /> Built with 1Vanta AI</div>
            </div>
          </div>
        </div>
      </div>
      <div className="marketing-preview-caption"><span /> One workspace. Many possibilities.</div>
    </div>
  );
}

export default function MarketingHomePage() {
  return (
    <>
      <section className="marketing-hero">
        <div className="marketing-container marketing-hero-grid">
          <div className="marketing-hero-copy">
            <span className="marketing-eyebrow"><span className="marketing-eyebrow-dot" /> THE AI WEBSITE WORKSPACE</span>
            <h1>Build a better web presence. <em>Without the plugin pile.</em></h1>
            <p>
              Create, manage, and publish every website from one multi-tenant,
              AI-powered CMS designed to keep your work in one clear place.
            </p>
            <div className="marketing-hero-actions">
              <MarketingButton href="/register">Get started <ArrowUpRight size={17} aria-hidden="true" /></MarketingButton>
              <MarketingButton href="/features" variant="text">Explore the platform <ArrowRight size={16} aria-hidden="true" /></MarketingButton>
            </div>
            <div className="marketing-hero-assurance">
              <span><Check size={14} /> One connected workspace</span>
              <span><Check size={14} /> Built for multiple websites</span>
            </div>
          </div>
          <ProductPreview />
        </div>
        <a className="marketing-scroll-cue" href="#platform"><span>Discover 1Vanta</span><ArrowDown size={14} /></a>
      </section>

      <section className="marketing-trust-strip" aria-label="Platform capabilities">
        <div className="marketing-container marketing-trust-inner">
          <span>ONE PLACE FOR</span>
          <strong><Sparkles size={16} /> AI-assisted building</strong>
          <strong><Globe size={16} /> Multi-site management</strong>
          <strong><Layers size={16} /> Reusable building blocks</strong>
          <strong><Code2 size={16} /> Flexible customization</strong>
        </div>
      </section>

      <div id="platform" />
      <FeatureSection
        className="marketing-home-features"
        description="A focused set of website tools, designed to work together instead of growing into another stack to maintain."
        eyebrow="A CALMER WAY TO CREATE"
        title="Everything your websites need. In one workspace."
      >
        <div className="marketing-feature-grid marketing-feature-grid-four">
          {features.slice(0, 4).map((feature, index) => <FeatureCard {...feature} index={index} key={feature.title} />)}
        </div>
        <div className="marketing-section-link-wrap">
          <Link className="marketing-inline-link" href="/features">Explore all platform features <ArrowRight size={16} /></Link>
        </div>
      </FeatureSection>

      <section className="marketing-workflow-section">
        <div className="marketing-container marketing-workflow-grid">
          <div className="marketing-workflow-intro">
            <span className="marketing-eyebrow">HOW IT WORKS</span>
            <h2>From first thought to published site, with less friction.</h2>
            <p>Bring the structure, content, and tools for your web presence together—then keep every site moving from one workspace.</p>
            <MarketingButton href="/features" variant="text">See how the platform works <ArrowRight size={16} /></MarketingButton>
          </div>
          <div className="marketing-workflow-steps">
            {[
              { number: "01", title: "Start with a direction", text: "Use AI assistance and predefined templates to shape a clear starting point.", icon: Sparkles },
              { number: "02", title: "Build with building blocks", text: "Arrange pages and sections, then customize with the tools your team needs.", icon: Layers },
              { number: "03", title: "Manage and publish", text: "Keep multiple websites organized and move your work toward publishing.", icon: Globe },
            ].map((step) => (
              <article className="marketing-workflow-step" key={step.number}>
                <span className="marketing-step-number">{step.number}</span>
                <span className="marketing-step-icon"><step.icon size={19} /></span>
                <div><h3>{step.title}</h3><p>{step.text}</p></div>
                <ArrowUpRight className="marketing-step-arrow" size={17} />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="marketing-benefits-section">
        <div className="marketing-container marketing-benefits-grid">
          <div className="marketing-benefits-art" aria-hidden="true">
            <div className="marketing-benefits-art-glow" />
            <div className="marketing-benefits-art-card marketing-benefits-art-card-back"><span /><span /><span /></div>
            <div className="marketing-benefits-art-card marketing-benefits-art-card-front">
              <span className="marketing-art-check"><Check size={15} /></span>
              <span className="marketing-art-line marketing-art-line-long" /><span className="marketing-art-line" /><span className="marketing-art-line marketing-art-line-short" />
              <div className="marketing-art-tag"><Globe size={13} /> 3 sites in one workspace</div>
            </div>
            <span className="marketing-benefits-sparkle"><Sparkles size={21} /></span>
          </div>
          <div className="marketing-benefits-copy">
            <SectionHeading
              align="left"
              description="Less time stitching together tools. More clarity across the websites you create and the teams who manage them."
              eyebrow="WHY 1VANTA"
              title="One system, built around your web presence."
            />
            <ul className="marketing-benefit-list">
              <li><span><Check size={15} /></span><div><strong>Replace scattered workflows</strong><small>Bring creation and management into one connected CMS.</small></div></li>
              <li><span><Check size={15} /></span><div><strong>Build for more than one brand</strong><small>Keep a growing website portfolio organized in one place.</small></div></li>
              <li><span><Check size={15} /></span><div><strong>Keep room for your own craft</strong><small>Start with reusable tools, then customize when the work calls for it.</small></div></li>
            </ul>
            <MarketingButton href="/about" variant="text">Meet 1Vanta <ArrowRight size={16} /></MarketingButton>
          </div>
        </div>
      </section>

      <section className="marketing-point-of-view">
        <div className="marketing-container marketing-point-grid">
          <div><span className="marketing-eyebrow">A BETTER FOUNDATION</span><h2>Technology should give your ideas more room—not more overhead.</h2></div>
          <TestimonialCard
            attribution="The 1Vanta product vision"
            quote="A clear path from idea to published website, with the tools to keep every site moving."
          />
        </div>
      </section>

      <FeatureSection
        className="marketing-pricing-preview-section"
        description="Choose a direction to get started. Pricing, included features, and usage allowances will be published when finalized."
        eyebrow="PLANS THAT GROW WITH YOUR WORK"
        title="A plan for your next chapter."
      >
        <div className="marketing-pricing-grid">{plans.map((plan) => <PricingCard key={plan.name} plan={plan} />)}</div>
        <p className="marketing-pricing-footnote">Plan prices and limits are clearly marked as TBD while details are being finalized.</p>
      </FeatureSection>

      <section className="marketing-faq-preview">
        <div className="marketing-container marketing-faq-preview-grid">
          <div>
            <span className="marketing-eyebrow">GOOD QUESTIONS</span>
            <h2>What would you like to know?</h2>
            <p>Get the essentials on how 1Vanta helps you create and manage websites.</p>
            <MarketingButton href="/faq" variant="text">Visit the FAQ <ArrowRight size={16} /></MarketingButton>
          </div>
          <FAQList items={faqItems.slice(0, 4)} />
        </div>
      </section>
      <CTASection />
    </>
  );
}
