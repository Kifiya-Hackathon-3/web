import Link from "next/link"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { PORTAL_SLUGS, PORTALS, portalDashboardHref } from "@/config/portals"

export default function HomePage() {
  return (
    <div className="bg-muted/30 flex min-h-svh flex-col items-center justify-center px-6 py-12 md:py-16">
      <div className="mx-auto w-full max-w-5xl space-y-12 md:space-y-16">
        <div className="space-y-3 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">
            ahadu admin{' '}
            <span className="text-brand-secondary">portals</span>
          </h1>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {PORTAL_SLUGS.map((slug) => {
            const p = PORTALS[slug]
            return (
              <Card
                key={slug}
                className="flex flex-col border-t-4 border-t-brand-secondary"
              >
                <CardHeader>
                  <CardTitle>{p.name}</CardTitle>
                  {p.shortDescription ? (
                    <CardDescription>{p.shortDescription}</CardDescription>
                  ) : null}
                </CardHeader>
                <CardFooter>
                  <Button
                    variant="secondary"
                    className="w-full"
                    render={<Link href={portalDashboardHref(slug)} />}
                  >
                    Open portal
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
