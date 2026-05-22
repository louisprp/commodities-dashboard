import "server-only"

import { DuckDBInstance } from "@duckdb/node-api"
import path from "node:path"

const dbPath =
  process.env.DUCKDB_PATH ??
  path.join(process.cwd(), "data", "warehouse.duckdb")

let instancePromise: Promise<DuckDBInstance> | undefined

async function getInstance() {
  instancePromise ??= DuckDBInstance.fromCache(dbPath)

  return instancePromise
}

export type QueryResult<T extends Record<string, unknown>> = {
  rows: T[]
  queryMs: number
}

export async function queryDuckDB<T extends Record<string, unknown>>(
  sql: string,
  params?: Record<string, string | number | boolean | null>
): Promise<QueryResult<T>> {
  const startedAt = performance.now()
  const instance = await getInstance()
  const connection = await instance.connect()

  try {
    const reader = await connection.runAndReadAll(sql, params)

    return {
      rows: reader.getRowObjectsJson() as T[],
      queryMs: Math.round(performance.now() - startedAt),
    }
  } finally {
    connection.closeSync()
  }
}
