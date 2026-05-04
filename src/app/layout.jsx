import './globals.css'

export const metadata = {
  title: 'AHA/ACC Acute PE Risk Calculator',
  description: 'Merged pulmonary embolism diagnostic and AHA/ACC A-E risk category calculator.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
