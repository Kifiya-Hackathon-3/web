/**
 * Service-provider paths aligned with Ahadu OpenAPI
 * (`GET /docs/swagger_spec`).
 *
 * Credential requests are nested: `/v1/service-providers/{id}/credential-requests`
 * (query `target_service_provider_id` on the collection URL returns 404 on some gateways).
 */

export const serviceProviderApi = {
  register: "/v1/service-providers/register",
  listServiceProviders: "/v1/service-providers",
} as const

/** GET/POST credential-requests for the current token or a specific provider id. */
export function serviceProviderCredentialRequestsPath(
  serviceProviderId?: string | null,
): string {
  const id = serviceProviderId?.trim()
  if (id) {
    return `/v1/service-providers/${encodeURIComponent(id)}/credential-requests`
  }
  return "/v1/service-providers/credential-requests"
}
