"use client"

import { AppSidebar } from "@/components/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

type AppShellProps = Readonly<{
  children: React.ReactNode
  sidebar?: React.ReactNode
}>

type ShellHeaderProps = Readonly<{
  actions?: React.ReactNode
  className?: string
  title: string
}>

type ShellContentProps = Readonly<{
  children: React.ReactNode
  className?: string
}>

export function AppShell({ children, sidebar = <AppSidebar /> }: AppShellProps) {
  return (
    <SidebarProvider>
      {sidebar}
      <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  )
}

export function ShellHeader({ actions, className, title }: ShellHeaderProps) {
  return (
    <header
      className={cn(
        "flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12",
        className
      )}
    >
      <SidebarTrigger className="-ms-1" />
      <Separator
        orientation="vertical"
        className="me-2 data-vertical:h-4 data-vertical:self-auto"
      />
      <Breadcrumb className="min-w-0 flex-1">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage>{title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      {actions ? (
        <div className="ms-auto flex items-center gap-2">{actions}</div>
      ) : null}
    </header>
  )
}

export function ShellContent({ children, className }: ShellContentProps) {
  return (
    <main className={cn("flex flex-1 flex-col gap-6 p-4 md:p-6", className)}>
      {children}
    </main>
  )
}
