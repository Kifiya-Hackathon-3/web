"use client"

import { useId } from "react"
import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  createKeyValueRow,
  type KeyValueRow,
} from "@/lib/key-value-pairs"
import { cn } from "@/lib/utils"

export function KeyValueBuilder({
  id,
  label = "Extra fields",
  description,
  pairs,
  onChange,
  className,
}: {
  /** Optional; falls back to a stable `useId` for `aria-labelledby`. */
  id?: string
  label?: string
  description?: string
  pairs: KeyValueRow[]
  onChange: (next: KeyValueRow[]) => void
  className?: string
}) {
  const autoId = useId()
  const sectionId = id ?? autoId

  function updateRow(
    rowId: string,
    field: "key" | "value",
    value: string,
  ) {
    onChange(
      pairs.map((p) => (p.id === rowId ? { ...p, [field]: value } : p)),
    )
  }

  function removeRow(rowId: string) {
    onChange(pairs.filter((p) => p.id !== rowId))
  }

  function addRow() {
    onChange([...pairs, createKeyValueRow()])
  }

  return (
    <div className={cn("grid gap-3", className)}>
      <div className="grid gap-1">
        <span id={sectionId} className="text-sm font-medium">
          {label}
        </span>
        {description ? (
          <p className="text-muted-foreground text-xs">{description}</p>
        ) : null}
      </div>
      <div
        className="flex flex-col gap-2"
        role="group"
        aria-labelledby={sectionId}
      >
        {pairs.length === 0 ? (
          <p className="text-muted-foreground text-xs">No extra fields.</p>
        ) : (
          pairs.map((row, index) => (
            <div
              key={row.id}
              className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-2"
            >
              <div className="grid flex-1 gap-2 sm:grid-cols-2 sm:gap-2">
                <Input
                  aria-label={`Extra field ${index + 1} key`}
                  placeholder="Key"
                  value={row.key}
                  onChange={(e) => updateRow(row.id, "key", e.target.value)}
                  className="font-mono text-sm"
                />
                <Input
                  aria-label={`Extra field ${index + 1} value`}
                  placeholder='Value (text or JSON, e.g. true, 42, {"a":1})'
                  value={row.value}
                  onChange={(e) => updateRow(row.id, "value", e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-destructive shrink-0"
                aria-label={`Remove row ${index + 1}`}
                onClick={() => removeRow(row.id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))
        )}
      </div>
      <div>
        <Button type="button" variant="outline" size="sm" onClick={addRow}>
          Add field
        </Button>
      </div>
    </div>
  )
}
