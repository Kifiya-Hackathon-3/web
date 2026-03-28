"use client"

import { useCallback, useEffect, useState } from "react"

import { usePortalAuth } from "@/components/portal-auth-context"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ahaduFetch, ahaduJson } from "@/lib/ahadu/client"
import { asRecordArray, pickString } from "@/lib/ahadu/normalize"

export function AdminIssuersPanel() {
  const { accessToken } = usePortalAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const res = await ahaduJson<unknown>("/v1/issuers", { accessToken })
    if (!res.ok) {
      setError(res.body || `HTTP ${res.status}`)
      setRows([])
    } else {
      setRows(asRecordArray(res.data))
    }
    setLoading(false)
  }, [accessToken])

  useEffect(() => {
    void load()
  }, [load])

  async function verify(id: string) {
    setBusyId(id)
    setError(null)
    try {
      const res = await ahaduFetch(
        `/v1/issuers/${encodeURIComponent(id)}/verify`,
        {
          method: "POST",
          accessToken,
          body: "{}",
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

  async function suspend(id: string) {
    setBusyId(id)
    setError(null)
    try {
      const res = await ahaduFetch(
        `/v1/issuers/${encodeURIComponent(id)}/suspend`,
        {
          method: "POST",
          accessToken,
          body: "{}",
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

  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Issuers</h1>
        <p className="text-muted-foreground text-sm">
          Verify or suspend issuers (admin JWT).
        </p>
      </div>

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
          <CardTitle>Directory</CardTitle>
          <CardDescription>
            {loading ? "Loading" : `${rows.length} issuer(s)`}
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {rows.length === 0 && !loading ? (
            <p className="text-muted-foreground text-sm">No rows.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2 pr-4 font-medium">ID</th>
                  <th className="py-2 pr-4 font-medium">Name</th>
                  <th className="py-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const id = pickString(
                    r,
                    "id",
                    "issuer_id",
                    "issuer_reference_id",
                    "uuid",
                  )
                  return (
                    <tr
                      key={id || `iss-${i}`}
                      className="border-b border-border/60"
                    >
                      <td className="py-2 pr-4 font-mono text-xs">
                        {id || "-"}
                      </td>
                      <td className="py-2 pr-4">
                        {pickString(r, "legal_name", "name", "display_name") ||
                          "-"}
                      </td>
                      <td className="py-2">
                        <div className="flex flex-wrap gap-2">
                          {id ? (
                            <>
                              <Button
                                size="sm"
                                disabled={busyId === id}
                                onClick={() => void verify(id)}
                              >
                                Verify
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                disabled={busyId === id}
                                onClick={() => void suspend(id)}
                              >
                                Suspend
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

