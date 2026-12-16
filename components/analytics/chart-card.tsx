"use client"

import * as React from "react"

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

export interface TableView {
  columns: { key: string; label: string }[]
  rows: Record<string, string | number | null>[]
}

/** Card with a chart/table toggle so every chart has an accessible table view. */
export function ChartCard({
  title,
  description,
  table,
  children,
  className,
}: {
  title: string
  description?: string
  table?: TableView
  children: React.ReactNode
  className?: string
}) {
  const [asTable, setAsTable] = React.useState(false)
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {table && (
          <CardAction>
            <div className="flex rounded-full bg-muted p-0.5 text-xs">
              {[false, true].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  onClick={() => setAsTable(v)}
                  className={cn(
                    "rounded-full px-2.5 py-1 transition-colors",
                    asTable === v ? "bg-background font-medium shadow-sm" : "text-muted-foreground",
                  )}
                >
                  {v ? "Table" : "Chart"}
                </button>
              ))}
            </div>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {asTable && table ? (
          <div className="max-h-72 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {table.columns.map((c) => (
                    <TableHead key={c.key}>{c.label}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {table.rows.map((r, i) => (
                  <TableRow key={i}>
                    {table.columns.map((c) => (
                      <TableCell key={c.key} className="tabular-nums">{r[c.key] ?? "—"}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  )
}
