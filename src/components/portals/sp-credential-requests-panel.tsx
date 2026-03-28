"use client"

import { useCallback, useEffect, useState } from "react"

import { formatAhaduErrorBody } from "@/lib/ahadu/api-errors"
import { ahaduJson } from "@/lib/ahadu/client"
import { serviceProviderCredentialRequestsPath } from "@/lib/ahadu/service-provider-api"
import {
  asRecordArray,
  pickStatus,
  pickString,
} from "@/lib/ahadu/normalize"

/** Full collection list, no `Authorization` header. */
const LIST_PATH = serviceProviderCredentialRequestsPath(null)

function formatClaims(row: Record<string, unknown>): string {
  const c =
    row.claims ??
    row.request_claims ??
    row.requestClaims ??
    row.credential_claims
  if (c === null || c === undefined) return "—"
  if (typeof c === "string") return c
  if (typeof c === "object") {
    try {
      return JSON.stringify(c, null, 2)
    } catch {
      return String(c)
    }
  }
  return String(c)
}

export function SpCredentialRequestsPanel() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<Record<string, unknown>[]>([])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const res = await ahaduJson<unknown>(LIST_PATH, { accessToken: null })
    if (!res.ok) {
      setError(formatAhaduErrorBody(res.body, res.status))
      setRows([])
    } else {
      setRows(asRecordArray(res.data))
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return (
    <div className="overflow-x-auto">
      {error ? (
        <p className="text-destructive mb-4 text-sm whitespace-pre-wrap">
          {error}
        </p>
      ) : null}
      <table className="w-full min-w-[56rem] text-left text-sm">
        <thead>
          <tr className="border-b">
            <th className="py-2 pr-4 align-top font-medium">ID</th>
            <th className="py-2 pr-4 align-top font-medium">Status</th>
            <th className="py-2 pr-4 align-top font-medium">Individual</th>
            <th className="py-2 pr-4 align-top font-medium">Type</th>
            <th className="py-2 align-top font-medium">Claims</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td
                colSpan={5}
                className="text-muted-foreground py-6 text-center"
              >
                Loading…
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td
                colSpan={5}
                className="text-muted-foreground py-6 text-center"
              >
                No rows
              </td>
            </tr>
          ) : (
            rows.map((r, i) => (
              <tr
                key={pickString(r, "id", "request_id") || `row-${i}`}
                className="border-b border-border/60"
              >
                <td className="max-w-[10rem] py-2 pr-4 align-top font-mono text-xs break-all">
                  {pickString(r, "id", "request_id") || "—"}
                </td>
                <td className="py-2 pr-4 align-top whitespace-nowrap">
                  {pickStatus(r) || "—"}
                </td>
                <td className="max-w-[10rem] py-2 pr-4 align-top font-mono text-xs break-all">
                  {pickString(r, "individual_id", "individualId") || "—"}
                </td>
                <td className="max-w-[12rem] py-2 pr-4 align-top break-words">
                  {pickString(r, "credential_type", "type") || "—"}
                </td>
                <td className="min-w-[16rem] py-2 align-top">
                  <pre className="text-muted-foreground max-h-64 max-w-2xl overflow-auto rounded-md border border-border/60 bg-muted/30 p-2 font-mono text-xs whitespace-pre-wrap break-words">
                    {formatClaims(r)}
                  </pre>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
