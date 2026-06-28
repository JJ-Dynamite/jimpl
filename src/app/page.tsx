'use client'
import { useState, useRef } from 'react'
export default function Home() {
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const handleFile = async (file: File) => {
    setLoading(true)
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/analyze', { method: 'POST', body: fd })
    const data = await res.json()
    setResult(data)
    setLoading(false)
  }
  const onDrop = (e: React.DragEvent) => { e.preventDefault(); setDragActive(false); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]) }
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-cyan-600 bg-clip-text text-transparent">Jimpl</h1>
        <p className="text-gray-400 mb-8">Read and strip photo metadata</p>
        <div onDragOver={e => { e.preventDefault(); setDragActive(true) }} onDragLeave={() => setDragActive(false)} onDrop={onDrop} onClick={() => inputRef.current?.click()} className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition ${dragActive ? 'border-blue-500 bg-blue-500/10' : 'border-white/20 hover:border-white/40'}`}>
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
          {loading ? <p className="text-gray-400">Analyzing...</p> : <p className="text-gray-400">Drag & drop a photo or click to browse</p>}
        </div>
        {result && (
          <div className="mt-8 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 overflow-hidden">
            <div className="p-4 border-b border-white/10"><h2 className="font-semibold">{result.filename}</h2></div>
            <table className="w-full">
              <thead><tr className="text-left text-gray-400 text-sm"><th className="p-3">Key</th><th className="p-3">Value</th></tr></thead>
              <tbody>{result.entries?.map((e: any, i: number) => (<tr key={i} className="border-t border-white/10"><td className="p-3 font-mono text-sm text-blue-300">{e.key}</td><td className="p-3 font-mono text-sm">{e.value}</td></tr>))}</tbody>
            </table>
            {result.entries?.length === 0 && <p className="p-4 text-gray-400">No EXIF data found</p>}
          </div>
        )}
      </div>
    </main>
  )
}
