'use client'

import { useState, useEffect, useRef } from 'react'

export default function AIVersion({ onBack }) {
  const [mood, setMood] = useState('')
  const [generatedMelody, setGeneratedMelody] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const audioContextRef = useRef(null)
  const staffRef = useRef(null)

  // Note frequencies in Hz
  const noteFrequencies = {
    'C4': 261.63,
    'C#4': 277.18,
    'D4': 293.66,
    'D#4': 311.13,
    'E4': 329.63,
    'F4': 349.23,
    'F#4': 369.99,
    'G4': 392.00,
    'G#4': 415.30,
    'A4': 440.00,
    'A#4': 466.16,
    'B4': 493.88,
    'C5': 523.25,
    'A3': 220.00
  }

  useEffect(() => {
    if (generatedMelody && staffRef.current) {
      renderStaff()
    }
  }, [generatedMelody])

  const renderStaff = async () => {
    if (!staffRef.current || !generatedMelody) return

    // Clear previous content
    staffRef.current.innerHTML = ''

    try {
      const { Renderer, Stave, StaveNote, Voice, Formatter } = await import('vexflow')
      
      const renderer = new Renderer(staffRef.current, Renderer.Backends.SVG)
      renderer.resize(600, 200)
      const context = renderer.getContext()
      
      const stave = new Stave(10, 40, 580)
      stave.addClef('treble').setContext(context).draw()

      // Convert note names to VexFlow format
      const notes = generatedMelody.notes.map(note => {
        const noteName = note.replace(/[0-9]/g, '').toLowerCase()
        const octave = note.match(/[0-9]/)?.[0] || '4'
        return new StaveNote({
          keys: [`${noteName}/${octave}`],
          duration: 'q'
        })
      })

      const voice = new Voice({ num_beats: notes.length, beat_value: 4 })
      voice.addTickables(notes)

      new Formatter().joinVoices([voice]).format([voice], 500)
      voice.draw(context, stave)
    } catch (error) {
      console.error('Error rendering staff:', error)
      staffRef.current.innerHTML = '<p class="text-white/60 text-center">Staff notation display</p>'
    }
  }

  const generateMelody = () => {
    setIsGenerating(true)
    
    // Simulate AI generation with predefined patterns
    setTimeout(() => {
      const melodies = {
        happy: ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4'],
        sad: ['E4', 'D4', 'C4', 'D4', 'E4', 'E4', 'E4'],
        energetic: ['C4', 'E4', 'G4', 'C5', 'G4', 'E4', 'C4'],
        calm: ['C4', 'D4', 'E4', 'F4', 'G4', 'F4', 'E4', 'D4'],
        mysterious: ['A3', 'C4', 'E4', 'A4', 'E4', 'C4', 'A3'],
        playful: ['C4', 'D4', 'E4', 'C4', 'E4', 'G4', 'C5']
      }

      const moodLower = mood.toLowerCase()
      let selectedNotes = melodies.happy // default

      // Find matching mood
      for (const [key, notes] of Object.entries(melodies)) {
        if (moodLower.includes(key)) {
          selectedNotes = notes
          break
        }
      }

      setGeneratedMelody({
        notes: selectedNotes,
        mood: mood || 'Happy'
      })
      setIsGenerating(false)
    }, 1500)
  }

  const playMelody = () => {
    if (!generatedMelody) return
    
    // Initialize AudioContext on first interaction
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }

    const audioContext = audioContextRef.current
    setIsPlaying(true)
    
    generatedMelody.notes.forEach((note, index) => {
      const frequency = noteFrequencies[note]
      if (frequency) {
        setTimeout(() => {
          const oscillator = audioContext.createOscillator()
          const gainNode = audioContext.createGain()

          oscillator.connect(gainNode)
          gainNode.connect(audioContext.destination)

          oscillator.frequency.value = frequency
          oscillator.type = 'triangle'

          const now = audioContext.currentTime
          gainNode.gain.setValueAtTime(0, now)
          gainNode.gain.linearRampToValueAtTime(0.3, now + 0.02)
          gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4)

          oscillator.start(now)
          oscillator.stop(now + 0.5)
        }, index * 500)
      }
    })

    setTimeout(() => {
      setIsPlaying(false)
    }, generatedMelody.notes.length * 500 + 500)
  }

  const moodSuggestions = [
    { emoji: '😊', label: 'Happy', color: 'from-yellow-400 to-orange-400' },
    { emoji: '😢', label: 'Sad', color: 'from-blue-400 to-indigo-400' },
    { emoji: '⚡', label: 'Energetic', color: 'from-red-400 to-pink-400' },
    { emoji: '😌', label: 'Calm', color: 'from-green-400 to-teal-400' },
    { emoji: '🔮', label: 'Mysterious', color: 'from-purple-400 to-violet-400' },
    { emoji: '🎪', label: 'Playful', color: 'from-pink-400 to-rose-400' },
  ]

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <button
            onClick={onBack}
            className="btn-secondary mb-4 inline-flex items-center gap-2"
          >
            ← Back to Home
          </button>
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-music-pink to-music-gold bg-clip-text text-transparent">
            🤖 AI Music Creator
          </h1>
          <p className="text-xl text-white/80">
            Describe your mood and let AI create a melody!
          </p>
        </div>

        {/* Mood Input */}
        <div className="music-card mb-6">
          <h2 className="text-2xl font-bold mb-4 text-center">What mood are you in?</h2>
          
          {/* Mood Suggestions */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
            {moodSuggestions.map((suggestion) => (
              <button
                key={suggestion.label}
                onClick={() => setMood(suggestion.label)}
                className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                  mood === suggestion.label
                    ? 'border-white bg-white/20 scale-105'
                    : 'border-white/20 hover:border-white/40 hover:bg-white/10'
                }`}
              >
                <div className="text-4xl mb-2">{suggestion.emoji}</div>
                <div className={`font-semibold bg-gradient-to-r ${suggestion.color} bg-clip-text text-transparent`}>
                  {suggestion.label}
                </div>
              </button>
            ))}
          </div>

          {/* Custom Mood Input */}
          <div className="flex gap-3">
            <input
              type="text"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              placeholder="Or type your own mood..."
              className="flex-1 px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:border-music-purple focus:ring-2 focus:ring-music-purple/50"
            />
            <button
              onClick={generateMelody}
              disabled={!mood || isGenerating}
              className={`btn-primary ${!mood || isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isGenerating ? '✨ Generating...' : '🎵 Generate'}
            </button>
          </div>
        </div>

        {/* Generated Melody Display */}
        {generatedMelody && (
          <div className="music-card mb-6 animate-fade-in">
            <h2 className="text-2xl font-bold mb-4 text-center">
              Your {generatedMelody.mood} Melody 🎼
            </h2>
            
            {/* Staff Notation */}
            <div className="bg-white rounded-lg p-4 mb-6">
              <div ref={staffRef} className="flex justify-center"></div>
            </div>

            {/* Note Display */}
            <div className="flex flex-wrap justify-center gap-3 mb-6">
              {generatedMelody.notes.map((note, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-br from-music-purple to-music-pink text-white font-bold px-4 py-2 rounded-lg shadow-lg"
                  style={{
                    animation: `float 2s ease-in-out ${index * 0.1}s infinite`
                  }}
                >
                  {note}
                </div>
              ))}
            </div>

            {/* Play Button */}
            <div className="flex justify-center gap-4">
              <button
                onClick={playMelody}
                disabled={isPlaying}
                className={`btn-primary ${isPlaying ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isPlaying ? '🎵 Playing...' : '▶️ Play Melody'}
              </button>
              <button
                onClick={() => setGeneratedMelody(null)}
                className="btn-secondary"
              >
                🔄 Generate New
              </button>
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="glass-effect rounded-xl p-6 text-center text-white/60">
          <p className="mb-2">
            💡 <strong>Coming Soon:</strong> Full AI integration with OpenAI API
          </p>
          <p className="text-sm">
            Currently using smart pattern matching to create melodies based on your mood!
          </p>
        </div>
      </div>
    </div>
  )
}

// Made with Bob
