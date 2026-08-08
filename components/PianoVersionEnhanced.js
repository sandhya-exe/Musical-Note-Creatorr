'use client'

import { useState, useRef, useEffect } from 'react'

export default function PianoVersionEnhanced({ onBack }) {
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
  const [savedCompositions, setSavedCompositions] = useState([])
  const [compositionName, setCompositionName] = useState('')
  const [theme, setTheme] = useState('dark')
  const [pianoSkin, setPianoSkin] = useState('classic')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [particles, setParticles] = useState([])
  const [showWaveform, setShowWaveform] = useState(false)
  
  const audioContextRef = useRef(null)
  const recordingStartTimeRef = useRef(0)
  const analyserRef = useRef(null)
  const canvasRef = useRef(null)

  // Load saved compositions from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('pianoCompositions')
    if (saved) {
      setSavedCompositions(JSON.parse(saved))
    }
  }, [])

  // Piano keys configuration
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

  const keyboardMap = {}
  whiteKeys.forEach(k => keyboardMap[k.key.toLowerCase()] = k.note)
  blackKeys.forEach(k => keyboardMap[k.key.toLowerCase()] = k.note)

  const baseFrequencies = {
    'C': 261.63, 'C#': 277.18, 'D': 293.66, 'D#': 311.13,
    'E': 329.63, 'F': 349.23, 'F#': 369.99, 'G': 392.00,
    'G#': 415.30, 'A': 440.00, 'A#': 466.16, 'B': 493.88, 'C2': 523.25
  }

  const getFrequency = (note) => baseFrequencies[note] * Math.pow(2, octaveShift)

  const instruments = {
    sine: { type: 'sine', name: '🎹 Piano' },
    square: { type: 'square', name: '🎸 Guitar' },
    triangle: { type: 'triangle', name: '🎺 Flute' },
    sawtooth: { type: 'sawtooth', name: '🎻 Strings' }
  }

  const themes = {
    dark: { bg: 'from-purple-900 via-blue-900 to-pink-900', name: '🌙 Dark' },
    light: { bg: 'from-blue-200 via-purple-200 to-pink-200', name: '☀️ Light' },
    colorful: { bg: 'from-red-500 via-yellow-500 to-green-500', name: '🌈 Colorful' },
    ocean: { bg: 'from-blue-900 via-cyan-800 to-teal-900', name: '🌊 Ocean' }
  }

  const pianoSkins = {
    classic: { white: 'bg-white', black: 'bg-gray-900', name: 'Classic' },
    neon: { white: 'bg-cyan-400', black: 'bg-pink-600', name: 'Neon' },
    gold: { white: 'bg-yellow-100', black: 'bg-yellow-900', name: 'Gold' },
    rainbow: { white: 'bg-gradient-to-b from-red-300 to-purple-300', black: 'bg-gradient-to-b from-blue-600 to-purple-900', name: 'Rainbow' }
  }

  // Waveform visualization
  useEffect(() => {
    if (showWaveform && canvasRef.current && analyserRef.current) {
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      const analyser = analyserRef.current
      const bufferLength = analyser.frequencyBinCount
      const dataArray = new Uint8Array(bufferLength)

      const draw = () => {
        requestAnimationFrame(draw)
        analyser.getByteTimeDomainData(dataArray)

        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.lineWidth = 2
        ctx.strokeStyle = '#8B5CF6'
        ctx.beginPath()

        const sliceWidth = canvas.width / bufferLength
        let x = 0

        for (let i = 0; i < bufferLength; i++) {
          const v = dataArray[i] / 128.0
          const y = v * canvas.height / 2
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
          x += sliceWidth
        }

        ctx.lineTo(canvas.width, canvas.height / 2)
        ctx.stroke()
      }
      draw()
    }
  }, [showWaveform])

  // Particle effects
  useEffect(() => {
    if (particles.length > 0) {
      const interval = setInterval(() => {
        setParticles(prev => prev.filter(p => p.life > 0).map(p => ({
          ...p,
          y: p.y - 2,
          life: p.life - 1
        })))
      }, 50)
      return () => clearInterval(interval)
    }
  }, [particles])

  const createParticle = (x) => {
    const newParticle = {
      id: Date.now() + Math.random(),
      x,
      y: 400,
      life: 50,
      emoji: ['🎵', '🎶', '♪', '♫', '🎼'][Math.floor(Math.random() * 5)]
    }
    setParticles(prev => [...prev, newParticle])
  }

  // Keyboard handlers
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
      analyserRef.current = audioContextRef.current.createAnalyser()
      analyserRef.current.connect(audioContextRef.current.destination)
    }

    const audioContext = audioContextRef.current
    const frequency = getFrequency(note)

    if (frequency) {
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(analyserRef.current)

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

      // Create particle effect
      const keyIndex = [...whiteKeys, ...blackKeys].findIndex(k => k.note === note)
      createParticle(200 + keyIndex * 60)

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

  const stopRecording = () => setIsRecording(false)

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
          gainNode.connect(analyserRef.current || audioContext.destination)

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
      if (isLooping) setTimeout(() => playRecording(), 500)
    }, (maxTime / tempo) + 1000)
  }

  const clearRecording = () => {
    setRecordedNotes([])
    setHistory([[]])
    setHistoryIndex(0)
  }

  // Save to LocalStorage
  const saveComposition = () => {
    if (recordedNotes.length === 0) return
    const name = compositionName || `Composition ${savedCompositions.length + 1}`
    const composition = {
      id: Date.now(),
      name,
      notes: recordedNotes,
      instrument,
      tempo,
      date: new Date().toISOString()
    }
    const updated = [...savedCompositions, composition]
    setSavedCompositions(updated)
    localStorage.setItem('pianoCompositions', JSON.stringify(updated))
    setCompositionName('')
    alert(`✅ Saved as "${name}"!`)
  }

  const loadComposition = (comp) => {
    setRecordedNotes(comp.notes)
    setInstrument(comp.instrument)
    setTempo(comp.tempo)
    alert(`✅ Loaded "${comp.name}"!`)
  }

  const deleteComposition = (id) => {
    const updated = savedCompositions.filter(c => c.id !== id)
    setSavedCompositions(updated)
    localStorage.setItem('pianoCompositions', JSON.stringify(updated))
  }

  // Download as JSON (MIDI-like format)
  const downloadMIDI = () => {
    if (recordedNotes.length === 0) return
    const data = {
      format: 'piano-composition',
      version: '1.0',
      notes: recordedNotes,
      instrument,
      tempo,
      bpm,
      octaveShift
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${compositionName || 'composition'}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Generate shareable link
  const generateShareLink = () => {
    if (recordedNotes.length === 0) return
    const data = btoa(JSON.stringify({ notes: recordedNotes, instrument, tempo }))
    const url = `${window.location.origin}${window.location.pathname}?composition=${data}`
    navigator.clipboard.writeText(url)
    alert('🔗 Share link copied to clipboard!')
  }

  // Generate QR Code (simple text-based)
  const generateQR = () => {
    if (recordedNotes.length === 0) return
    const data = btoa(JSON.stringify({ notes: recordedNotes.slice(0, 20) })) // Limit for QR
    window.open(`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(data)}`, '_blank')
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${themes[theme].bg} transition-all duration-500 p-4`}>
      <div className="max-w-7xl mx-auto">
        {/* Particles */}
        {particles.map(p => (
          <div
            key={p.id}
            className="fixed text-4xl pointer-events-none transition-all duration-100"
            style={{ left: p.x, top: p.y, opacity: p.life / 50 }}
          >
            {p.emoji}
          </div>
        ))}

        {/* Header */}
        <div className="text-center mb-4">
          <button onClick={onBack} className="btn-secondary mb-2">← Back</button>
          <h1 className="text-4xl md:text-5xl font-bold mb-2 text-white">
            🎹 Ultimate Piano Studio
          </h1>
        </div>

        {/* Theme & Visual Controls */}
        <div className="music-card mb-3">
          <div className="flex flex-wrap gap-3 items-center justify-center">
            <select value={theme} onChange={(e) => setTheme(e.target.value)} className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white">
              {Object.entries(themes).map(([key, { name }]) => (
                <option key={key} value={key} className="bg-gray-800">{name}</option>
              ))}
            </select>
            <select value={pianoSkin} onChange={(e) => setPianoSkin(e.target.value)} className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white">
              {Object.entries(pianoSkins).map(([key, { name }]) => (
                <option key={key} value={key} className="bg-gray-800">🎨 {name}</option>
              ))}
            </select>
            <button onClick={() => setShowWaveform(!showWaveform)} className={`btn-secondary ${showWaveform ? 'bg-green-500' : ''}`}>
              {showWaveform ? '📊 Waveform ON' : '📊 Waveform OFF'}
            </button>
            <button onClick={toggleFullscreen} className="btn-secondary">
              {isFullscreen ? '🗗 Exit Fullscreen' : '⛶ Fullscreen'}
            </button>
          </div>
        </div>

        {/* Waveform Canvas */}
        {showWaveform && (
          <div className="music-card mb-3">
            <canvas ref={canvasRef} width="800" height="100" className="w-full rounded-lg bg-black/50" />
          </div>
        )}

        {/* Controls */}
        <div className="music-card mb-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div>
              <label className="block font-semibold mb-1">🔊 Volume: {Math.round(volume * 100)}%</label>
              <input type="range" min="0" max="1" step="0.01" value={volume} onChange={(e) => setVolume(parseFloat(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="block font-semibold mb-1">⏱️ Tempo: {tempo.toFixed(1)}x</label>
              <input type="range" min="0.5" max="2" step="0.1" value={tempo} onChange={(e) => setTempo(parseFloat(e.target.value))} className="w-full" />
            </div>
            <div>
              <label className="block font-semibold mb-1">🎵 Octave: {octaveShift > 0 ? '+' : ''}{octaveShift}</label>
              <div className="flex gap-1">
                <button onClick={() => setOctaveShift(Math.max(-2, octaveShift - 1))} className="btn-secondary flex-1 py-1">-</button>
                <button onClick={() => setOctaveShift(0)} className="btn-secondary flex-1 py-1">0</button>
                <button onClick={() => setOctaveShift(Math.min(2, octaveShift + 1))} className="btn-secondary flex-1 py-1">+</button>
              </div>
            </div>
            <div>
              <label className="block font-semibold mb-1">🎸 Instrument</label>
              <select value={instrument} onChange={(e) => setInstrument(e.target.value)} className="w-full px-2 py-1 rounded bg-white/10 border border-white/20 text-white">
                {Object.entries(instruments).map(([key, { name }]) => (
                  <option key={key} value={key} className="bg-gray-800">{name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Piano */}
        <div className="music-card mb-3">
          <div className="relative flex justify-center items-end h-48 px-4">
            <div className="flex gap-1">
              {whiteKeys.map((key) => (
                <button
                  key={key.note}
                  onClick={() => playNote(key.note)}
                  className={`${pianoSkins[pianoSkin].white} hover:brightness-90 active:brightness-75 border-2 border-gray-800 rounded-b-lg shadow-lg w-12 h-40 flex flex-col items-center justify-between py-1 text-gray-800 font-bold text-xs transition-all ${
                    activeNotes.has(key.note) ? 'scale-95 brightness-75' : ''
                  }`}
                >
                  <span className="bg-gray-200 px-1 rounded text-xs">{key.key}</span>
                  <span>{key.label}</span>
                </button>
              ))}
            </div>
            <div className="absolute inset-0 flex justify-center items-start px-4 pointer-events-none">
              <div className="flex gap-1 relative" style={{ width: `${whiteKeys.length * 52}px` }}>
                {blackKeys.map((key) => (
                  <button
                    key={key.note}
                    onClick={() => playNote(key.note)}
                    className={`${pianoSkins[pianoSkin].black} hover:brightness-110 active:brightness-90 border border-black rounded-b-md shadow-xl w-8 h-28 absolute pointer-events-auto text-white font-semibold text-xs flex flex-col items-center justify-between py-1 transition-all ${
                      activeNotes.has(key.note) ? 'scale-95 brightness-110' : ''
                    }`}
                    style={{ left: `${(key.position * 52) - 16}px` }}
                  >
                    <span className="bg-gray-700 px-1 rounded text-xs">{key.key}</span>
                    <span>{key.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recording Controls */}
        <div className="music-card mb-3">
          <div className="flex flex-wrap gap-2 justify-center text-sm">
            {!isRecording ? (
              <button onClick={startRecording} className="btn-primary">🔴 Record</button>
            ) : (
              <button onClick={stopRecording} className="bg-red-500 hover:bg-red-600 text-white font-bold px-4 py-2 rounded-full animate-pulse">⏹️ Stop</button>
            )}
            <button onClick={playRecording} disabled={recordedNotes.length === 0 || isPlaying} className={`btn-secondary ${recordedNotes.length === 0 || isPlaying ? 'opacity-50' : ''}`}>
              {isPlaying ? '⏸️ Playing...' : '▶️ Play'}
            </button>
            <button onClick={() => setIsLooping(!isLooping)} className={`${isLooping ? 'bg-green-500' : 'btn-secondary'} px-3 py-2 rounded-full font-semibold`}>
              🔁 {isLooping ? 'ON' : 'OFF'}
            </button>
            <button onClick={clearRecording} disabled={recordedNotes.length === 0} className={`btn-secondary ${recordedNotes.length === 0 ? 'opacity-50' : ''}`}>🗑️</button>
            <button onClick={undo} disabled={historyIndex <= 0} className={`btn-secondary ${historyIndex <= 0 ? 'opacity-50' : ''}`}>↶</button>
            <button onClick={redo} disabled={historyIndex >= history.length - 1} className={`btn-secondary ${historyIndex >= history.length - 1 ? 'opacity-50' : ''}`}>↷</button>
            <span className="text-white font-semibold px-3 py-2">📝 {recordedNotes.length}</span>
          </div>
        </div>

        {/* Save & Export */}
        <div className="music-card mb-3">
          <div className="flex flex-wrap gap-2 items-center justify-center text-sm">
            <input
              type="text"
              value={compositionName}
              onChange={(e) => setCompositionName(e.target.value)}
              placeholder="Composition name..."
              className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/40"
            />
            <button onClick={saveComposition} disabled={recordedNotes.length === 0} className={`btn-primary ${recordedNotes.length === 0 ? 'opacity-50' : ''}`}>💾 Save</button>
            <button onClick={downloadMIDI} disabled={recordedNotes.length === 0} className={`btn-secondary ${recordedNotes.length === 0 ? 'opacity-50' : ''}`}>📥 Download</button>
            <button onClick={generateShareLink} disabled={recordedNotes.length === 0} className={`btn-secondary ${recordedNotes.length === 0 ? 'opacity-50' : ''}`}>🔗 Share</button>
            <button onClick={generateQR} disabled={recordedNotes.length === 0} className={`btn-secondary ${recordedNotes.length === 0 ? 'opacity-50' : ''}`}>📱 QR</button>
          </div>
        </div>

        {/* Saved Compositions */}
        {savedCompositions.length > 0 && (
          <div className="music-card">
            <h3 className="font-bold mb-2 text-white">💾 Saved Compositions:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {savedCompositions.map(comp => (
                <div key={comp.id} className="bg-white/10 p-2 rounded-lg flex justify-between items-center">
                  <div className="text-white text-sm">
                    <div className="font-semibold">{comp.name}</div>
                    <div className="text-xs text-white/60">{comp.notes.length} notes • {new Date(comp.date).toLocaleDateString()}</div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => loadComposition(comp)} className="btn-secondary text-xs px-2 py-1">Load</button>
                    <button onClick={() => deleteComposition(comp.id)} className="bg-red-500 hover:bg-red-600 text-white text-xs px-2 py-1 rounded">×</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Made with Bob
