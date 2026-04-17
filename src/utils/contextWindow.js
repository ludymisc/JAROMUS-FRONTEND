/**
 * utils/contextWindow.js
 * ======================
 * Context Window Manager untuk JawaChat.
 *
 * Masalah: Qwen3-32b punya token limit. Kita tidak boleh kirim
 * seluruh history percakapan ke API — harus dipilih dengan cerdas.
 *
 * Strategi "Sliding Window + Pinned":
 *   1. Selalu sertakan N pesan terakhir (recency)
 *   2. Sertakan pesan yang punya RAG sources (informatif)
 *   3. Estimasi token sebelum kirim (hindari error 413)
 *   4. Jika masih melebihi budget, potong dari tengah
 *
 * Tidak butuh tokenizer nyata — estimasi 4 chars ≈ 1 token
 * sudah cukup akurat untuk Qwen3.
 */

// ── Konstanta ──────────────────────────────────────────────────────────────

const AVG_CHARS_PER_TOKEN = 4
const MAX_CONTEXT_TOKENS  = 6000   // budget history (dari max_tokens 8192)
const MIN_RECENT_TURNS    = 4      // selalu sertakan N turn terakhir
const MAX_TOTAL_TURNS     = 20     // hard cap agar request tidak raksasa

// ── Helpers ────────────────────────────────────────────────────────────────

/** Estimasi kasar jumlah token dari string */
function estimateTokens(text = '') {
  return Math.ceil(text.length / AVG_CHARS_PER_TOKEN)
}

/** Estimasi token dari satu message object */
function messageTokens(msg) {
  return estimateTokens(msg.content) + 4  // overhead role + format
}

// ── Core Function ──────────────────────────────────────────────────────────

/**
 * Pilih pesan yang akan dikirim ke API berdasarkan budget token.
 *
 * @param {Array<{role, content, sources?, tokens?}>} messages
 *   - Array pesan dari Zustand store (format internal)
 * @param {string} currentQuery
 *   - Pesan user yang baru akan dikirim (untuk estimasi sisa budget)
 * @param {object} options
 * @returns {Array<{role, content}>} — format untuk Groq API
 */
export function buildContextWindow(messages, currentQuery = '', options = {}) {
  const {
    maxTokens    = MAX_CONTEXT_TOKENS,
    minRecent    = MIN_RECENT_TURNS,
    maxTurns     = MAX_TOTAL_TURNS,
    pinWithSources = true,   // pin pesan yang punya RAG sources
  } = options

  if (!messages?.length) return []

  // Hanya ambil role user/assistant, buang metadata
  const flat = messages
    .filter(m => m.role === 'user' || m.role === 'assistant')
    .map(m => ({ role: m.role, content: m.content, hasSources: !!m.sources?.length }))

  if (flat.length === 0) return []

  // Kurangi budget dengan estimasi current query
  const queryTokens = estimateTokens(currentQuery)
  let budget = maxTokens - queryTokens

  // ── Pass 1: Ambil N turn terakhir (selalu masuk) ─────────────────────────
  // 1 turn = 1 user + 1 assistant → N turns = 2N messages
  const recentCount = Math.min(minRecent * 2, flat.length)
  const recentMsgs  = flat.slice(-recentCount)
  const recentTokens = recentMsgs.reduce((s, m) => s + messageTokens(m), 0)

  budget -= recentTokens

  // ── Pass 2: Tambah pesan lama dengan RAG (pinned) ─────────────────────────
  const olderMsgs = flat.slice(0, flat.length - recentCount)
  const pinned    = []

  if (pinWithSources && budget > 0) {
    for (const msg of olderMsgs) {
      if (!msg.hasSources) continue
      const tok = messageTokens(msg)
      if (budget - tok < 0) break
      pinned.push(msg)
      budget -= tok
    }
  }

  // ── Pass 3: Isi sisa budget dengan pesan lama (dari terbaru ke terlama) ───
  const remaining = []
  const candidates = olderMsgs
    .filter(m => !pinned.includes(m))
    .reverse()  // dari terbaru ke terlama

  for (const msg of candidates) {
    const tok = messageTokens(msg)
    if (budget - tok < 0) break
    if (remaining.length + pinned.length + recentCount >= maxTurns * 2) break
    remaining.unshift(msg)  // kembalikan urutan kronologis
    budget -= tok
  }

  // ── Gabungkan & hapus properti internal ──────────────────────────────────
  const result = [...pinned, ...remaining, ...recentMsgs]
    .map(({ role, content }) => ({ role, content }))

  return result
}

// ── Diagnostics (untuk debugging di dev) ──────────────────────────────────

/**
 * Kembalikan info debug context window.
 * @returns {{ total, selected, estimatedTokens, budgetUsed }}
 */
export function contextWindowStats(messages, currentQuery = '') {
  const selected = buildContextWindow(messages, currentQuery)
  const totalTokens = selected.reduce((s, m) => s + messageTokens(m), 0)
    + estimateTokens(currentQuery)

  return {
    totalMessages : messages.filter(m => m.role === 'user' || m.role === 'assistant').length,
    selectedMessages: selected.length,
    estimatedTokens : totalTokens,
    budgetUsed      : `${Math.round(totalTokens / MAX_CONTEXT_TOKENS * 100)}%`,
  }
}
