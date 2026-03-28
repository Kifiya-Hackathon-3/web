import { Suspense } from "react"

import { RegistrationHub } from "@/components/registration-hub"

export default function CombinedRegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="text-muted-foreground flex min-h-svh items-center justify-center text-sm">
          Loading…
        </div>
      }
    >
      <RegistrationHub />
    </Suspense>
  )
}
