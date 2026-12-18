import MarketingLayout from "@/components/marketing/MarketingLayout";

export default function PublicMarketingLayout({
  children,
}: LayoutProps<"/">) {
  return <MarketingLayout>{children}</MarketingLayout>;
}
