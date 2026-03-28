"use client"

import { useState } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { usePortalAuth } from "@/components/portal-auth-context"
import { ahaduFetch } from "@/lib/ahadu/client"
import {
  devLoginDefaultCredentials,
  tryDevLoginBypass,
} from "@/lib/ahadu/dev-login-bypass"

export function AhaduSignInForm({
  title = "Sign in",
  description = "Resource-owner token (POST /v1/auth/sso/token). JWT is stored in session for API calls.",
  showHeader = true,
  idPrefix = "ahadu",
  submitLabel = "Get access token",
  submitBusyLabel = "Signing in…",
  successDashboardHref,
  successDashboardLabel = "Open dashboard",
}: {
  title?: string
  description?: string
  showHeader?: boolean
  idPrefix?: string
  submitLabel?: string
  submitBusyLabel?: string
  successDashboardHref?: string
  successDashboardLabel?: string
}) {
  const { setAccessToken } = usePortalAuth()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const userId = `${idPrefix}-user`
  const passId = `${idPrefix}-pass`

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const bypassToken = tryDevLoginBypass(idPrefix, username, password)
      if (bypassToken) {
        setAccessToken(bypassToken)
        setDone(true)
        return
      }

      const res = await ahaduFetch("/v1/auth/sso/token", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      })
      const text = await res.text()
      if (!res.ok) {
        setError(text || `HTTP ${res.status}`)
        return
      }
      const json = JSON.parse(text) as { access_token?: string }
      if (!json.access_token) {
        setError("Response missing access_token")
        return
      }
      setAccessToken(json.access_token)
      setDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="w-full space-y-6">
      {showHeader ? (
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            {title}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">{description}</p>
        </div>
      ) : null}
      {done ? (
        <div className="space-y-4">
          <p className="text-muted-foreground text-sm">
            You are signed in. Your access token is stored for this browser
            session.
          </p>
          {successDashboardHref ? (
            <Button
              className="w-full sm:w-auto"
              render={<Link href={successDashboardHref} />}
            >
              {successDashboardLabel}
            </Button>
          ) : (
            <p className="text-muted-foreground text-sm">
              Use the sidebar to open your dashboard or data pages.
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={userId}>Username</Label>
            <Input
              id={userId}
              name="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={passId}>Password</Label>
            <Input
              id={passId}
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error ? (
            <p className="text-destructive text-sm whitespace-pre-wrap">
              {error}
            </p>
          ) : null}
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? submitBusyLabel : submitLabel}
          </Button>
        </form>
      )}
    </div>
  )
}
