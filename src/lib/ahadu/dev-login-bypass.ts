import type { PortalSlug } from "@/config/portals"
import { PORTAL_SLUGS } from "@/config/portals"

const DEV_USERNAME = "demo"
const DEV_PASSWORD = "demo"

const WHITELIST = new Set([`${DEV_USERNAME}:${DEV_PASSWORD}`])

function isPortalSlug(id: string): id is PortalSlug {
  return (PORTAL_SLUGS as readonly string[]).includes(id)
}

export function isDevLoginBypassEnabled(): boolean {
  if (process.env.NODE_ENV === "development") return true
  return process.env.NEXT_PUBLIC_AHADU_DEV_LOGIN === "true"
}

export function devLoginDefaultCredentials(): {
  username: string
  password: string
} | null {
  if (!isDevLoginBypassEnabled()) return null
  return { username: DEV_USERNAME, password: DEV_PASSWORD }
}

function b64urlJson(obj: object): string {
  return btoa(JSON.stringify(obj))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")
}

function buildBypassJwt(portal: PortalSlug, username: string): string {
  const header = b64urlJson({ alg: "none", typ: "JWT" })
  const payload = b64urlJson({
    sub: `ahadu-dev-${portal}`,
    preferred_username: username,
    email: `${username}@${portal}.local`,
    ahadu_dev_bypass: true,
  })
  return `${header}.${payload}.`
}

/**
 * When enabled, matching username/password skips POST /v1/auth/sso/token and stores a
 * synthetic JWT. {@link isAhaduDevBypassToken} / ahaduFetch omit Bearer for API calls.
 */
export function tryDevLoginBypass(
  idPrefix: string,
  username: string,
  password: string,
): string | null {
  if (!isDevLoginBypassEnabled()) return null
  if (!isPortalSlug(idPrefix)) return null
  if (!WHITELIST.has(`${username}:${password}`)) return null
  return buildBypassJwt(idPrefix, username)
}
