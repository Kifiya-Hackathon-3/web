"use client"

import { useEffect, useState } from "react"

import { SpCredentialRequestsPanel } from "@/components/portals/sp-credential-requests-panel"

/** Avoid SSR/hydration skew for this panel (auth + frequent UI changes). */
export function ServiceProviderCredentialRequestsClient() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])
  if (!mounted) {
    return (
      <div className="text-muted-foreground p-4 text-sm">Loading…</div>
    )
  }
  return <SpCredentialRequestsPanel />
}
