import {
  AppShell,
  ShellContent,
  ShellHeader,
} from "@/components/shell/app-shell"

export function DashboardShell({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <AppShell>
      <ShellHeader title="Morning Briefing" />
      <ShellContent>{children}</ShellContent>
    </AppShell>
  )
}
