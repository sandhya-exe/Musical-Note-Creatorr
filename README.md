# Musical Note Creator

A Next.js music playground with two built-in experiences:
- an interactive piano studio for recording and managing melodies
- a mood-based melody generator with staff notation playback

## Features

### Piano Studio
- Interactive white and black piano keys
- Mouse and keyboard input support
- Real-time sound synthesis with the Web Audio API
- Recording and playback
- Loop playback
- Undo and redo for recorded notes
- Volume, tempo, and octave controls
- Instrument selection: Piano, Guitar, Flute, Strings
- Theme selection: Dark, Light, Colorful, Ocean
- Piano skins: Classic, Neon, Gold, Rainbow
- Waveform visualisation
- Fullscreen mode
- Save compositions in browser local storage
- Download compositions as JSON
- Shareable composition link generation
- QR code generation for saved note data

### AI Music Creator
- Mood-based melody generation
- Preset mood suggestions
- Custom mood input
- Musical staff rendering with VexFlow
- Melody playback in the browser

## Tech Stack
- [Next.js](https://nextjs.org/)
- [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [VexFlow](https://www.vexflow.com/)
- Web Audio API

## Project Structure

```text
musical-note-creator/
├── app/
│   ├── layout.js
│   ├── page.js
│   └── globals.css
├── components/
│   ├── AIVersion.js
│   ├── PianoVersion.js
│   └── PianoVersionEnhanced.js
├── package.json
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18 or newer
- npm

### Installation

```bash
npm install
```

### Run in development

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### Production build

```bash
npm run build
npm start
```

## How to Use

### Home Screen
When the app starts, choose one of these modes:
- **Fun Piano / Ultimate Piano Studio**
- **AI Music Creator**

### Piano Studio
1. Click piano keys or use keyboard shortcuts.
2. Press **Record** to start capturing notes.
3. Play your melody.
4. Press **Stop** when finished.
5. Use **Play** to listen back.
6. Optionally loop, clear, undo, redo, save, download, share, or generate a QR code.
7. Adjust volume, tempo, octave, theme, piano skin, and instrument as needed.

#### Keyboard shortcuts
- White keys: `A S D F G H J K`
- Black keys: `W E T Y U`

### AI Music Creator
1. Pick a suggested mood or type your own.
2. Click **Generate**.
3. Review the generated staff notation and note sequence.
4. Click **Play Melody** to listen.
5. Click **Generate New** to create another melody.

## Troubleshooting

### `npm` or `node` is not recognized
Install the latest LTS version of Node.js from [nodejs.org](https://nodejs.org/) and reopen your terminal.

### Port 3000 is already in use
Run the app on another port:

```bash
npm run dev -- -p 3001
```

Then open `http://localhost:3001`.

### Audio is not playing
- Click somewhere on the page before trying again
- Check system and browser volume
- Make sure the browser allows audio playback

### Staff notation does not render
- Refresh the page
- Use a modern browser such as Chrome, Edge, or Firefox

## Notes
- Browser audio requires user interaction before playback starts.
- Saved compositions are stored in the current browser using local storage.
- QR generation uses an external QR image service opened in a new browser tab.
- The AI mode currently uses predefined melody patterns matched to mood text.

## Available Scripts
- `npm run dev` - start the development server
- `npm run build` - create a production build
- `npm start` - run the production server
- `npm run lint` - run project linting

## License
This project is available for personal use and modification.