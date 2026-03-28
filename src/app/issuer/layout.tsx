import { PortalAuthProvider } from "@/components/portal-auth-context"
import { PortalShell } from "@/components/portal-shell"

export default function IssuerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <PortalAuthProvider>
      <PortalShell portalSlug="issuer">{children}</PortalShell>
    </PortalAuthProvider>
  )
}
