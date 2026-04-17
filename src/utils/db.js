/**
 * utils/db.js
 * ===========
 * IndexedDB via Dexie — penyimpanan lokal persisten untuk:
 *   - history chat (offline-ready)
 *   - session info
 *
 * Data tersimpan di browser, tidak hilang saat refresh.
 * Diakses oleh chatStore dan useHistory hook.
 */

import Dexie from 'dexie'

export const db = new Dexie('JawaChatDB')

db.version(1).stores({
  // messages: simpan semua pesan dengan index untuk query cepat
  messages: '++id, sessionId, role, timestamp',
  // sessions: metadata per percakapan
  sessions: '++id, createdAt, topic, title',
})

// ── Helper queries ──────────────────────────────────────────────────────────

/** Ambil semua pesan dari satu session */
export async function getSessionMessages(sessionId) {
  return db.messages
    .where('sessionId').equals(sessionId)
    .sortBy('timestamp')
}

/** Ambil semua session (untuk history sidebar) */
export async function getAllSessions() {
  return db.sessions
    .orderBy('createdAt')
    .reverse()
    .limit(50)
    .toArray()
}

/** Buat session baru dan simpan */
export async function createSession(topic = 'umum') {
  const id = await db.sessions.add({
    createdAt: new Date().toISOString(),
    topic,
    title: 'Percakapan baru',
  })
  return id
}

/** Update judul session dari pesan pertama user */
export async function updateSessionTitle(sessionId, firstMessage) {
  const title = firstMessage.slice(0, 40) + (firstMessage.length > 40 ? '…' : '')
  await db.sessions.update(sessionId, { title })
}

/** Hapus satu session beserta semua pesannya */
export async function deleteSession(sessionId) {
  await db.messages.where('sessionId').equals(sessionId).delete()
  await db.sessions.delete(sessionId)
}

/** Hapus semua data (reset total) */
export async function clearAll() {
  await db.messages.clear()
  await db.sessions.clear()
}
