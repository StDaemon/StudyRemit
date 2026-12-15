import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { getDeployStore, getStore } from '@netlify/blobs'

const databaseKey = 'workspace.sqlite'
const bundledPython = resolve('netlify/runtime/python/bin/python3.12')

export function openStore(context) {
  const options = { name: 'studyremit', consistency: 'strong' }
  return context.deploy.context === 'production' && context.deploy.published
    ? getStore(options)
    : getDeployStore(options)
}

function runPython(request, database, host, timeout) {
  const publicHost = host === 'localhost' || host === '[::1]' ? '127.0.0.1' : host
  return new Promise((resolveResult, reject) => {
    const child = spawn(process.env.STUDY_PYTHON || bundledPython, ['-B', '-m', 'backend.netlify'], {
      env: {
        PATH: process.env.PATH,
        LANG: 'C.UTF-8',
        STUDY_DB: database,
        STUDY_PUBLIC_HOST: publicHost,
      },
      stdio: ['pipe', 'pipe', 'inherit'],
    })
    const chunks = []
    const deadline = setTimeout(() => child.kill('SIGKILL'), timeout)
    child.stdout.on('data', chunk => chunks.push(chunk))
    child.stdin.on('error', reject)
    child.on('error', reject)
    child.on('close', code => {
      clearTimeout(deadline)
      if (code !== 0) {
        reject(new Error('Python backend did not complete'))
        return
      }
      try {
        resolveResult(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch (error) {
        reject(error)
      }
    })
    child.stdin.end(JSON.stringify(request))
  })
}

export async function healthCheck(host) {
  const directory = await mkdtemp(join(tmpdir(), 'studyremit-'))
  try {
    return await runPython({ health: true }, join(directory, databaseKey), host, 5_000)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}

export async function runWithDatabase(store, request, host, { attempts = 4, timeout = 38_000 } = {}) {
  const directory = await mkdtemp(join(tmpdir(), 'studyremit-'))
  const database = join(directory, databaseKey)
  const deadline = Date.now() + timeout
  try {
    for (let attempt = 0; attempt < attempts; attempt++) {
      const entry = await store.getWithMetadata(databaseKey, { type: 'arrayBuffer' })
      const original = entry ? Buffer.from(entry.data) : null
      if (original) await writeFile(database, original, { mode: 0o600 })
      else await rm(database, { force: true })

      const remaining = deadline - Date.now()
      if (remaining <= 0) return null
      const result = await runPython(request, database, host, remaining)
      const updated = await readFile(database)
      if (original?.equals(updated)) return result

      const match = entry ? { onlyIfMatch: entry.etag } : { onlyIfNew: true }
      const { modified } = await store.set(databaseKey, new Blob([updated]), match)
      if (modified) return result

      if (attempt + 1 < attempts) {
        await new Promise(resolveRetry => setTimeout(resolveRetry, 30 + Math.random() * 70))
      }
    }
    return null
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}
