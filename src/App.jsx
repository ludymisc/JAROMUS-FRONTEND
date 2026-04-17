/**
 * App.jsx
 * Root component — routing sederhana (1 halaman untuk sekarang).
 * Fase 4 nanti bisa tambah React Router untuk history sidebar.
 */

import React from 'react'
import ChatPage from './pages/ChatPage'

export default function App() {
  return (
    <main className="grain bg-jawa-950 min-h-[100dvh] relative">
      <ChatPage />
    </main>
  )
}
