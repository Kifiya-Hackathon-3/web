"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { usePortalAuth } from "@/components/portal-auth-context"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ahaduFetch, ahaduJson } from "@/lib/ahadu/client"
import { credentialRequestsListQuery, issuerApi } from "@/lib/ahadu/issuer-api"
import {
  asRecordArray,
  pickStatus,
  pickString,
} from "@/lib/ahadu/normalize"
import { cn } from "@/lib/utils"

const selectClass =
  "border-input bg-background h-8 w-full min-w-0 rounded-lg border px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"

const defaultClaimsJson = `{
  "data": {
    "name": "",
    "description": "",
    "note": "",
    "image": ""
  }
}`

export function IssuerCredentialQueue() {
  const { accessToken, issuerTargetId, setIssuerTargetId } = usePortalAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  const [reviewMessage, setReviewMessage] = useState("Approved via portal")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState("")
  const [issuers, setIssuers] = useState<Record<string, unknown>[]>([])
  const [issuersLoading, setIssuersLoading] = useState(false)
  const [createSubjectId, setCreateSubjectId] = useState("")
  const [createType, setCreateType] = useState("identity_verification")
  const [createTargetIssuerId, setCreateTargetIssuerId] = useState("")
  const [createClaimsJson, setCreateClaimsJson] = useState(defaultClaimsJson)
  const [creating, setCreating] = useState(false)

  const query = useMemo(() => {
    if (!issuerTargetId?.trim()) return ""
    return credentialRequestsListQuery({
      targetIssuerId: issuerTargetId.trim(),
      status: statusFilter || undefined,
    })
  }, [issuerTargetId, statusFilter])

  const loadIssuers = useCallback(async () => {
    setIssuersLoading(true)
    const res = await ahaduJson<unknown>(issuerApi.listIssuers, {
      accessToken,
    })
    if (res.ok) {
      setIssuers(asRecordArray(res.data))
    } else {
      setIssuers([])
    }
    setIssuersLoading(false)
  }, [accessToken])

  useEffect(() => {
    void loadIssuers()
  }, [loadIssuers])

  useEffect(() => {
    const t = issuerTargetId?.trim()
    if (t) setCreateTargetIssuerId(t)
  }, [issuerTargetId])

  const load = useCallback(async () => {
    if (!issuerTargetId?.trim()) {
      setRows([])
      return
    }
    setLoading(true)
    setError(null)
    const res = await ahaduJson<unknown>(
      `${issuerApi.listCredentialRequests}${query}`,
      { accessToken },
    )
    if (!res.ok) {
      setError(res.body || `HTTP ${res.status}`)
      setRows([])
    } else {
      setRows(asRecordArray(res.data))
    }
    setLoading(false)
  }, [accessToken, issuerTargetId, query])

  useEffect(() => {
    void load()
  }, [load])

  async function submitDraft(id: string) {
    setBusyId(id)
    setError(null)
    try {
      const res = await ahaduFetch(issuerApi.submitCredentialRequest(id), {
        method: "POST",
        accessToken,
        body: "{}",
      })
      const t = await res.text()
      if (!res.ok) {
        setError(t || `HTTP ${res.status}`)
        return
      }
      await load()
    } finally {
      setBusyId(null)
    }
  }

  async function review(
    requestId: string,
    decision: "APPROVED" | "REJECTED",
  ) {
    const issuerId = issuerTargetId?.trim()
    if (!issuerId) {
      setError("Set issuer target id first.")
      return
    }
    const msg = reviewMessage.trim()
    if (!msg) {
      setError("Review message is required (OpenAPI ReviewCredReqRequest).")
      return
    }
    setBusyId(requestId)
    setError(null)
    try {
      const res = await ahaduFetch(
        issuerApi.reviewCredentialRequest(issuerId, requestId),
        {
          method: "POST",
          accessToken,
          body: JSON.stringify({
            decision,
            message: msg,
          }),
        },
      )
      const t = await res.text()
      if (!res.ok) {
        setError(t || `HTTP ${res.status}`)
        return
      }
      await load()
    } finally {
      setBusyId(null)
    }
  }

  async function createCredentialRequest(e: React.FormEvent) {
    e.preventDefault()
    const subject = createSubjectId.trim()
    const target = createTargetIssuerId.trim()
    if (!subject) {
      setError("subject_id is required.")
      return
    }
    if (!target) {
      setError("target_issuer_id is required.")
      return
    }
    let claims: unknown = {}
    const rawClaims = createClaimsJson.trim()
    if (rawClaims) {
      try {
        claims = JSON.parse(rawClaims) as unknown
      } catch {
        setError("claims must be valid JSON.")
        return
      }
    }
    setCreating(true)
    setError(null)
    try {
      const body = {
        subject_id: subject,
        type: createType.trim() || "identity_verification",
        target_issuer_id: target,
        claims,
      }
      const res = await ahaduFetch(issuerApi.createCredentialRequest, {
        method: "POST",
        accessToken,
        body: JSON.stringify(body),
      })
      const t = await res.text()
      if (!res.ok) {
        setError(t || `HTTP ${res.status}`)
        return
      }
      await load()
    } finally {
      setCreating(false)
    }
  }

  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Credential queue
        </h1>
        <p className="text-muted-foreground text-sm">
          List and act on credential requests for{" "}
          <code className="text-xs">target_issuer_id</code> (trusted issuer).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Create credential request</CardTitle>
          <CardDescription>
            POST <code className="text-xs">{issuerApi.createCredentialRequest}</code>
            — same shape as your curl; Bearer token should be the{" "}
            <span className="font-medium">subject</span> (holder) JWT.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => void createCredentialRequest(e)}
            className="grid max-w-2xl gap-4"
          >
            <div className="grid gap-2">
              <Label htmlFor="cr-subject">subject_id</Label>
              <Input
                id="cr-subject"
                value={createSubjectId}
                onChange={(e) => setCreateSubjectId(e.target.value)}
                placeholder="UUID (Keycloak sub)"
                className="font-mono text-xs"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="cr-type">type</Label>
              <Input
                id="cr-type"
                value={createType}
                onChange={(e) => setCreateType(e.target.value)}
                placeholder="identity_verification"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="cr-target">target_issuer_id</Label>
              <Input
                id="cr-target"
                value={createTargetIssuerId}
                onChange={(e) => setCreateTargetIssuerId(e.target.value)}
                placeholder="iss_…"
                className="font-mono text-xs"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="cr-claims">claims (JSON object)</Label>
              <Textarea
                id="cr-claims"
                value={createClaimsJson}
                onChange={(e) => setCreateClaimsJson(e.target.value)}
                className="font-mono min-h-40 text-xs"
                spellCheck={false}
              />
            </div>
            <Button type="submit" disabled={creating} className="w-fit">
              {creating ? "Creating…" : "Create request"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Target issuer & filters</CardTitle>
          <CardDescription>
            Review body requires <code className="text-xs">decision</code> and{" "}
            <code className="text-xs">message</code>.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end">
            <div className="grid min-w-[200px] flex-1 gap-2">
              <Label htmlFor="q-issuer-pick">Issuers</Label>
              <select
                id="q-issuer-pick"
                className={cn(selectClass)}
                disabled={issuersLoading}
                value={
                  issuers.some(
                    (r) => pickString(r, "id") === issuerTargetId,
                  )
                    ? (issuerTargetId ?? "")
                    : ""
                }
                onChange={(e) =>
                  setIssuerTargetId(e.target.value || null)
                }
              >
                <option value="">
                  {issuersLoading ? "Loading…" : "Select issuer…"}
                </option>
                {issuers.map((r) => {
                  const id = pickString(r, "id")
                  const label =
                    pickString(r, "name", "organization") || id || "—"
                  return (
                    <option key={id || label} value={id}>
                      {label}
                    </option>
                  )
                })}
              </select>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void loadIssuers()}
            >
              Refresh issuers
            </Button>
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="issuer-target-q">target_issuer_id</Label>
              <Input
                id="issuer-target-q"
                value={issuerTargetId ?? ""}
                onChange={(e) => setIssuerTargetId(e.target.value || null)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="q-status">status (query)</Label>
              <select
                id="q-status"
                className={selectClass}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All</option>
                <option value="DRAFT">DRAFT</option>
                <option value="SUBMITTED">SUBMITTED</option>
                <option value="APPROVED">APPROVED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="review-msg">Review message</Label>
            <Textarea
              id="review-msg"
              value={reviewMessage}
              onChange={(e) => setReviewMessage(e.target.value)}
              className="min-h-[72px]"
              required
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => void load()}>
          Refresh
        </Button>
      </div>

      {error ? (
        <p className="text-destructive text-sm whitespace-pre-wrap">{error}</p>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Requests</CardTitle>
          <CardDescription>
            {loading
              ? "Loading…"
              : `${rows.length} row(s)`}
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {!issuerTargetId?.trim() ? (
            <p className="text-muted-foreground text-sm">
              Set issuer target to load rows.
            </p>
          ) : rows.length === 0 && !loading ? (
            <p className="text-muted-foreground text-sm">No rows.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2 pr-4 font-medium">ID</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 pr-4 font-medium">Type</th>
                  <th className="py-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const id = pickString(r, "id", "request_id")
                  const st = pickStatus(r).toUpperCase()
                  return (
                    <tr
                      key={id || `row-${i}`}
                      className="border-b border-border/60"
                    >
                      <td className="py-2 pr-4 font-mono text-xs">{id || "—"}</td>
                      <td className="py-2 pr-4">{pickStatus(r) || "—"}</td>
                      <td className="py-2 pr-4">
                        {pickString(r, "type", "credential_type") || "—"}
                      </td>
                      <td className="py-2">
                        <div className="flex flex-wrap gap-2">
                          {st === "DRAFT" && id ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={busyId === id}
                              onClick={() => void submitDraft(id)}
                            >
                              Submit
                            </Button>
                          ) : null}
                          {st === "SUBMITTED" && id ? (
                            <>
                              <Button
                                size="sm"
                                disabled={busyId === id}
                                onClick={() => void review(id, "APPROVED")}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                disabled={busyId === id}
                                onClick={() => void review(id, "REJECTED")}
                              >
                                Reject
                              </Button>
                            </>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </>
  )
}
