import { useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { PDFDocument } from 'pdf-lib'
import './PDFTool.css'

function PDFSplitter() {
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState<number>(0)
  const [pageRange, setPageRange] = useState<string>('')
  const [isProcessing, setIsProcessing] = useState(false)

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    onDrop: async (acceptedFiles) => {
      const pdfFile = acceptedFiles[0]
      setFile(pdfFile)

      // Get page count
      const arrayBuffer = await pdfFile.arrayBuffer()
      const pdf = await PDFDocument.load(arrayBuffer)
      setPageCount(pdf.getPageCount())
    },
  })

  const splitPDF = async () => {
    if (!file) return

    setIsProcessing(true)

    try {
      const arrayBuffer = await file.arrayBuffer()
      const pdfDoc = await PDFDocument.load(arrayBuffer)

      // Parse page range (e.g., "1-3,5,7-9")
      const ranges = pageRange.split(',').map(r => r.trim())
      const pages: number[] = []

      for (const range of ranges) {
        if (range.includes('-')) {
          const [start, end] = range.split('-').map(Number)
          for (let i = start; i <= end; i++) {
            if (i >= 1 && i <= pageCount) {
              pages.push(i - 1) // Convert to 0-indexed
            }
          }
        } else {
          const page = Number(range)
          if (page >= 1 && page <= pageCount) {
            pages.push(page - 1) // Convert to 0-indexed
          }
        }
      }

      if (pages.length === 0) {
        alert('No valid pages selected')
        setIsProcessing(false)
        return
      }

      const newPdf = await PDFDocument.create()
      const copiedPages = await newPdf.copyPages(pdfDoc, pages)
      copiedPages.forEach((page) => newPdf.addPage(page))

      const pdfBytes = await newPdf.save()
      const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `split-${file.name}`
      link.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error splitting PDF:', error)
      alert('Error splitting PDF. Please check your page range and try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="pdf-tool">
      <h2>Split PDF</h2>
      <p className="tool-description">Extract specific pages from a PDF document</p>

      <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
        <input {...getInputProps()} />
        <div className="dropzone-content">
          <span className="dropzone-icon">📁</span>
          <p>Drag & drop a PDF file here, or click to select</p>
        </div>
      </div>

      {file && (
        <div className="file-info">
          <h3>{file.name}</h3>
          <p>Total pages: {pageCount}</p>

          <div className="input-group">
            <label>
              Pages to extract (e.g., "1-3,5,7-9"):
              <input
                type="text"
                value={pageRange}
                onChange={(e) => setPageRange(e.target.value)}
                placeholder="1-3,5,7-9"
                className="input"
              />
            </label>
          </div>

          <button
            onClick={splitPDF}
            disabled={isProcessing || !pageRange}
            className="btn-primary"
          >
            {isProcessing ? 'Splitting...' : 'Split PDF'}
          </button>
        </div>
      )}
    </div>
  )
}

export default PDFSplitter
