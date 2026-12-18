import { ArrowUpRight, Mail, MapPin, MessageCircle } from "lucide-react";
import SectionHeading from "@/components/marketing/SectionHeading";

export default function ContactPage() {
  return (
    <>
      <section className="marketing-page-hero marketing-contact-hero">
        <div className="marketing-container marketing-page-hero-inner">
          <span className="marketing-eyebrow">CONTACT 1VANTA</span>
          <h1>Let&apos;s talk about what you&apos;re building.</h1>
          <p>Questions about the platform? Leave a note in the form preview below.</p>
        </div>
      </section>
      <section className="marketing-section marketing-contact-section">
        <div className="marketing-container marketing-contact-grid">
          <div className="marketing-contact-details">
            <SectionHeading
              align="left"
              description="We’re preparing our public support channels. Contact details will be added here."
              eyebrow="GET IN TOUCH"
              title="We'd love to hear from you."
            />
            <div className="marketing-contact-placeholder">
              <span><Mail size={18} /></span>
              <div><strong>Email</strong><p>[Contact email to be provided]</p></div>
            </div>
            <div className="marketing-contact-placeholder">
              <span><MapPin size={18} /></span>
              <div><strong>Location</strong><p>[Business location to be provided]</p></div>
            </div>
            <div className="marketing-contact-note">
              <MessageCircle size={17} />
              <p>Contact information is a placeholder until official details are available.</p>
            </div>
          </div>
          <form className="marketing-contact-form">
            <div className="marketing-form-heading">
              <span className="marketing-form-icon"><MessageCircle size={18} /></span>
              <div><h2>Send us a message</h2><p>Share a little about what you need.</p></div>
            </div>
            <label>Your name<input autoComplete="name" name="name" placeholder="Name" /></label>
            <label>Work email<input autoComplete="email" name="email" placeholder="you@company.com" type="email" /></label>
            <label>
              What can we help with?
              <select defaultValue="">
                <option disabled value="">Choose a topic</option>
                <option>Product information</option>
                <option>Pricing question</option>
                <option>Something else</option>
              </select>
            </label>
            <label>Message<textarea name="message" placeholder="Tell us what you're working on..." rows={4} /></label>
            <button className="marketing-button marketing-button-primary" disabled type="button">Contact form coming soon <ArrowUpRight size={16} /></button>
            <p className="marketing-form-note">This form is a preview; submissions are not connected to a service yet.</p>
          </form>
        </div>
      </section>
    </>
  );
}
