"use client"

import * as React from "react"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import {
  BookOpenIcon,
  ChartPieIcon,
  CommandIcon,
  CropIcon,
  GearIcon,
  MapTrifoldIcon,
  RobotIcon,
  RowsIcon,
  TerminalIcon,
  WaveformIcon,
} from "@phosphor-icons/react"

const data = {
  user: {
    name: "Market Ops",
    email: "ops@commodities.app",
  },
  teams: [
    {
      name: "Commodities Desk",
      logo: (
        <RowsIcon
        />
      ),
      plan: "Global",
    },
    {
      name: "Metals Team",
      logo: (
        <WaveformIcon
        />
      ),
      plan: "London",
    },
    {
      name: "Energy Team",
      logo: (
        <CommandIcon
        />
      ),
      plan: "Houston",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: (
        <TerminalIcon
        />
      ),
      isActive: true,
      items: [
        {
          title: "Overview",
          url: "/dashboard",
        },
        {
          title: "Positions",
          url: "/dashboard/positions",
        },
        {
          title: "Alerts",
          url: "/dashboard/alerts",
        },
      ],
    },
    {
      title: "Markets",
      url: "/dashboard/markets",
      icon: (
        <RobotIcon
        />
      ),
      items: [
        {
          title: "Energy",
          url: "/dashboard/markets/energy",
        },
        {
          title: "Metals",
          url: "/dashboard/markets/metals",
        },
        {
          title: "Agriculture",
          url: "/dashboard/markets/agriculture",
        },
      ],
    },
    {
      title: "Research",
      url: "/dashboard/research",
      icon: (
        <BookOpenIcon
        />
      ),
      items: [
        {
          title: "News",
          url: "/dashboard/research/news",
        },
        {
          title: "Reports",
          url: "/dashboard/research/reports",
        },
        {
          title: "Fundamentals",
          url: "/dashboard/research/fundamentals",
        },
        {
          title: "Macro",
          url: "/dashboard/research/macro",
        },
      ],
    },
    {
      title: "Settings",
      url: "#",
      icon: (
        <GearIcon
        />
      ),
      items: [
        {
          title: "General",
          url: "/dashboard/settings",
        },
        {
          title: "Team",
          url: "/dashboard/settings/team",
        },
        {
          title: "Data Sources",
          url: "/dashboard/settings/data-sources",
        },
        {
          title: "Risk Limits",
          url: "/dashboard/settings/risk-limits",
        },
      ],
    },
  ],
  projects: [
    {
      name: "Crude Oil Book",
      url: "/dashboard/books/crude-oil",
      icon: (
        <CropIcon
        />
      ),
    },
    {
      name: "Copper Exposure",
      url: "/dashboard/books/copper",
      icon: (
        <ChartPieIcon
        />
      ),
    },
    {
      name: "Grain Flows",
      url: "/dashboard/books/grains",
      icon: (
        <MapTrifoldIcon
        />
      ),
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
