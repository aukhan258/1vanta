import {
  Blocks,
  Code2,
  FileText,
  Globe,
  Languages,
  LayoutTemplate,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import type { MarketingFAQ } from "@/components/marketing/FAQList";
import type { MarketingFeature } from "@/components/marketing/FeatureCard";
import type { MarketingPlan } from "@/components/marketing/PricingCard";

export const features: MarketingFeature[] = [
  {
    icon: Sparkles,
    title: "AI Website Builder",
    description: "Turn a starting idea into structured pages with AI-assisted building tools.",
  },
  {
    icon: Globe,
    title: "Multi-Tenant Website Management",
    description: "Create and manage multiple websites from one connected workspace.",
  },
  {
    icon: LayoutTemplate,
    title: "Predefined Templates",
    description: "Start from a template and shape the look and feel around your brand.",
  },
  {
    icon: FileText,
    title: "Pages and Sections",
    description: "Assemble pages from reusable sections instead of beginning with a blank canvas.",
  },
  {
    icon: Code2,
    title: "Custom HTML, CSS, and JavaScript",
    description: "Bring your own markup and styling when you need more control.",
  },
  {
    icon: Blocks,
    title: "Global Widgets and Shortcodes",
    description: "Reuse shared elements across pages to keep your site consistent.",
  },
  {
    icon: Search,
    title: "SEO Management",
    description: "Manage search-focused page details alongside your website content.",
  },
  {
    icon: FileText,
    title: "Lead Management",
    description: "Keep incoming leads connected to the websites and pages that generated them.",
  },
  {
    icon: Users,
    title: "Team Management",
    description: "Give your team a shared place to collaborate on website work.",
  },
  {
    icon: Languages,
    title: "RTL Support",
    description: "Build for right-to-left languages with layouts designed to adapt.",
  },
];

export const faqItems: MarketingFAQ[] = [
  {
    question: "What is 1Vanta?",
    answer:
      "1Vanta is a multi-tenant AI website builder CMS for creating, managing, and publishing websites from one workspace.",
  },
  {
    question: "Do I need traditional WordPress plugins?",
    answer:
      "1Vanta is designed as a unified CMS, reducing reliance on a stack of traditional plugins for common website-building workflows.",
  },
  {
    question: "Can I manage more than one website?",
    answer:
      "Yes. Multi-tenant website management is a core part of the product. Exact plan limits are still being confirmed.",
  },
  {
    question: "Can I use my own HTML, CSS, or JavaScript?",
    answer:
      "Custom HTML, CSS, and JavaScript are among the product capabilities planned for website customization.",
  },
  {
    question: "Does 1Vanta include templates and page sections?",
    answer:
      "The platform is designed to include predefined templates, pages, and reusable sections to help you get started.",
  },
  {
    question: "Does 1Vanta support SEO and lead management?",
    answer:
      "SEO management and lead management are included in the product feature set. Availability by plan will be announced with final pricing.",
  },
  {
    question: "Does it support RTL languages?",
    answer:
      "RTL support is part of the planned feature set for teams building for right-to-left languages.",
  },
  {
    question: "What are the plan limits and AI usage allowances?",
    answer:
      "Free, Silver, and Gold plan prices and usage limits are being finalized. We will publish the details before plan selection is enabled.",
  },
];

const planLimits = [
  "Website allowance: to be announced",
  "AI usage allowance: to be announced",
  "Team seats and feature access: to be announced",
];

export const plans: MarketingPlan[] = [
  {
    name: "Free",
    description: "A first look at building with 1Vanta.",
    details: planLimits,
  },
  {
    name: "Silver",
    description: "For teams preparing to grow their web presence.",
    featured: true,
    details: planLimits,
  },
  {
    name: "Gold",
    description: "For organizations managing a broader portfolio.",
    details: planLimits,
  },
];
