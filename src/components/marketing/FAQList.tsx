import { Plus } from "lucide-react";

export type MarketingFAQ = {
  question: string;
  answer: string;
};

export default function FAQList({ items }: { items: MarketingFAQ[] }) {
  return (
    <div className="marketing-faq-list">
      {items.map((item) => (
        <details className="marketing-faq-item" key={item.question}>
          <summary>
            <span>{item.question}</span>
            <Plus size={18} aria-hidden="true" />
          </summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
