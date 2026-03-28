export type KeyValueRow = { id: string; key: string; value: string }

export function createKeyValueRow(): KeyValueRow {
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `kv-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  return { id, key: "", value: "" }
}

/**
 * Builds the same shape as a parsed JSON object: values that look like JSON
 * (numbers, booleans, null, arrays, objects) are parsed; otherwise strings.
 */
export function pairsToRecord(pairs: KeyValueRow[]): Record<string, unknown> {
  const o: Record<string, unknown> = {}
  for (const p of pairs) {
    const k = p.key.trim()
    if (!k) continue
    const raw = p.value.trim()
    if (raw === "") {
      o[k] = ""
      continue
    }
    try {
      o[k] = JSON.parse(raw) as unknown
    } catch {
      o[k] = raw
    }
  }
  return o
}
