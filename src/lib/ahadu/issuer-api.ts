/**
 * Issuer + credential-request paths aligned with Ahadu OpenAPI
 * (`GET /docs/swagger_spec`).
 */

export const issuerApi = {
  register: "/v1/issuers/register",
  listIssuers: "/v1/issuers",
  getIssuer: (id: string) => `/v1/issuers/${encodeURIComponent(id)}`,
  /** Holder / subject creates a draft request (Bearer = subject). */
  createCredentialRequest: "/v1/credentials/requests",
  listCredentialRequests: "/v1/credentials/requests",
  submitCredentialRequest: (id: string) =>
    `/v1/credentials/requests/${encodeURIComponent(id)}/submit`,
  reviewCredentialRequest: (issuerId: string, requestId: string) =>
    `/v1/issuers/${encodeURIComponent(issuerId)}/credentials/requests/${encodeURIComponent(requestId)}/review`,
  issueCredential: (issuerId: string) =>
    `/v1/issuers/${encodeURIComponent(issuerId)}/credentials/issue`,
} as const

export function credentialRequestsListQuery(opts: {
  targetIssuerId: string
  status?: string
}) {
  const q = new URLSearchParams()
  q.set("target_issuer_id", opts.targetIssuerId.trim())
  if (opts.status?.trim()) {
    q.set("status", opts.status.trim())
  }
  return `?${q.toString()}`
}
