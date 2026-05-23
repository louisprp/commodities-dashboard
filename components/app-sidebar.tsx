"use client"

import * as React from "react"

import { NavMain } from "@/components/nav-main"
import {
  Sidebar,
  SidebarContent,
  SidebarRail,
} from "@/components/ui/sidebar"
import {
  ChartLineUpIcon,
  ChartScatterIcon,
  GaugeIcon,
} from "@phosphor-icons/react"

const data = {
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
