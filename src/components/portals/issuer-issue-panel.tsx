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
import { Textarea } from "@/components/ui/textarea"
import { ahaduFetch } from "@/lib/ahadu/client"
import { issuerApi } from "@/lib/ahadu/issuer-api"
import {
  createKeyValueRow,
  pairsToRecord,
  type KeyValueRow,
} from "@/lib/key-value-pairs"

export function IssuerIssuePanel() {
  const { accessToken, issuerTargetId } = usePortalAuth()
  const [requestId, setRequestId] = useState("")
  const [credentialType, setCredentialType] = useState("")
  const [jwt, setJwt] = useState("")
  const [issuerClaimPairs, setIssuerClaimPairs] = useState<KeyValueRow[]>(
    () => [createKeyValueRow()],
  )
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const issuerId = issuerTargetId?.trim()
    if (!issuerId) {
      setError("Set issuer target id (dashboard or queue page) first.")
      return
    }
    if (!requestId.trim()) {
      setError("request_id is required (OpenAPI IssueCredentialRequest).")
      return
    }
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const body: Record<string, unknown> = {
        request_id: requestId.trim(),
      }
      if (credentialType.trim()) {
        body.credential_type = credentialType.trim()
      }
      if (jwt.trim()) {
        body.signed_credential_jwt = jwt.trim()
      }
      const issuer_claims = pairsToRecord(issuerClaimPairs)
      if (Object.keys(issuer_claims).length > 0) {
        body.issuer_claims = issuer_claims
      }
      const res = await ahaduFetch(issuerApi.issueCredential(issuerId), {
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
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Issue credential
        </h1>
        <p className="text-muted-foreground text-sm">
          POST {issuerApi.issueCredential("{issuerId}")} — only{" "}
          <code className="text-xs">request_id</code> is required; other fields
          per OpenAPI <code className="text-xs">IssueCredentialRequest</code>.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Issue payload</CardTitle>
          <CardDescription>
            Session <code className="text-xs">target_issuer_id</code>:{" "}
            {issuerTargetId?.trim() || "not set"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid gap-4 max-w-2xl">
            <div className="grid gap-2">
              <Label htmlFor="req">request_id</Label>
              <Input
                id="req"
                value={requestId}
                onChange={(e) => setRequestId(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ctype">credential_type (optional)</Label>
              <Input
                id="ctype"
                value={credentialType}
                onChange={(e) => setCredentialType(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <KeyValueBuilder
                id="claims"
                label="issuer_claims (optional)"
                description="Key/value rows are merged into a JSON object on submit (plain text or JSON per value)."
                pairs={issuerClaimPairs}
                onChange={setIssuerClaimPairs}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="jwt">signed_credential_jwt (optional)</Label>
              <Textarea
                id="jwt"
                value={jwt}
                onChange={(e) => setJwt(e.target.value)}
                className="font-mono text-xs min-h-32"
                placeholder="Paste VC JWT when your API expects it"
              />
            </div>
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
              {busy ? "Issuing…" : "Issue"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </>
  )
}
