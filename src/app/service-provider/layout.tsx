import { PortalAuthProvider } from "@/components/portal-auth-context"
import { PortalShell } from "@/components/portal-shell"

export default function ServiceProviderLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <PortalAuthProvider>
      <PortalShell portalSlug="service-provider">{children}</PortalShell>
    </PortalAuthProvider>
  )
}
