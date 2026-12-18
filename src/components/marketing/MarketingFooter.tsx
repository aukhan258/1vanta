import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const footerLinks = [
  {
    title: "Explore",
    links: [
      { href: "/features", label: "Features" },
      { href: "/pricing", label: "Pricing" },
      { href: "/faq", label: "FAQs" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About 1Vanta" },
      { href: "/contact", label: "Contact" },
      { href: "/register", label: "Get started" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy-policy", label: "Privacy policy" },
      { href: "/terms-and-conditions", label: "Terms" },
      { href: "/cookie-policy", label: "Cookie policy" },
    ],
  },
];

export default function MarketingFooter() {
  return (
    <footer className="marketing-footer">
      <div className="marketing-container">
        <div className="marketing-footer-main">
          <div className="marketing-footer-brand-block">
            <Link aria-label="1Vanta home" className="marketing-brand marketing-brand-footer" href="/">
              <span className="marketing-brand-mark">1</span>
              <span>vanta</span>
            </Link>
            <p>One clear workspace for every website you bring to life.</p>
            <Link className="marketing-footer-cta" href="/register">
              Start building <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
          {footerLinks.map((group) => (
            <div className="marketing-footer-group" key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="marketing-footer-bottom">
          <span>© 1Vanta. All rights reserved.</span>
          <span>Built for a more thoughtful web.</span>
        </div>
      </div>
    </footer>
  );
}
