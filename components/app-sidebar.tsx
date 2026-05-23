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
  CommandIcon,
  GearIcon,
  ChartLineUpIcon,
  ChartPieSliceIcon,
  ChartScatterIcon,
  DatabaseIcon,
  GaugeIcon,
  LightningIcon,
  RowsIcon,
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
      title: "Overview",
      url: "/dashboard",
      icon: (
        <GaugeIcon
        />
      ),
      isActive: true,
    },
    {
      title: "Crack Spreads",
      url: "/dashboard/cracks",
      icon: (
        <ChartLineUpIcon
        />
      ),
    },
    // {
    //   title: "Seasonality",
    //   url: "/dashboard/seasonality",
    //   icon: (
    //     <ChartPieSliceIcon
    //     />
    //   ),
    // },
    {
      title: "Forward Curves",
      url: "/dashboard/curves",
      icon: <ChartScatterIcon />,
    },
    // {
    //   title: "Volatility & Risk",
    //   url: "/dashboard/risk",
    //   icon: <LightningIcon />,
    // },
    // {
    //   title: "Stress Testing",
    //   url: "/dashboard/stress-testing",
    //   icon: <GearIcon />,
    // },
    // {
    //   title: "Data Health",
    //   url: "/dashboard/data-health",
    //   icon: <DatabaseIcon />,
    // },
  ],
  // projects: [
  //   {
  //     name: "Methodology",
  //     url: "/dashboard/methodology",
  //     icon: <BookOpenIcon />,
  //   },
  //   {
  //     name: "Export Center",
  //     url: "/dashboard/exports",
  //     icon: <RowsIcon />,
  //   },
  //   {
  //     name: "Source Pulls",
  //     url: "/dashboard/source-pulls",
  //     icon: <WaveformIcon />,
  //   },
  // ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      {/* <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader> */}
      <SidebarContent>
        <NavMain items={data.navMain} />
        {/* <NavProjects projects={data.projects} /> */}
      </SidebarContent>
      {/* <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter> */}
      <SidebarRail />
    </Sidebar>
  )
}
