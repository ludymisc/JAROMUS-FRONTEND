/**
 * utils/langDetect.js
 * ===================
 * Deteksi ringan apakah teks mengandung Bahasa Jawa atau Indonesia.
 * Dipakai untuk saran topik otomatis dan validasi input.
 *
 * Pendekatan: keyword matching berbasis kosakata umum.
 * Tidak butuh library external — ringan untuk PWA.
 */

// Kosakata penanda Bahasa Jawa Ngoko
const JAWA_KEYWORDS = new Set([
  'aku', 'kowe', 'dheweke', 'kita', 'awak', 'dewe',
  'iki', 'iku', 'kae', 'ora', 'ya', 'iya', 'ngono', 'ngene',
  'piye', 'apa', 'sapa', 'kapan', 'neng', 'nang', 'saka',
  'kanggo', 'karo', 'lan', 'utawa', 'nanging', 'yen', 'supaya',
  'wis', 'durung', 'lagi', 'arep', 'bakal', 'bisa', 'kudu',
  'apik', 'becik', 'elek', 'gedhe', 'cilik', 'akeh', 'sithik',
  'mangan', 'ngombe', 'turu', 'tangi', 'mlaku', 'mlayu',
  'omah', 'sawah', 'desa', 'kutha', 'sekolah', 'pasar',
  'takon', 'kandha', 'wangsulan', 'pitakon', 'matur', 'nuwun',
  'padi', 'jagung', 'tani', 'petani', 'tandur', 'panen',
])

// Kosakata penanda Bahasa Indonesia (untuk fallback)
const INDONESIA_KEYWORDS = new Set([
  'saya', 'kamu', 'anda', 'mereka', 'kita', 'kami',
  'ini', 'itu', 'yang', 'dan', 'atau', 'tetapi', 'karena',
  'adalah', 'ada', 'tidak', 'bukan', 'belum', 'sudah',
  'bagaimana', 'mengapa', 'siapa', 'kapan', 'dimana',
  'bisa', 'harus', 'mau', 'ingin', 'perlu',
])

/**
 * @param {string} text
 * @returns {'jawa' | 'indonesia' | 'unknown'}
 */
export function detectLanguage(text) {
  const words = text.toLowerCase()
    .replace(/[^a-z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)

  if (words.length === 0) return 'unknown'

  let jawaScore = 0
  let indoScore = 0

  for (const word of words) {
    if (JAWA_KEYWORDS.has(word))     jawaScore++
    if (INDONESIA_KEYWORDS.has(word)) indoScore++
  }

  if (jawaScore === 0 && indoScore === 0) return 'unknown'
  if (jawaScore >= indoScore) return 'jawa'
  return 'indonesia'
}

/**
 * Deteksi topik dari kata kunci dalam teks.
 * @param {string} text
 * @returns {'pertanian' | 'kesehatan' | 'pendidikan' | 'umum'}
 */
export function detectTopic(text) {
  const lower = text.toLowerCase()

  const TOPIC_KEYWORDS = {
    pertanian: ['padi', 'sawah', 'tani', 'tandur', 'panen', 'pupuk', 'benih',
                'irigasi', 'hama', 'wereng', 'jagung', 'palawija', 'kebun',
                'tanduran', 'lemah', 'garap'],
    kesehatan: ['sehat', 'sakit', 'lara', 'obat', 'dokter', 'rumah sakit',
                'puskesmas', 'demam', 'panas', 'batuk', 'pilek', 'makan',
                'turu', 'olahraga', 'vitamin', 'gizi'],
    pendidikan: ['sinau', 'sekolah', 'belajar', 'ujian', 'guru', 'murid',
                 'buku', 'pelajaran', 'pintar', 'lulus', 'nilai', 'beasiswa',
                 'kuliah', 'universitas'],
  }

  const scores = {}
  for (const [topic, keywords] of Object.entries(TOPIC_KEYWORDS)) {
    scores[topic] = keywords.filter(kw => lower.includes(kw)).length
  }

  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]
  return best[1] > 0 ? best[0] : 'umum'
}
