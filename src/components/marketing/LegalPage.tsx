import type { ReactNode } from "react";

export type LegalSection = {
  title: string;
  content: ReactNode;
};

export default function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <section className="marketing-page-hero marketing-legal-hero">
        <div className="marketing-container marketing-page-hero-inner">
          <span className="marketing-eyebrow">1VANTA LEGAL</span>
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
      </section>
      <article className="marketing-container marketing-legal-content">
        <div className="marketing-legal-draft">
          <strong>Draft placeholder — not ready for publication.</strong>
          <p>Replace this draft with organization-approved text and legal review before launch.</p>
        </div>
        <p className="marketing-legal-updated">Last updated: [Date to be added]</p>
        {sections.map((section) => (
          <section className="marketing-legal-section" key={section.title}>
            <h2>{section.title}</h2>
            <div>{section.content}</div>
          </section>
        ))}
      </article>
    </>
  );
}
