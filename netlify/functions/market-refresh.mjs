import { openStore, runWithDatabase } from '../lib/backend.mjs'

export default async function refresh(_request, context) {
  const host = new URL(context.site.url).hostname
  const result = await runWithDatabase(openStore(context), { refresh: true }, host, {
    attempts: 1,
    timeout: 24_000,
  })
  if (result) return Response.json(result)
  return Response.json({ refreshed: 0, deferred: true }, { status: 202 })
}
