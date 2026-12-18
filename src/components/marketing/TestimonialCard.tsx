import { Sparkles } from "lucide-react";

export default function TestimonialCard({
  quote,
  attribution,
}: {
  quote: string;
  attribution: string;
}) {
  return (
    <figure className="marketing-testimonial-card">
      <span className="marketing-testimonial-mark" aria-hidden="true"><Sparkles size={19} /></span>
      <blockquote>{quote}</blockquote>
      <figcaption>{attribution}</figcaption>
    </figure>
  );
}
