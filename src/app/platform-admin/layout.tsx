import { PortalAuthProvider } from "@/components/portal-auth-context"
import { PortalShell } from "@/components/portal-shell"

export default function PlatformAdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <PortalAuthProvider>
      <PortalShell portalSlug="platform-admin">{children}</PortalShell>
    </PortalAuthProvider>
  )
}
