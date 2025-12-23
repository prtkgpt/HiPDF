import { useState } from 'react'
import './App.css'
import PDFMerger from './components/PDFMerger'
import PDFSplitter from './components/PDFSplitter'
import PDFCompressor from './components/PDFCompressor'
import ImageToPDF from './components/ImageToPDF'

type Tool = 'merge' | 'split' | 'compress' | 'image-to-pdf'

function App() {
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null)

  const tools = [
    { id: 'merge' as Tool, name: 'Merge PDFs', description: 'Combine multiple PDF files into one', icon: '📑' },
    { id: 'split' as Tool, name: 'Split PDF', description: 'Extract pages from a PDF', icon: '✂️' },
    { id: 'compress' as Tool, name: 'Compress PDF', description: 'Reduce PDF file size', icon: '🗜️' },
    { id: 'image-to-pdf' as Tool, name: 'Image to PDF', description: 'Convert images to PDF', icon: '🖼️' },
  ]

  const renderTool = () => {
    switch (selectedTool) {
      case 'merge':
        return <PDFMerger />
      case 'split':
        return <PDFSplitter />
      case 'compress':
        return <PDFCompressor />
      case 'image-to-pdf':
        return <ImageToPDF />
      default:
        return null
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>📄 PDF0.dev</h1>
        <p className="tagline">Free PDF Tools - All processing happens in your browser</p>
      </header>

      {!selectedTool ? (
        <div className="tools-grid">
          {tools.map((tool) => (
            <button
              key={tool.id}
              className="tool-card"
              onClick={() => setSelectedTool(tool.id)}
            >
              <span className="tool-icon">{tool.icon}</span>
              <h3>{tool.name}</h3>
              <p>{tool.description}</p>
            </button>
          ))}
        </div>
      ) : (
        <div className="tool-container">
          <button className="back-button" onClick={() => setSelectedTool(null)}>
            ← Back to Tools
          </button>
          {renderTool()}
        </div>
      )}

      <footer className="footer">
        <p>🔒 Privacy-first: All files are processed locally in your browser. Nothing is uploaded to any server.</p>
      </footer>
    </div>
  )
}

export default App
