/**
 * tests/contextWindow.test.js
 * ============================
 * Unit test untuk context window manager.
 * Jalankan: npx vitest run
 */

import { describe, it, expect } from 'vitest'
import { buildContextWindow, contextWindowStats } from '../src/utils/contextWindow'

// ── Helper ────────────────────────────────────────────────────────────────

function makeMessages(n) {
  return Array.from({ length: n }, (_, i) => ({
    id: i,
    role: i % 2 === 0 ? 'user' : 'assistant',
    content: `Pesan nomor ${i} - ` + 'x'.repeat(100), // ~25 token per pesan
    sources: i === 3 ? [{ source: 'test.txt', score: 0.8, content: 'test' }] : [],
    timestamp: new Date(Date.now() - (n - i) * 60000).toISOString(),
  }))
}

// ── Tests ─────────────────────────────────────────────────────────────────

describe('buildContextWindow', () => {
  it('kembalikan array kosong untuk input kosong', () => {
    expect(buildContextWindow([])).toEqual([])
    expect(buildContextWindow(null)).toEqual([])
  })

  it('format output hanya role + content', () => {
    const msgs = makeMessages(4)
    const result = buildContextWindow(msgs, '')
    result.forEach(m => {
      expect(m).toHaveProperty('role')
      expect(m).toHaveProperty('content')
      expect(m).not.toHaveProperty('id')
      expect(m).not.toHaveProperty('sources')
      expect(m).not.toHaveProperty('timestamp')
    })
  })

  it('tidak melebihi maxTurns', () => {
    const msgs = makeMessages(60)  // 60 pesan
    const result = buildContextWindow(msgs, '', { maxTurns: 10 })
    expect(result.length).toBeLessThanOrEqual(20)  // 10 turns * 2
  })

  it('selalu sertakan N pesan terakhir', () => {
    const msgs = makeMessages(30)
    const result = buildContextWindow(msgs, '', { minRecent: 4 })
    // 4 pesan terakhir dari msgs harus ada di result
    const lastFour = msgs.slice(-4).map(m => m.content)
    const resultContents = result.map(m => m.content)
    lastFour.forEach(c => expect(resultContents).toContain(c))
  })

  it('pin pesan yang punya RAG sources', () => {
    const msgs = makeMessages(20)
    // Pesan index 3 punya sources
    const result = buildContextWindow(msgs, '', { minRecent: 2 })
    const resultContents = result.map(m => m.content)
    expect(resultContents).toContain(msgs[3].content)
  })

  it('estimasi token tidak melebihi budget', () => {
    const msgs = makeMessages(100)
    const result = buildContextWindow(msgs, 'query panjang '.repeat(50))
    // Total estimasi: result * ~30tok + query ~100tok harus < 6000
    const totalChars = result.reduce((s, m) => s + m.content.length, 0)
    const estimatedTok = Math.ceil(totalChars / 4)
    expect(estimatedTok).toBeLessThan(6000)
  })
})

describe('contextWindowStats', () => {
  it('kembalikan stats yang valid', () => {
    const msgs = makeMessages(10)
    const stats = contextWindowStats(msgs, 'test query')
    expect(stats).toHaveProperty('totalMessages')
    expect(stats).toHaveProperty('selectedMessages')
    expect(stats).toHaveProperty('estimatedTokens')
    expect(stats).toHaveProperty('budgetUsed')
    expect(stats.totalMessages).toBe(10)
    expect(stats.selectedMessages).toBeLessThanOrEqual(stats.totalMessages)
  })
})
