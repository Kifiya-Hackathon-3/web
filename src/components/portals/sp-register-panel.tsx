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
import {
  createKeyValueRow,
  pairsToRecord,
  type KeyValueRow,
} from "@/lib/key-value-pairs"

export function SpRegisterPanel({
  embedded = false,
}: {
  embedded?: boolean
} = {}) {
  const { accessToken } = usePortalAuth()
  const [name, setName] = useState("")
  const [contactEmail, setContactEmail] = useState("")
  const [website, setWebsite] = useState("")
  const [id, setId] = useState("")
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
      const body: Record<string, unknown> = {
        name,
        contact_email: contactEmail,
        website: website || undefined,
        ...extra,
      }
      if (id.trim()) body.id = id.trim()
      const res = await ahaduFetch("/v1/service-providers/register", {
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
              Register service provider
            </h1>
          </div>

          <p className="text-muted-foreground text-xs">
            When DATABASE_URL is unset, the API may return 503 for this path.
          </p>
        </>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Organization</CardTitle>
          <CardDescription>
            Add optional extra keys as name/value pairs; they merge into the
            same JSON body as before.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-4 max-w-xl">
            <div className="grid gap-2">
              <Label htmlFor="sp-name">Name</Label>
              <Input
                id="sp-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="sp-email">Contact email</Label>
              <Input
                id="sp-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="sp-web">Website (optional)</Label>
              <Input
                id="sp-web"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="sp-id">id (optional)</Label>
              <Input
                id="sp-id"
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="Client-supplied UUID"
              />
            </div>
            <KeyValueBuilder
              id="sp-extra-kv"
              label="Extra fields"
              description="Optional. Values are sent as JSON: plain text, or valid JSON for structured values."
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
