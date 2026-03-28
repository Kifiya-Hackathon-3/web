"use client"

import { useState } from "react"

import { usePortalAuth } from "@/components/portal-auth-context"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { KeyValueBuilder } from "@/components/ui/key-value-builder"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ahaduFetch } from "@/lib/ahadu/client"
import { issuerApi } from "@/lib/ahadu/issuer-api"
import {
  createKeyValueRow,
  pairsToRecord,
  type KeyValueRow,
} from "@/lib/key-value-pairs"

export function IssuerRegisterPanel({
  embedded = false,
}: {
  embedded?: boolean
} = {}) {
  const { accessToken, setIssuerTargetId } = usePortalAuth()
  const [name, setName] = useState("")
  const [organization, setOrganization] = useState("")
  const [country, setCountry] = useState("")
  const [website, setWebsite] = useState("")
  const [contactEmail, setContactEmail] = useState("")
  const [password, setPassword] = useState("")
  const [extraPairs, setExtraPairs] = useState<KeyValueRow[]>(() => [
    createKeyValueRow(),
  ])
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const extra = pairsToRecord(extraPairs)
      const body: Record<string, unknown> = { ...extra }
      body.name = name.trim()
      if (organization.trim()) body.organization = organization.trim()
      if (country.trim()) body.country = country.trim()
      if (website.trim()) body.website = website.trim()
      if (contactEmail.trim()) body.contact_email = contactEmail.trim()
      if (password.trim()) body.password = password.trim()

      const res = await ahaduFetch(issuerApi.register, {
        method: "POST",
        accessToken,
        body: JSON.stringify(body),
      })
      const text = await res.text()
      if (!res.ok) {
        setError(text || `HTTP ${res.status}`)
        return
      }
      setResult(text)
      try {
        const j = JSON.parse(text) as { id?: string; issuer_reference_id?: string }
        if (typeof j.id === "string" && j.id) setIssuerTargetId(j.id)
      } catch {
        /* ignore */
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed")
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {!embedded ? (
        <>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Register issuer
            </h1>
            <p className="text-muted-foreground text-sm">
              POST {issuerApi.register} — OpenAPI{" "}
              <code className="text-xs">RegisterIssuerRequest</code> (
              <code className="text-xs">name</code> required;{" "}
              <code className="text-xs">password</code> min 8 when no Bearer).
            </p>
          </div>

          <p className="text-muted-foreground text-xs">
            Optional Bearer links the operator to Keycloak. Extra key/value pairs
            merge into the JSON body.
          </p>
        </>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Issuer profile</CardTitle>
          <CardDescription>
            Fields match the live API schema; use extra pairs only for
            forward-compatible keys.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-4 max-w-xl">
            <div className="grid gap-2">
              <Label htmlFor="issuer-reg-name">name</Label>
              <Input
                id="issuer-reg-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="organization"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="issuer-reg-org">organization (optional)</Label>
              <Input
                id="issuer-reg-org"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="issuer-reg-country">country (optional)</Label>
              <Input
                id="issuer-reg-country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="issuer-reg-web">website (optional)</Label>
              <Input
                id="issuer-reg-web"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="issuer-reg-email">contact_email (optional)</Label>
              <Input
                id="issuer-reg-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="issuer-reg-pass">
                password (optional, min 8 when registering without Bearer)
              </Label>
              <Input
                id="issuer-reg-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>
            <KeyValueBuilder
              id="issuer-extra-kv"
              label="Extra fields"
              description="Optional. Merged into the body; explicit fields above win if the same key is set twice."
              pairs={extraPairs}
              onChange={setExtraPairs}
            />
            {error ? (
              <p className="text-destructive text-sm whitespace-pre-wrap">
                {error}
              </p>
            ) : null}
            {result ? (
              <pre className="bg-muted max-h-64 overflow-auto rounded-md p-3 text-xs">
                {result}
              </pre>
            ) : null}
            <Button type="submit" disabled={busy}>
              {busy ? "Submitting…" : "Register"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </>
  )
}
