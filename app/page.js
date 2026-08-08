'use client'

import { useState } from 'react'
import PianoVersionEnhanced from '@/components/PianoVersionEnhanced'
import AIVersion from '@/components/AIVersion'

export default function Home() {
  const [selectedVersion, setSelectedVersion] = useState(null)

  if (selectedVersion === 'piano') {
    return <PianoVersionEnhanced onBack={() => setSelectedVersion(null)} />
  }

  if (selectedVersion === 'ai') {
    return <AIVersion onBack={() => setSelectedVersion(null)} />
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-6xl md:text-8xl font-bold mb-4 bg-gradient-to-r from-music-purple via-music-pink to-music-gold bg-clip-text text-transparent animate-pulse-slow">
            🎵 Musical Note Creator
          </h1>
          <p className="text-xl md:text-2xl text-white/80 mb-2">
            Create beautiful melodies with ease!
          </p>
          <div className="flex justify-center gap-4 text-3xl animate-bounce-slow">
            🎹 🎼 🎶 🎸 🎺
          </div>
        </div>

        {/* Version Selection Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Version 1: Fun Piano */}
          <div 
            onClick={() => setSelectedVersion('piano')}
            className="music-card cursor-pointer hover:scale-105 transform transition-all duration-300 group"
          >
            <div className="text-center">
              <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">
                🎹
              </div>
              <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-music-purple to-music-blue bg-clip-text text-transparent">
                Version 1: Fun Piano
              </h2>
              <p className="text-white/70 mb-4">
                Click on the virtual piano keys to create your own melodies!
              </p>
              <ul className="text-left text-white/60 space-y-2 mb-6">
                <li>✨ Interactive piano keyboard</li>
                <li>🎵 Real-time sound synthesis</li>
                <li>📝 Record your compositions</li>
                <li>▶️ Play back your creations</li>
                <li>🎨 Beautiful animations</li>
              </ul>
              <button className="btn-primary w-full">
                Start Playing! 🎹
              </button>
            </div>
          </div>

          {/* Version 2: AI Music Creator */}
          <div 
            onClick={() => setSelectedVersion('ai')}
            className="music-card cursor-pointer hover:scale-105 transform transition-all duration-300 group"
          >
            <div className="text-center">
              <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">
                🤖
              </div>
              <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-music-pink to-music-gold bg-clip-text text-transparent">
                Version 2: AI Music Creator
              </h2>
              <p className="text-white/70 mb-4">
                Let AI generate beautiful melodies based on your mood!
              </p>
              <ul className="text-left text-white/60 space-y-2 mb-6">
                <li>🤖 AI-powered melody generation</li>
                <li>🎼 Musical staff notation</li>
                <li>💭 Describe your desired mood</li>
                <li>🎵 Instant composition</li>
                <li>✨ Professional notation display</li>
              </ul>
              <button className="btn-primary w-full">
                Create with AI! 🤖
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-white/50 text-sm">
          <p>Made with ❤️ and lots of 🎵</p>
        </div>
      </div>
    </main>
  )
}

// Made with Bob
