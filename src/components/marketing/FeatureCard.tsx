import type { LucideIcon } from "lucide-react";

export type MarketingFeature = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export default function FeatureCard({
  icon: Icon,
  title,
  description,
  index,
}: MarketingFeature & { index?: number }) {
  return (
    <article
      className="marketing-feature-card"
      style={index === undefined ? undefined : { animationDelay: `${index * 55}ms` }}
    >
      <span className="marketing-feature-icon"><Icon size={20} strokeWidth={1.8} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}
