"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  AlertTriangle,
  Building2,
  Inbox,
  LayoutDashboard,
  Send,
  Shield,
  UserPlus,
} from "lucide-react"

import type { PortalNavIcon, PortalSlug } from "@/config/portals"
import { PORTALS } from "@/config/portals"
import type { PortalSessionUser } from "@/config/portal-session"
import { HeaderProfileMenu } from "@/components/header-profile-menu"
import { usePortalAuth } from "@/components/portal-auth-context"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"

function NavIcon({ name }: { name: PortalNavIcon }) {
  const className = "size-4 shrink-0"
  switch (name) {
    case "dashboard":
      return <LayoutDashboard className={className} />
    case "inbox":
      return <Inbox className={className} />
    case "send":
      return <Send className={className} />
    case "shield":
      return <Shield className={className} />
    case "alert":
      return <AlertTriangle className={className} />
    case "user-plus":
      return <UserPlus className={className} />
    case "building":
      return <Building2 className={className} />
    default:
      return <LayoutDashboard className={className} />
  }
}

export function PortalShell({
  portalSlug,
  children,
  user: userOverride,
  onSignOut: onSignOutOverride,
}: {
  portalSlug: PortalSlug
  children: ReactNode
  user?: PortalSessionUser
  onSignOut?: () => void | Promise<void>
}) {
  const pathname = usePathname()
  const auth = usePortalAuth()
  const user = userOverride ?? auth.user
  const onSignOut = onSignOutOverride ?? auth.signOut
  const portal = PORTALS[portalSlug]

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader className="border-b border-sidebar-border">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                render={<Link href="/" />}
                tooltip="Kifiya"
              >
                <img
                  src="/favicon.svg"
                  alt=""
                  width={32}
                  height={32}
                  className="hidden size-8 shrink-0 object-contain invert group-data-[collapsible=icon]:block"
                  aria-hidden={true}
                />
                <img
                  src="/full_logo.svg"
                  alt="Kifiya"
                  className="h-9 max-h-9 w-auto max-w-[10rem] shrink-0 object-contain object-left invert group-data-[collapsible=icon]:hidden"
                />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel className="font-heading">
              Navigation
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {portal.nav.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={pathname === item.href}
                      render={<Link href={item.href} />}
                      tooltip={item.label}
                    >
                      <NavIcon name={item.icon} />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t border-sidebar-border">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                render={<Link href="/" />}
                className="bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90 hover:text-sidebar-primary-foreground"
              >
                Switch portal
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="bg-background flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <div className="flex flex-1 items-center justify-between gap-2">
            <span className="text-muted-foreground text-sm">{portal.name}</span>
            <HeaderProfileMenu user={user} onSignOut={onSignOut} />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
