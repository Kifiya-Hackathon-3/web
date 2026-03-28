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
import {
  formatAhaduErrorBody,
  isServiceProviderSubNotFoundError,
} from "@/lib/ahadu/api-errors"
import { ahaduJson } from "@/lib/ahadu/client"
import {
  serviceProviderApi,
  serviceProviderCredentialRequestsPath,
} from "@/lib/ahadu/service-provider-api"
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

export function ServiceProviderDashboard() {
  const {
    accessToken,
    serviceProviderTargetId,
    setServiceProviderTargetId,
  } = usePortalAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [listBlockedSpSub, setListBlockedSpSub] = useState(false)
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  const [providers, setProviders] = useState<Record<string, unknown>[]>([])
  const [providersLoading, setProvidersLoading] = useState(false)
  const [providersError, setProvidersError] = useState<string | null>(null)

  const listPath = useMemo(
    () => serviceProviderCredentialRequestsPath(serviceProviderTargetId),
    [serviceProviderTargetId],
  )

  const loadProviders = useCallback(async () => {
    setProvidersLoading(true)
    setProvidersError(null)
    const res = await ahaduJson<unknown>(serviceProviderApi.listServiceProviders, {
      accessToken,
    })
    if (!res.ok) {
      setProvidersError(formatAhaduErrorBody(res.body, res.status))
      setProviders([])
    } else {
      setProviders(asRecordArray(res.data))
    }
    setProvidersLoading(false)
  }, [accessToken])

  useEffect(() => {
    void loadProviders()
  }, [loadProviders])

  const loadCredentialRequests = useCallback(async () => {
    setLoading(true)
    setError(null)
    setListBlockedSpSub(false)
    const res = await ahaduJson<unknown>(listPath, { accessToken })
    if (!res.ok) {
      const msg = formatAhaduErrorBody(res.body, res.status)
      if (isServiceProviderSubNotFoundError(msg)) {
        setListBlockedSpSub(true)
        setRows([])
      } else {
        setError(msg)
        setRows([])
      }
    } else {
      setRows(asRecordArray(res.data))
    }
    setLoading(false)
  }, [accessToken, listPath])

  useEffect(() => {
    void loadCredentialRequests()
  }, [loadCredentialRequests])

  const pending = countStatus(rows, "PENDING")
  const accepted = countStatus(rows, "ACCEPTED")
  const rejected = countStatus(rows, "REJECTED")

  return (
    <>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Service provider target</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end">
            <div className="grid min-w-[200px] flex-1 gap-2">
              <Label htmlFor="sp-pick">Service providers (Bearer)</Label>
              <select
                id="sp-pick"
                className={cn(selectClass)}
                disabled={providersLoading}
                value={
                  providers.some(
                    (r) => pickString(r, "id") === serviceProviderTargetId,
                  )
                    ? (serviceProviderTargetId ?? "")
                    : ""
                }
                onChange={(e) =>
                  setServiceProviderTargetId(e.target.value || null)
                }
              >
                <option value="">
                  {providersLoading
                    ? "Loading service providers…"
                    : providers.length === 0
                      ? "No service providers (or failed to load)"
                      : "Select service provider…"}
                </option>
                {providers.map((r) => {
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
              onClick={() => void loadProviders()}
            >
              Refresh providers
            </Button>
          </div>
          {providersError ? (
            <p className="text-destructive text-xs whitespace-pre-wrap">
              {providersError}
            </p>
          ) : null}
          <div className="grid gap-2">
            <Label htmlFor="sp-target">target_service_provider_id</Label>
            <Input
              id="sp-target"
              value={serviceProviderTargetId ?? ""}
              onChange={(e) =>
                setServiceProviderTargetId(e.target.value || null)
              }
              placeholder="UUID — uses /v1/service-providers/{id}/credential-requests when set"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            className="w-fit"
            render={<Link href="/service-provider/credential-requests" />}
          >
            Open credential requests
          </Button>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            void loadProviders()
            void loadCredentialRequests()
          }}
        >
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total loaded</CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {loading ? "…" : rows.length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-xs">Rows in this response</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending</CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {loading ? "…" : pending}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-xs">Awaiting holder decision</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Accepted</CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {loading ? "…" : accepted}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-xs">Holder accepted</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Rejected</CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {loading ? "…" : rejected}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-xs">Holder declined</p>
          </CardContent>
        </Card>
      </div>

      {listBlockedSpSub ? (
        <Card className="border-amber-500/40 bg-amber-500/5 dark:border-amber-500/30 dark:bg-amber-500/10">
          <CardHeader>
            <CardTitle className="text-base">Link your organization</CardTitle>
            <CardDescription>
              Sign in with SSO as a user who has the{" "}
              <code className="text-xs">service_provider</code> role, register
              your org (same as{" "}
              <code className="text-xs">POST /v1/service-providers/register</code>
              ), then use an access token whose Keycloak{" "}
              <code className="text-xs">sub</code> matches that registration.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button
              render={<Link href="/service-provider/register" />}
            >
              Register service provider
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void loadCredentialRequests()}
            >
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : error ? (
        <p className="text-destructive text-sm whitespace-pre-wrap">{error}</p>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Recent outgoing requests</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {loading ? (
            <p className="text-muted-foreground text-sm">Loading…</p>
          ) : listBlockedSpSub ? (
            <p className="text-muted-foreground text-sm">
              Outgoing requests appear here after your organization is
              registered.
            </p>
          ) : rows.length === 0 ? (
            <p className="text-muted-foreground text-sm">No rows</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2 pr-4 font-medium">ID</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 pr-4 font-medium">Individual</th>
                  <th className="py-2 font-medium">Type</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 10).map((r, i) => (
                  <tr
                    key={pickString(r, "id", "request_id") || `sp-${i}`}
                    className="border-b border-border/60"
                  >
                    <td className="py-2 pr-4 font-mono text-xs">
                      {pickString(r, "id", "request_id") || "—"}
                    </td>
                    <td className="py-2 pr-4">{pickStatus(r) || "—"}</td>
                    <td className="py-2 pr-4 font-mono text-xs">
                      {pickString(r, "individual_id", "individualId") || "—"}
                    </td>
                    <td className="py-2">
                      {pickString(r, "credential_type", "type") || "—"}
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
