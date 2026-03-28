"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"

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
import { ahaduJson } from "@/lib/ahadu/client"
import { credentialRequestsListQuery, issuerApi } from "@/lib/ahadu/issuer-api"
import {
  asRecordArray,
  pickStatus,
  pickString,
} from "@/lib/ahadu/normalize"
import { cn } from "@/lib/utils"

function countStatus(rows: Record<string, unknown>[], s: string) {
  return rows.filter(
    (r) => pickStatus(r).toUpperCase() === s.toUpperCase(),
  ).length
}

const selectClass =
  "border-input bg-background h-8 w-full min-w-0 rounded-lg border px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"

export function IssuerDashboard() {
  const { accessToken, issuerTargetId, setIssuerTargetId } = usePortalAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  const [statusFilter, setStatusFilter] = useState("")
  const [issuers, setIssuers] = useState<Record<string, unknown>[]>([])
  const [issuersLoading, setIssuersLoading] = useState(false)
  const [issuersError, setIssuersError] = useState<string | null>(null)

  const query = useMemo(() => {
    if (!issuerTargetId?.trim()) return ""
    return credentialRequestsListQuery({
      targetIssuerId: issuerTargetId.trim(),
      status: statusFilter || undefined,
    })
  }, [issuerTargetId, statusFilter])

  const loadIssuers = useCallback(async () => {
    setIssuersLoading(true)
    setIssuersError(null)
    const res = await ahaduJson<unknown>(issuerApi.listIssuers, {
      accessToken,
    })
    if (!res.ok) {
      setIssuersError(res.body || `HTTP ${res.status}`)
      setIssuers([])
    } else {
      setIssuers(asRecordArray(res.data))
    }
    setIssuersLoading(false)
  }, [accessToken])

  useEffect(() => {
    void loadIssuers()
  }, [loadIssuers])

  useEffect(() => {
    if (!issuerTargetId?.trim()) {
      setRows([])
      return
    }
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError(null)
      const res = await ahaduJson<unknown>(
        `${issuerApi.listCredentialRequests}${query}`,
        { accessToken },
      )
      if (cancelled) return
      if (!res.ok) {
        setError(res.body || `HTTP ${res.status}`)
        setRows([])
      } else {
        setRows(asRecordArray(res.data))
      }
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [accessToken, issuerTargetId, query])

  const submitted = countStatus(rows, "SUBMITTED")
  const approved = countStatus(rows, "APPROVED")
  const draft = countStatus(rows, "DRAFT")
  const issuedHint = rows.filter((r) =>
    ["ISSUED", "COMPLETED", "DONE"].includes(pickStatus(r).toUpperCase()),
  ).length

  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Issuer target</CardTitle>
          <CardDescription>
            GET {issuerApi.listIssuers} — pick an id, or paste{" "}
            <code className="text-xs">id</code> from register (201).
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end">
            <div className="grid min-w-[200px] flex-1 gap-2">
              <Label htmlFor="issuer-pick">Issuers (Bearer)</Label>
              <select
                id="issuer-pick"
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
                  {issuersLoading
                    ? "Loading issuers…"
                    : issuers.length === 0
                      ? "No issuers (or failed to load)"
                      : "Select issuer…"}
                </option>
                {issuers.map((r) => {
                  const id = pickString(r, "id")
                  const label =
                    pickString(r, "name", "organization") || id || "—"
                  return (
                    <option key={id || label} value={id}>
                      {label}
                      {id ? ` (${id.slice(0, 8)}…)` : ""}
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
          {issuersError ? (
            <p className="text-destructive text-xs whitespace-pre-wrap">
              {issuersError}
            </p>
          ) : null}
          <div className="grid gap-2">
            <Label htmlFor="issuer-target">target_issuer_id</Label>
            <Input
              id="issuer-target"
              value={issuerTargetId ?? ""}
              onChange={(e) => setIssuerTargetId(e.target.value || null)}
              placeholder="UUID — used for GET credentials/requests & review paths"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="dash-status">status filter (optional)</Label>
            <select
              id="dash-status"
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
          <Button
            type="button"
            variant="outline"
            className="w-fit"
            render={<Link href="/issuer/credential-requests" />}
          >
            Open queue
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Submitted</CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {loading ? "…" : submitted}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-xs">
              Awaiting issuer review
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Approved</CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {loading ? "…" : approved}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-xs">Ready to issue</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Drafts</CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {loading ? "…" : draft}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-xs">
              Not yet submitted by subject
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Issued-ish</CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {loading ? "…" : issuedHint}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-xs">
              Rows with issued-like status if returned by API
            </p>
          </CardContent>
        </Card>
      </div>

      {error ? (
        <p className="text-destructive text-sm whitespace-pre-wrap">{error}</p>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Recent requests</CardTitle>
          <CardDescription>
            GET {issuerApi.listCredentialRequests}
            {query ? query : ""} — snapshot (max 8).
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {!issuerTargetId?.trim() ? (
            <p className="text-muted-foreground text-sm">
              Set issuer target to load rows.
            </p>
          ) : loading ? (
            <p className="text-muted-foreground text-sm">Loading…</p>
          ) : rows.length === 0 ? (
            <p className="text-muted-foreground text-sm">No rows returned.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2 pr-4 font-medium">ID</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 pr-4 font-medium">Type</th>
                  <th className="py-2 font-medium">Subject</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 8).map((r, i) => (
                  <tr
                    key={pickString(r, "id", "request_id") || String(i)}
                    className="border-b border-border/60"
                  >
                    <td className="py-2 pr-4 font-mono text-xs">
                      {pickString(r, "id", "request_id") || "—"}
                    </td>
                    <td className="py-2 pr-4">{pickStatus(r) || "—"}</td>
                    <td className="py-2 pr-4">
                      {pickString(r, "type", "credential_type") || "—"}
                    </td>
                    <td className="py-2 font-mono text-xs">
                      {pickString(r, "subject_id", "subjectId") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </>
  )
}
