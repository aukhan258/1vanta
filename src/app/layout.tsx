import type { Metadata } from "next";
import "./globals.css";
import "./marketing.css";

export const metadata: Metadata = {
  title: {
    default: "1Vanta | AI Website Builder CMS",
    template: "%s | 1Vanta",
  },
  description:
    "Build, manage, and publish multiple websites from one AI-powered workspace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
