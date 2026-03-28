/**
 * Normalize Ahadu JSON error bodies for display.
 */

export function formatAhaduErrorBody(body: string, status?: number): string {
  const t = body.trim()
  if (t.startsWith("{")) {
    try {
      const o = JSON.parse(t) as Record<string, unknown>
      const msg =
        (typeof o.error === "string" && o.error.trim()) ||
        (typeof o.message === "string" && o.message.trim()) ||
        (typeof o.detail === "string" && o.detail.trim())
      if (msg) return msg
    } catch {
      /* ignore */
    }
  }
  if (t) return t
  return typeof status === "number" ? `HTTP ${status}` : "Request failed"
}

/**
 * Credential / provider routes when the bearer is not linked to a
 * service_provider row (legacy and current API wording).
 */
export function isServiceProviderSubNotFoundError(message: string): boolean {
  const m = message.toLowerCase()
  if (
    m.includes("service provider") &&
    m.includes("not found") &&
    m.includes("sub")
  ) {
    return true
  }
  if (
    m.includes("no service provider") &&
    m.includes("linked") &&
    m.includes("token")
  ) {
    return true
  }
  if (m.includes("keycloak_sub") && m.includes("service")) {
    return true
  }
  if (m.includes("service_provider user") && m.includes("sso")) {
    return true
  }
  return false
}
