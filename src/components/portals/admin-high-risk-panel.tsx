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
import { ahaduJson } from "@/lib/ahadu/client"
import { asRecordArray, pickString } from "@/lib/ahadu/normalize"

export function AdminHighRiskPanel() {
  const { accessToken } = usePortalAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<Record<string, unknown>[]>([])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const res = await ahaduJson<unknown>("/v1/admin/high-risk-cases", {
      accessToken,
    })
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

  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">High risk</h1>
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
          <CardTitle>Cases</CardTitle>
          <CardDescription>
            {loading ? "Loading" : `${rows.length} row(s)`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {rows.length === 0 && !loading ? (
            <p className="text-muted-foreground text-sm">No cases returned.</p>
          ) : (
            rows.map((r, i) => (
              <pre
                key={pickString(r, "id", "case_id") || `case-${i}`}
                className="bg-muted max-h-64 overflow-auto rounded-md p-3 text-xs"
              >
                {JSON.stringify(r, null, 2)}
              </pre>
            ))
          )}
        </CardContent>
      </Card>
    </>
  )
}
