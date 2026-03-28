export function asRecordArray(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) {
    return data.filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
  }
  if (data && typeof data === "object") {
    const o = data as Record<string, unknown>
    for (const key of [
      "requests",
      "issuers",
      "cases",
      "data",
      "items",
      "credential_requests",
    ]) {
      const v = o[key]
      if (Array.isArray(v)) {
        return v.filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
      }
    }
  }
  return []
}

export function pickString(row: Record<string, unknown>, ...keys: string[]) {
  for (const k of keys) {
    const v = row[k]
    if (typeof v === "string" && v.length > 0) return v
  }
  return ""
}

export function pickStatus(row: Record<string, unknown>) {
  const s = row.status ?? row.state
  return typeof s === "string" ? s : ""
}
