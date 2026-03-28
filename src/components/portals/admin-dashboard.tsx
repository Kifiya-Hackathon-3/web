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
import { ahaduJson } from "@/lib/ahadu/client"
import { asRecordArray, pickString } from "@/lib/ahadu/normalize"

function isTruthy(v: unknown) {
  return v === true || v === "true" || v === 1
}

function issuerNeedsAttention(row: Record<string, unknown>) {
  const trusted = row.trusted ?? row.is_trusted ?? row.verified
  const status = String(row.status ?? row.state ?? "").toLowerCase()
  if (isTruthy(trusted)) return false
  if (status.includes("suspend")) return false
  return true
}

export function PlatformAdminDashboard() {
  const { accessToken } = usePortalAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [issuers, setIssuers] = useState<Record<string, unknown>[]>([])
  const [cases, setCases] = useState<Record<string, unknown>[]>([])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const [ir, cr] = await Promise.all([
      ahaduJson<unknown>("/v1/issuers", { accessToken }),
      ahaduJson<unknown>("/v1/admin/high-risk-cases", { accessToken }),
    ])
    const errs: string[] = []
    if (!ir.ok) {
      errs.push(ir.body || `Issuers HTTP ${ir.status}`)
      setIssuers([])
    } else {
      setIssuers(asRecordArray(ir.data))
    }
    if (!cr.ok) {
      errs.push(cr.body || `High-risk cases HTTP ${cr.status}`)
      setCases([])
    } else {
      setCases(asRecordArray(cr.data))
    }
    setError(errs.length ? errs.join("\n") : null)
    setLoading(false)
  }, [accessToken])

  useEffect(() => {
    void load()
  }, [load])

  const pendingVerify = useMemo(
    () => issuers.filter((r) => issuerNeedsAttention(r)).length,
    [issuers],
  )

  const suspended = useMemo(
    () =>
      issuers.filter((r) =>
        String(r.status ?? r.state ?? "")
          .toLowerCase()
          .includes("suspend"),
      ).length,
    [issuers],
  )

  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm">
          Issuer directory and high-risk feed (admin JWT).
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => void load()}>
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Issuers loaded</CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {loading ? "…" : issuers.length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-xs">GET /v1/issuers</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending attention</CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {loading ? "…" : pendingVerify}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-xs">
              Heuristic: not clearly trusted
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>High-risk cases</CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {loading ? "…" : cases.length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Suspended (heuristic)</CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {loading ? "…" : suspended}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-xs">Status contains suspend</p>
          </CardContent>
        </Card>
      </div>

      {error ? (
        <p className="text-destructive text-sm whitespace-pre-wrap">{error}</p>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Issuers snapshot</CardTitle>
          <CardDescription>Up to 8 rows.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {loading ? (
            <p className="text-muted-foreground text-sm">Loading…</p>
          ) : issuers.length === 0 ? (
            <p className="text-muted-foreground text-sm">No issuers returned.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2 pr-4 font-medium">ID</th>
                  <th className="py-2 pr-4 font-medium">Name</th>
                  <th className="py-2 font-medium">Status / trusted</th>
                </tr>
              </thead>
              <tbody>
                {issuers.slice(0, 8).map((r, i) => (
                  <tr
                    key={pickString(r, "id", "issuer_reference_id") || `iss-${i}`}
                    className="border-b border-border/60"
                  >
                    <td className="py-2 pr-4 font-mono text-xs">
                      {pickString(r, "id", "issuer_reference_id") || "—"}
                    </td>
                    <td className="py-2 pr-4">
                      {pickString(r, "legal_name", "name", "display_name") || "—"}
                    </td>
                    <td className="py-2 text-xs">
                      {String(r.status ?? r.state ?? "—")}{" "}
                      {isTruthy(r.trusted ?? r.is_trusted) ? "(trusted)" : ""}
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
