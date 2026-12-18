import StoreProvider from "@/components/providers/StoreProvider";

export default function WorkspaceLayout({
  children,
}: LayoutProps<"/">) {
  return <StoreProvider>{children}</StoreProvider>;
}
