import { PortalAuthProvider } from "@/components/portal-auth-context"

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="bg-muted/30 min-h-svh">
      <PortalAuthProvider>{children}</PortalAuthProvider>
    </div>
  )
}
