/**
 * Browser calls same-origin `/api/upstream/...` which proxies to Ahadu API (see design doc).
 */

import { isAhaduDevBypassToken } from "@/lib/ahadu/jwt"

const PREFIX = "/api/upstream"

export function ahaduUrl(path: string) {
  const p = path.startsWith("/") ? path : `/${path}`
  return `${PREFIX}${p}`
}

export async function ahaduFetch(
  path: string,
  init?: RequestInit & { accessToken?: string | null },
) {
  const { accessToken, headers: initHeaders, ...rest } = init ?? {}
  const headers = new Headers(initHeaders)
  if (accessToken && !isAhaduDevBypassToken(accessToken)) {
    headers.set("Authorization", `Bearer ${accessToken}`)
  }
  if (
    rest.body &&
    !headers.has("Content-Type") &&
    !(typeof FormData !== "undefined" && rest.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json")
  }
  return fetch(ahaduUrl(path), { ...rest, headers })
}

export async function ahaduJson<T>(
  path: string,
  init?: RequestInit & { accessToken?: string | null },
): Promise<{ ok: true; data: T } | { ok: false; status: number; body: string }> {
  const res = await ahaduFetch(path, init)
  const text = await res.text()
  if (!res.ok) {
    return { ok: false, status: res.status, body: text }
  }
  if (!text) {
    return { ok: true, data: undefined as T }
  }
  try {
    return { ok: true, data: JSON.parse(text) as T }
  } catch {
    return { ok: false, status: res.status, body: text }
  }
}
