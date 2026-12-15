/**
 * Bounded HTTP client: per-host throttling under concurrency. No network.
 * @module dsh-retraction-watch/test/http.spec
 */

import { describe, expect, it } from 'vitest'
import { createHttpClient } from '../src/http.ts'

describe('http throttle', () => {
  it('serializes concurrent requests to the same host', async () => {
    let now = 1_000
    const starts: number[] = []
    const client = createHttpClient({
      fetchImpl: async () => {
        starts.push(now)
        return new Response('{}', { status: 200 })
      },
      timeoutMs: 1_000,
      minIntervalMs: 150,
      retries: 0,
      maxRedirects: 0,
      userAgent: 'test-agent',
      now: () => now,
      sleep: async ms => { now += ms },
    })
    await Promise.all([
      client.get('https://api.crossref.org/works/10.1000/a'),
      client.get('https://api.crossref.org/works/10.1000/b'),
    ])
    expect(starts).toHaveLength(2)
    expect(starts[1]! - starts[0]!).toBeGreaterThanOrEqual(150)
  })

  it('releases an unread response body before a retry or redirect', async () => {
    let cancelled = 0
    let calls = 0
    const unread = (status: number, location?: string): Response => new Response(
      new ReadableStream({
        start(controller) { controller.enqueue(new TextEncoder().encode('x')) },
        cancel() { cancelled += 1 },
      }),
      { status, ...(location === undefined ? {} : { headers: { location } }) },
    )
    const client = createHttpClient({
      fetchImpl: async () => {
        calls += 1
        if (calls === 1) return unread(503)
        if (calls === 2) return unread(302, 'https://api.crossref.org/works/10.1000/b')
        return new Response('ok', { status: 200 })
      },
      timeoutMs: 1_000,
      minIntervalMs: 0,
      retries: 1,
      maxRedirects: 2,
      userAgent: 'test-agent',
      sleep: async () => {},
    })
    const response = await client.get('https://api.crossref.org/works/10.1000/a')
    expect(response.body).toBe('ok')
    expect(cancelled).toBe(2)
  })
})
