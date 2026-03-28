/**
 * Portal header session shape. Replace with real auth when available.
 */
export type PortalSessionUser = {
  name: string
  email: string
  imageUrl?: string
}

export const PLACEHOLDER_PORTAL_USER: PortalSessionUser = {
  name: 'Demo user',
  email: 'user@kifiya.com',
}
