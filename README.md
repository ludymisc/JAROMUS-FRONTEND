# JawaChat Fase 4 — History Sidebar + Context Window Manager

Fase ini menambahkan dua fitur utama di atas Fase 3:
1. **Sidebar riwayat percakapan** — buka, cari, hapus percakapan lama
2. **Context Window Manager** — pilih pesan yang dikirim ke API secara cerdas

---

## File Baru di Fase 4

```
src/
├── components/
│   ├── Sidebar.jsx              ← Slide-in sidebar, session list, search
│   └── ContextDebugOverlay.jsx  ← Dev overlay: visualisasi token usage
├── hooks/
│   ├── useHistory.js            ← Load/open/delete sessions dari IndexedDB
│   └── useChat.js               ← Updated: pakai context window manager
├── store/
│   └── chatStore.js             ← Updated: sidebarOpen, loadSession, getContextStats
├── pages/
│   └── ChatPage.jsx             ← Updated: Sidebar + swipe gesture + debug overlay
├── components/
│   └── Header.jsx               ← Updated: hamburger menu + debug toggle
└── utils/
    └── contextWindow.js         ← BARU: algoritma sliding window + pinned RAG
tests/
└── contextWindow.test.js        ← Unit test context window
vitest.config.js
package.json                     ← Updated: vitest ditambahkan
```

---

## Context Window Manager

### Masalah
Qwen3-32b punya token limit. Mengirim seluruh history bisa:
- Menyebabkan error `context_length_exceeded`
- Memperlambat respons
- Membuang token untuk pesan yang tidak relevan

### Solusi: Sliding Window + Pinned
```
Budget: 6.000 token (dari max 8.192)

Pass 1: Ambil 4 turn terakhir (selalu masuk) ──────── WAJIB
Pass 2: Pin pesan dengan RAG sources ───────────────── INFORMATIF
Pass 3: Isi sisa budget dengan pesan lama ──────────── OPSIONAL
```

### Cara kerja di kode
```javascript
// Di useChat.js — sebelum kirim ke API:
const history = useChatStore.getState().getApiHistory(currentQuery)

// getApiHistory() memanggil:
buildContextWindow(messages, currentQuery, { maxTokens: 6000, minRecent: 4 })
```

---

## Sidebar Riwayat

- **Buka**: Klik ikon hamburger (≡) di header, atau swipe kanan dari tepi kiri (mobile)
- **Tutup**: Klik backdrop atau tombol X
- **Buka session lama**: Klik nama percakapan
- **Hapus session**: Hover → ikon sampah → konfirmasi
- **Search**: Ketik judul di kotak pencarian
- **Grupkan**: Hari ini / Kemarin / Minggu ini / Lebih lama
- **Hapus semua**: Tombol di bawah sidebar + konfirmasi

---

## Debug Context Window

Di mode development (`npm run dev`):
1. Klik ikon 🖥 (CPU) di header
2. Overlay muncul di kanan bawah
3. Tampilkan: token budget, pesan terpilih, pesan dipangkas

---

## Cara Pakai

```bash
# Install (tambah vitest dari Fase 3)
npm install

# Jalankan dev server
npm run dev

# Jalankan test context window
npm test
```

---

## Validasi Fase 4

- [ ] Hamburger menu membuka sidebar
- [ ] Swipe kanan dari tepi kiri membuka sidebar (mobile)
- [ ] Session lama bisa dibuka dan ditampilkan
- [ ] Search judul berfungsi
- [ ] Delete session + konfirmasi
- [ ] Hapus semua + konfirmasi
- [ ] Percakapan baru dari sidebar
- [ ] Context debug overlay tampil di dev mode
- [ ] `npm test` lulus semua test contextWindow

---

## Roadmap

| Fase | Target |
|------|--------|
| ✅ 1 | CLI chatbot + validasi Jawa |
| ✅ 2 | FastAPI + RAG + ChromaDB |
| ✅ 3 | PWA Frontend (React + Vite + Tailwind) |
| ✅ 4 | History sidebar + context window manager |
| 5    | Deploy: HuggingFace Spaces + Vercel |
