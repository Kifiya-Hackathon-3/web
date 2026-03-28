"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"

import { IssuerRegisterPanel } from "@/components/portals/issuer-register-panel"
import { SpRegisterPanel } from "@/components/portals/sp-register-panel"
import { cn } from "@/lib/utils"

export function RegistrationHub() {
  const searchParams = useSearchParams()
  const portal =
    searchParams.get("portal") === "service-provider"
      ? "service-provider"
      : "issuer"

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8 md:py-12">
      <header className="border-border flex flex-col gap-6 border-b pb-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              Registration
            </h1>
            <p className="text-muted-foreground mt-1 max-w-lg text-sm">
              Same flows as the issuer and service-provider portals; pick a form
              below.
            </p>
          </div>
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground text-sm underline-offset-4 hover:underline"
          >
            Home
          </Link>
        </div>
        <nav
          className="flex flex-wrap gap-2"
          aria-label="Registration type"
        >
          <Link
            href="/register?portal=issuer"
            className={cn(
              "rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors",
              portal === "issuer"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:bg-muted/80",
            )}
          >
            Issuer registration
          </Link>
          <Link
            href="/register?portal=service-provider"
            className={cn(
              "rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors",
              portal === "service-provider"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:bg-muted/80",
            )}
          >
            Service provider registration
          </Link>
        </nav>
      </header>

      <section aria-labelledby="registration-form-heading" className="space-y-2">
        <h2 id="registration-form-heading" className="sr-only">
          {portal === "issuer"
            ? "Issuer registration form"
            : "Service provider registration form"}
        </h2>
        {portal === "issuer" ? (
          <IssuerRegisterPanel embedded />
        ) : (
          <SpRegisterPanel embedded />
        )}
      </section>
    </div>
  )
}
