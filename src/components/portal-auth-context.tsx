"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import type { PortalSessionUser } from "@/config/portal-session"
import { PLACEHOLDER_PORTAL_USER } from "@/config/portal-session"
import { sessionUserFromJwt } from "@/lib/ahadu/jwt"

const TOKEN_KEY = "ahadu_access_token"
const ISSUER_TARGET_KEY = "ahadu_issuer_target_id"
const SERVICE_PROVIDER_TARGET_KEY = "ahadu_service_provider_target_id"

type PortalAuthContextValue = {
  /** Session storage has been read; safe to branch on `isAuthenticated`. */
  hydrated: boolean
  accessToken: string | null
  setAccessToken: (token: string | null) => void
  issuerTargetId: string | null
  setIssuerTargetId: (id: string | null) => void
  serviceProviderTargetId: string | null
  setServiceProviderTargetId: (id: string | null) => void
  user: PortalSessionUser
  isAuthenticated: boolean
  signOut: () => void
}

const PortalAuthContext = createContext<PortalAuthContextValue | null>(null)

function readStorage(key: string) {
  if (typeof window === "undefined") return null
  return sessionStorage.getItem(key)
}

function writeStorage(key: string, value: string | null) {
  if (typeof window === "undefined") return
  if (value === null || value === "") sessionStorage.removeItem(key)
  else sessionStorage.setItem(key, value)
}

function clearAhaduSessionKeys() {
  if (typeof window === "undefined") return
  for (const k of Object.keys(sessionStorage)) {
    if (k.startsWith("ahadu_")) sessionStorage.removeItem(k)
  }
}

export function PortalAuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessTokenState] = useState<string | null>(null)
  const [issuerTargetId, setIssuerTargetIdState] = useState<string | null>(
    null,
  )
  const [serviceProviderTargetId, setServiceProviderTargetIdState] = useState<
    string | null
  >(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setAccessTokenState(readStorage(TOKEN_KEY))
    setIssuerTargetIdState(readStorage(ISSUER_TARGET_KEY))
    setServiceProviderTargetIdState(readStorage(SERVICE_PROVIDER_TARGET_KEY))
    setHydrated(true)
  }, [])

  const setAccessToken = useCallback((token: string | null) => {
    writeStorage(TOKEN_KEY, token)
    setAccessTokenState(token)
  }, [])

  const setIssuerTargetId = useCallback((id: string | null) => {
    writeStorage(ISSUER_TARGET_KEY, id)
    setIssuerTargetIdState(id)
  }, [])

  const setServiceProviderTargetId = useCallback((id: string | null) => {
    writeStorage(SERVICE_PROVIDER_TARGET_KEY, id)
    setServiceProviderTargetIdState(id)
  }, [])

  const signOut = useCallback(() => {
    clearAhaduSessionKeys()
    setAccessTokenState(null)
    setIssuerTargetIdState(null)
    setServiceProviderTargetIdState(null)
  }, [])

  const user = useMemo(() => {
    if (!hydrated) return PLACEHOLDER_PORTAL_USER
    const u = sessionUserFromJwt(accessToken)
    if (!accessToken) return PLACEHOLDER_PORTAL_USER
    return { name: u.name, email: u.email }
  }, [accessToken, hydrated])

  const value = useMemo<PortalAuthContextValue>(
    () => ({
      hydrated,
      accessToken,
      setAccessToken,
      issuerTargetId,
      setIssuerTargetId,
      serviceProviderTargetId,
      setServiceProviderTargetId,
      user,
      isAuthenticated: !!accessToken,
      signOut,
    }),
    [
      hydrated,
      accessToken,
      issuerTargetId,
      serviceProviderTargetId,
      setAccessToken,
      setIssuerTargetId,
      setServiceProviderTargetId,
      signOut,
      user,
    ],
  )

  return (
    <PortalAuthContext.Provider value={value}>
      {children}
    </PortalAuthContext.Provider>
  )
}

export function usePortalAuth() {
  const ctx = useContext(PortalAuthContext)
  if (!ctx) {
    throw new Error("usePortalAuth must be used within PortalAuthProvider")
  }
  return ctx
}

export {
  TOKEN_KEY,
  ISSUER_TARGET_KEY,
  SERVICE_PROVIDER_TARGET_KEY,
}
