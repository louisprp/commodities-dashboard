import { AppShell } from "@/components/shell/app-shell"

export function DashboardShell({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return <AppShell>{children}</AppShell>
}
