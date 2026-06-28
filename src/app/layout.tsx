import './globals.css'
export const metadata = { title: 'Jimpl - Photo Metadata Reader', description: 'Read and strip photo metadata' }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body className="antialiased">{children}</body></html>)
}
