'use client'

import { useState, useRef, useEffect } from 'react'

export default function PianoVersion({ onBack }) {
  const [isRecording, setIsRecording] = useState(false)
  const [recordedNotes, setRecordedNotes] = useState([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [activeNotes, setActiveNotes] = useState(new Set())
  const [volume, setVolume] = useState(0.3)
  const [tempo, setTempo] = useState(1.0)
  const [octaveShift, setOctaveShift] = useState(0)
  const [instrument, setInstrument] = useState('sine')
  const [isLooping, setIsLooping] = useState(false)
  const [metronomeActive, setMetronomeActive] = useState(false)
  const [bpm, setBpm] = useState(120)
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  
  const audioContextRef = useRef(null)
  const recordingStartTimeRef = useRef(0)
  const loopIntervalRef = useRef(null)
  const metronomeIntervalRef = useRef(null)

  // Piano keys configuration with keyboard mappings
  const whiteKeys = [
    { note: 'C', label: 'C', key: 'A' },
    { note: 'D', label: 'D', key: 'S' },
    { note: 'E', label: 'E', key: 'D' },
    { note: 'F', label: 'F', key: 'F' },
    { note: 'G', label: 'G', key: 'G' },
    { note: 'A', label: 'A', key: 'H' },
    { note: 'B', label: 'B', key: 'J' },
    { note: 'C2', label: 'C', key: 'K' },
  ]

  const blackKeys = [
    { note: 'C#', label: 'C#', position: 1, key: 'W' },
    { note: 'D#', label: 'D#', position: 2, key: 'E' },
    { note: 'F#', label: 'F#', position: 4, key: 'T' },
    { note: 'G#', label: 'G#', position: 5, key: 'Y' },
    { note: 'A#', label: 'A#', position: 6, key: 'U' },
  ]

  // Create keyboard mapping
  const keyboardMap = {}
  whiteKeys.forEach(k => keyboardMap[k.key.toLowerCase()] = k.note)
  blackKeys.forEach(k => keyboardMap[k.key.toLowerCase()] = k.note)

  // Base note frequencies in Hz (octave 4)
  const baseFrequencies = {
    'C': 261.63,
    'C#': 277.18,
    'D': 293.66,
    'D#': 311.13,
    'E': 329.63,
    'F': 349.23,
    'F#': 369.99,
    'G': 392.00,
    'G#': 415.30,
    'A': 440.00,
    'A#': 466.16,
    'B': 493.88,
    'C2': 523.25
  }

  // Get frequency with octave shift
  const getFrequency = (note) => {
    const baseFreq = baseFrequencies[note]
    return baseFreq * Math.pow(2, octaveShift)
  }

  // Instrument configurations
  const instruments = {
    sine: { type: 'sine', name: '🎹 Piano' },
    square: { type: 'square', name: '🎸 Guitar' },
    triangle: { type: 'triangle', name: '🎺 Flute' },
    sawtooth: { type: 'sawtooth', name: '🎻 Strings' }
  }

  // Metronome
  useEffect(() => {
    if (metronomeActive) {
      const interval = (60 / bpm) * 1000
      metronomeIntervalRef.current = setInterval(() => {
        playMetronomeClick()
      }, interval)
    } else {
      if (metronomeIntervalRef.current) {
        clearInterval(metronomeIntervalRef.current)
      }
    }
    return () => {
      if (metronomeIntervalRef.current) {
        clearInterval(metronomeIntervalRef.current)
      }
    }
  }, [metronomeActive, bpm])

  const playMetronomeClick = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }
    const audioContext = audioContextRef.current
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.frequency.value = 1000
    oscillator.type = 'square'

    const now = audioContext.currentTime
    gainNode.gain.setValueAtTime(0, now)
    gainNode.gain.linearRampToValueAtTime(volume * 0.5, now + 0.001)
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05)

    oscillator.start(now)
    oscillator.stop(now + 0.05)
  }

  // Keyboard event handlers
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase()
      const note = keyboardMap[key]
      
      if (note && !activeNotes.has(note)) {
        e.preventDefault()
        playNote(note)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isRecording, activeNotes, octaveShift, instrument, volume])

  const playNote = (note) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }

    const audioContext = audioContextRef.current
    const frequency = getFrequency(note)

    if (frequency) {
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.value = frequency
      oscillator.type = instrument

      const now = audioContext.currentTime
      gainNode.gain.setValueAtTime(0, now)
      gainNode.gain.linearRampToValueAtTime(volume, now + 0.01)
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5)

      oscillator.start(now)
      oscillator.stop(now + 0.5)

      setActiveNotes(prev => new Set(prev).add(note))
      setTimeout(() => {
        setActiveNotes(prev => {
          const newSet = new Set(prev)
          newSet.delete(note)
          return newSet
        })
      }, 200)

      if (isRecording) {
        const currentTime = Date.now() - recordingStartTimeRef.current
        const newNotes = [...recordedNotes, { note, time: currentTime, octave: octaveShift }]
        setRecordedNotes(newNotes)
        addToHistory(newNotes)
      }
    }
  }

  const addToHistory = (notes) => {
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(notes)
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)
  }

  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1)
      setRecordedNotes(history[historyIndex - 1])
    }
  }

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1)
      setRecordedNotes(history[historyIndex + 1])
    }
  }

  const startRecording = () => {
    setIsRecording(true)
    setRecordedNotes([])
    setHistory([[]])
    setHistoryIndex(0)
    recordingStartTimeRef.current = Date.now()
  }

  const stopRecording = () => {
    setIsRecording(false)
  }

  const playRecording = () => {
    if (recordedNotes.length === 0 || !audioContextRef.current) return
    
    setIsPlaying(true)
    
    recordedNotes.forEach(({ note, time, octave }) => {
      setTimeout(() => {
        const frequency = baseFrequencies[note] * Math.pow(2, octave || 0)
        if (frequency) {
          const audioContext = audioContextRef.current
          const oscillator = audioContext.createOscillator()
          const gainNode = audioContext.createGain()

          oscillator.connect(gainNode)
          gainNode.connect(audioContext.destination)

          oscillator.frequency.value = frequency
          oscillator.type = instrument

          const now = audioContext.currentTime
          gainNode.gain.setValueAtTime(0, now)
          gainNode.gain.linearRampToValueAtTime(volume, now + 0.01)
          gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5)

          oscillator.start(now)
          oscillator.stop(now + 0.5)
        }
      }, time / tempo)
    })

    const maxTime = Math.max(...recordedNotes.map(n => n.time))
    setTimeout(() => {
      setIsPlaying(false)
      if (isLooping) {
        setTimeout(() => playRecording(), 500)
      }
    }, (maxTime / tempo) + 1000)
  }

  const clearRecording = () => {
    setRecordedNotes([])
    setHistory([[]])
    setHistoryIndex(0)
  }

  const toggleLoop = () => {
    setIsLooping(!isLooping)
    if (!isLooping && recordedNotes.length > 0 && !isPlaying) {
      playRecording()
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        {/* Header */}
        <div className="text-center mb-6">
          <button onClick={onBack} className="btn-secondary mb-4 inline-flex items-center gap-2">
            ← Back to Home
          </button>
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-music-purple to-music-blue bg-clip-text text-transparent">
            🎹 Advanced Piano
          </h1>
          <p className="text-xl text-white/80">Full-featured music creation studio!</p>
        </div>

        {/* Controls Panel */}
        <div className="music-card mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Volume Control */}
            <div>
              <label className="block text-sm font-semibold mb-2">🔊 Volume: {Math.round(volume * 100)}%</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            {/* Tempo Control */}
            <div>
              <label className="block text-sm font-semibold mb-2">⏱️ Tempo: {tempo.toFixed(1)}x</label>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={tempo}
                onChange={(e) => setTempo(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            {/* Octave Shift */}
            <div>
              <label className="block text-sm font-semibold mb-2">🎵 Octave: {octaveShift > 0 ? '+' : ''}{octaveShift}</label>
              <div className="flex gap-2">
                <button onClick={() => setOctaveShift(Math.max(-2, octaveShift - 1))} className="btn-secondary flex-1">-</button>
                <button onClick={() => setOctaveShift(0)} className="btn-secondary flex-1">Reset</button>
                <button onClick={() => setOctaveShift(Math.min(2, octaveShift + 1))} className="btn-secondary flex-1">+</button>
              </div>
            </div>

            {/* Instrument Selection */}
            <div>
              <label className="block text-sm font-semibold mb-2">🎸 Instrument</label>
              <select
                value={instrument}
                onChange={(e) => setInstrument(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white"
              >
                {Object.entries(instruments).map(([key, { name }]) => (
                  <option key={key} value={key} className="bg-gray-800">{name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Metronome */}
        <div className="music-card mb-4">
          <div className="flex items-center gap-4 flex-wrap">
            <button
              onClick={() => setMetronomeActive(!metronomeActive)}
              className={`${metronomeActive ? 'bg-green-500 hover:bg-green-600' : 'btn-secondary'} px-4 py-2 rounded-full font-semibold`}
            >
              {metronomeActive ? '⏸️ Stop Metronome' : '▶️ Start Metronome'}
            </button>
            <div className="flex items-center gap-2">
              <label className="text-sm font-semibold">BPM:</label>
              <input
                type="number"
                min="40"
                max="240"
                value={bpm}
                onChange={(e) => setBpm(parseInt(e.target.value))}
                className="w-20 px-2 py-1 rounded bg-white/10 border border-white/20 text-white"
              />
            </div>
          </div>
        </div>

        {/* Piano Container */}
        <div className="music-card mb-4">
          <div className="relative flex justify-center items-end h-64 px-8">
            <div className="flex gap-1">
              {whiteKeys.map((key) => (
                <button
                  key={key.note}
                  onClick={() => playNote(key.note)}
                  className={`piano-key-white w-16 h-48 flex flex-col items-center justify-between py-2 text-gray-800 font-bold ${
                    activeNotes.has(key.note) ? 'bg-music-purple/50 scale-95' : ''
                  }`}
                >
                  <span className="text-xs bg-gray-200 px-2 py-1 rounded">{key.key}</span>
                  <span className="text-lg">{key.label}</span>
                </button>
              ))}
            </div>

            <div className="absolute inset-0 flex justify-center items-start px-8 pointer-events-none">
              <div className="flex gap-1 relative" style={{ width: `${whiteKeys.length * 68}px` }}>
                {blackKeys.map((key) => (
                  <button
                    key={key.note}
                    onClick={() => playNote(key.note)}
                    className={`piano-key-black w-10 h-32 absolute pointer-events-auto text-white font-semibold text-xs flex flex-col items-center justify-between py-2 ${
                      activeNotes.has(key.note) ? 'bg-music-pink scale-95' : ''
                    }`}
                    style={{ left: `${(key.position * 68) - 20}px` }}
                  >
                    <span className="text-xs bg-gray-700 px-1 rounded">{key.key}</span>
                    <span>{key.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 text-center text-white/60 text-sm space-y-1">
            <p>⌨️ <strong>Keyboard:</strong> A-K (white) | W-U (black)</p>
            <p>🎵 Current: {instruments[instrument].name} | Octave {octaveShift > 0 ? '+' : ''}{octaveShift}</p>
          </div>
        </div>

        {/* Recording Controls */}
        <div className="music-card">
          <div className="flex flex-wrap gap-3 justify-center items-center">
            {!isRecording ? (
              <button onClick={startRecording} className="btn-primary flex items-center gap-2">
                🔴 Start Recording
              </button>
            ) : (
              <button onClick={stopRecording} className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-full animate-pulse">
                ⏹️ Stop Recording
              </button>
            )}

            <button
              onClick={playRecording}
              disabled={recordedNotes.length === 0 || isPlaying}
              className={`btn-secondary ${recordedNotes.length === 0 || isPlaying ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isPlaying ? '⏸️ Playing...' : '▶️ Play'}
            </button>

            <button
              onClick={toggleLoop}
              className={`${isLooping ? 'bg-green-500 hover:bg-green-600' : 'btn-secondary'} px-4 py-3 rounded-full font-semibold`}
            >
              {isLooping ? '🔁 Loop ON' : '🔁 Loop OFF'}
            </button>

            <button onClick={clearRecording} disabled={recordedNotes.length === 0} className={`btn-secondary ${recordedNotes.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}>
              🗑️ Clear
            </button>

            <button onClick={undo} disabled={historyIndex <= 0} className={`btn-secondary ${historyIndex <= 0 ? 'opacity-50 cursor-not-allowed' : ''}`}>
              ↶ Undo
            </button>

            <button onClick={redo} disabled={historyIndex >= history.length - 1} className={`btn-secondary ${historyIndex >= history.length - 1 ? 'opacity-50 cursor-not-allowed' : ''}`}>
              ↷ Redo
            </button>

            <div className="text-white/80 font-semibold">
              📝 Notes: {recordedNotes.length}
            </div>
          </div>
        </div>

        {activeNotes.size > 0 && (
          <div className="fixed top-20 left-1/2 transform -translate-x-1/2 text-6xl note-animation">
            🎵
          </div>
        )}
      </div>
    </div>
  )
}

// Made with Bob
