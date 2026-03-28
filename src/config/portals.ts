export type PortalSlug = "issuer" | "service-provider" | "platform-admin"

export type PortalNavIcon =
  | "dashboard"
  | "inbox"
  | "send"
  | "shield"
  | "alert"
  | "user-plus"
  | "building"

export type PortalNavItem = {
  href: string
  label: string
  icon: PortalNavIcon
}

export type PortalConfig = {
  slug: PortalSlug
  name: string
  shortDescription: string
  kpis: { label: string; value: string; hint: string }[]
  nav: PortalNavItem[]
}

export const PORTALS: Record<PortalSlug, PortalConfig> = {
  issuer: {
    slug: "issuer",
    name: "Issuer portal",
    shortDescription:
      "Trusted issuers review credential requests and issue credentials (Ahadu API memory-backed flows).",
    kpis: [
      { label: "Queue (submitted)", value: "—", hint: "From credentials API" },
      { label: "Approved", value: "—", hint: "Ready to issue" },
      { label: "Issued (session)", value: "—", hint: "Approx. from queue" },
      { label: "Issuer target", value: "—", hint: "Set on Credential queue" },
    ],
    nav: [
      { href: "/issuer/dashboard", label: "Dashboard", icon: "dashboard" },
      {
        href: "/issuer/credential-requests",
        label: "Credential queue",
        icon: "inbox",
      },
      { href: "/issuer/issue", label: "Issue credential", icon: "send" },
    ],
  },
  "service-provider": {
    slug: "service-provider",
    name: "Service provider portal",
    shortDescription: "Register your organization.",
    kpis: [
      { label: "Outgoing requests", value: "—", hint: "GET credential-requests" },
      { label: "Pending", value: "—", hint: "Status PENDING" },
      { label: "Accepted", value: "—", hint: "Holder accepted" },
      { label: "Rejected", value: "—", hint: "Holder declined" },
    ],
    nav: [
      {
        href: "/service-provider/dashboard",
        label: "Dashboard",
        icon: "dashboard",
      },
      {
        href: "/service-provider/credential-requests",
        label: "Credential requests",
        icon: "send",
      },
    ],
  },
  "platform-admin": {
    slug: "platform-admin",
    name: "Platform admin portal",
    shortDescription: "",
    kpis: [
      { label: "Issuers (loaded)", value: "—", hint: "GET /v1/issuers" },
      { label: "Pending verification", value: "—", hint: "Not trusted / pending" },
      { label: "High-risk cases", value: "—", hint: "Admin case queue" },
      { label: "Suspended", value: "—", hint: "From issuer list" },
    ],
    nav: [
      {
        href: "/platform-admin/dashboard",
        label: "Dashboard",
        icon: "dashboard",
      },
      {
        href: "/platform-admin/register/issuer",
        label: "Register issuer",
        icon: "user-plus",
      },
      {
        href: "/platform-admin/register/service-provider",
        label: "Register SP",
        icon: "building",
      },
      {
        href: "/platform-admin/issuers",
        label: "Issuers",
        icon: "shield",
      },
      {
        href: "/platform-admin/high-risk",
        label: "High risk",
        icon: "alert",
      },
    ],
  },
}

export const PORTAL_SLUGS = Object.keys(PORTALS) as PortalSlug[]

/** Primary entry for a portal (dashboard). */
export function portalDashboardHref(slug: PortalSlug): string {
  switch (slug) {
    case "issuer":
      return "/issuer/dashboard"
    case "service-provider":
      return "/service-provider/dashboard"
    case "platform-admin":
      return "/platform-admin/dashboard"
  }
}
