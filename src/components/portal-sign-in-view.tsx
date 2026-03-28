"use client"

import Link from "next/link"
import { BadgeCheck, Building2, Shield } from "lucide-react"

import { AhaduSignInForm } from "@/components/ahadu-sign-in-form"
import { Button } from "@/components/ui/button"
import type { PortalSlug } from "@/config/portals"
import { PORTALS, portalDashboardHref } from "@/config/portals"
import { cn } from "@/lib/utils"

type SignInBlock = {
  tagline: string
  bullets: string[]
  dashboardHref: string
  dashboardLabel: string
  shellClass: string
  iconWrapClass: string
  Icon: typeof Shield
}

const SIGN_IN: Record<PortalSlug, SignInBlock> = {
  issuer: {
    tagline: "Trusted issuers — review queues and issue credentials.",
    bullets: [
      "Sign in with the identity account your API expects for issuer routes.",
      "Then open the dashboard and set target issuer id to load your queue.",
    ],
    dashboardHref: "/issuer/dashboard",
    dashboardLabel: "Issuer dashboard",
    shellClass: "border-t-4 border-t-primary",
    iconWrapClass: "bg-primary/10 text-primary",
    Icon: BadgeCheck,
  },
  "service-provider": {
    tagline: "Service providers — manage outgoing holder credential requests.",
    bullets: [
      "Use a JWT linked to your registered service provider (Keycloak sub).",
      "Create and track requests once DATABASE_URL is enabled on the API.",
    ],
    dashboardHref: "/service-provider/dashboard",
    dashboardLabel: "Service provider dashboard",
    shellClass: "border-t-4 border-t-brand-secondary",
    iconWrapClass: "bg-brand-secondary/15 text-brand-dark",
    Icon: Building2,
  },
  "platform-admin": {
    tagline: "Platform administration — issuers, risk, and onboarding.",
    bullets: [
      "Admin JWT required for verify, suspend, and high-risk endpoints.",
      "Register issuers or SPs from the sidebar after you are signed in.",
    ],
    dashboardHref: "/platform-admin/dashboard",
    dashboardLabel: "Admin dashboard",
    shellClass: "border-t-4 border-t-brand-dark",
    iconWrapClass:
      "bg-brand-dark/10 text-brand-dark dark:bg-muted dark:text-foreground",
    Icon: Shield,
  },
}

export function PortalSignInView({ slug }: { slug: PortalSlug }) {
  const portal = PORTALS[slug]
  const s = SIGN_IN[slug]
  const Icon = s.Icon

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-8 md:py-12">
      <div
        className={cn(
          "bg-card text-card-foreground ring-foreground/10 rounded-xl border shadow-sm ring-1",
          s.shellClass,
        )}
      >
        <div className="space-y-6 p-6 md:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
            <div
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-xl",
                s.iconWrapClass,
              )}
            >
              <Icon className="size-6" aria-hidden />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                {portal.name}
              </p>
              <h1 className="font-heading text-2xl font-semibold tracking-tight">
                Sign in
              </h1>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {s.tagline}
              </p>
            </div>
          </div>

          <ul className="text-muted-foreground list-inside list-disc space-y-1.5 text-sm">
            {s.bullets.map((line) => (
              <li key={line} className="leading-snug">
                {line}
              </li>
            ))}
          </ul>

          <AhaduSignInForm
            showHeader={false}
            idPrefix={slug}
            submitLabel="Sign in"
            submitBusyLabel="Signing in…"
            successDashboardHref={s.dashboardHref}
            successDashboardLabel={s.dashboardLabel}
          />

          <div className="border-border flex flex-wrap items-center gap-2 border-t pt-6">
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground h-auto px-2 py-1"
              render={<Link href="/" />}
            >
              All portals
            </Button>
            {slug !== "issuer" ? (
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground h-auto px-2 py-1"
                render={<Link href={portalDashboardHref("issuer")} />}
              >
                Issuer sign in
              </Button>
            ) : null}
            {slug !== "service-provider" ? (
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground h-auto px-2 py-1"
                render={<Link href={portalDashboardHref("service-provider")} />}
              >
                SP sign in
              </Button>
            ) : null}
            {slug !== "platform-admin" ? (
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground h-auto px-2 py-1"
                render={<Link href={portalDashboardHref("platform-admin")} />}
              >
                Admin sign in
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}

