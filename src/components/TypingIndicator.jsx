import React from 'react'

export default function TypingIndicator() {
  return (
    <div className="flex justify-start animate-fade-in">
      <div className="w-7 h-7 rounded-lg bg-jawa-800 border border-jawa-700 flex items-center justify-center mr-2 mt-0.5 flex-shrink-0">
        <span className="text-xs">🌾</span>
      </div>
      <div className="bubble-bot py-3.5 px-4">
        <div className="flex gap-1.5 items-center">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-jawa-500 animate-pulse-soft"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
