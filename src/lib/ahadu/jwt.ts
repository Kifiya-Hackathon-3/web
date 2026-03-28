export function decodeJwtPayload(
  token: string,
): Record<string, unknown> | null {
  try {
    const parts = token.split(".")
    if (parts.length < 2 || !parts[1]) return null
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
    const padded = b64.padEnd(b64.length + ((4 - (b64.length % 4)) % 4), "=")
    const json = atob(padded)
    const data = JSON.parse(json) as unknown
    return data && typeof data === "object"
      ? (data as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}

/** Synthetic session token from {@link tryDevLoginBypass}; do not send to the API. */
export function isAhaduDevBypassToken(token: string | null | undefined): boolean {
  if (!token) return false
  const p = decodeJwtPayload(token)
  return p?.ahadu_dev_bypass === true
}

export function sessionUserFromJwt(token: string | null): {
  name: string
  email: string
} {
  if (!token) {
    return { name: "Guest", email: "Not signed in" }
  }
  const p = decodeJwtPayload(token)
  if (!p) {
    return { name: "Signed in", email: "Token active" }
  }
  const name =
    (typeof p.preferred_username === "string" && p.preferred_username) ||
    (typeof p.name === "string" && p.name) ||
    (typeof p.sub === "string" && p.sub) ||
    "Signed in"
  const email =
    (typeof p.email === "string" && p.email) ||
    (typeof p.sub === "string" && p.sub) ||
    ""
  return { name, email }
}
