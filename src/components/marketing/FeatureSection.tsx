import type { ReactNode } from "react";
import SectionHeading from "@/components/marketing/SectionHeading";

export default function FeatureSection({
  eyebrow,
  title,
  description,
  children,
  className = "",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`marketing-section ${className}`}>
      <div className="marketing-container">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} align="center" />
        {children}
      </div>
    </section>
  );
}
