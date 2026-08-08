import './globals.css'

export const metadata = {
  title: '🎵 Musical Note Creator',
  description: 'Create beautiful melodies with our fun piano and AI music generator!',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gradient-to-br from-purple-900 via-blue-900 to-pink-900 min-h-screen">
        {children}
      </body>
    </html>
  )
}

// Made with Bob
