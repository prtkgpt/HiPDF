import { useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { PDFDocument } from 'pdf-lib'
import './PDFTool.css'

function PDFMerger() {
  const [files, setFiles] = useState<File[]>([])
  const [isProcessing, setIsProcessing] = useState(false)

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    onDrop: (acceptedFiles) => {
      setFiles((prev) => [...prev, ...acceptedFiles])
    },
  })

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const moveFile = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === files.length - 1)
    ) {
      return
    }

    const newFiles = [...files]
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    ;[newFiles[index], newFiles[targetIndex]] = [newFiles[targetIndex], newFiles[index]]
    setFiles(newFiles)
  }

  const mergePDFs = async () => {
    if (files.length < 2) {
      alert('Please add at least 2 PDF files to merge')
      return
    }

    setIsProcessing(true)

    try {
      const mergedPdf = await PDFDocument.create()

      for (const file of files) {
        const arrayBuffer = await file.arrayBuffer()
        const pdf = await PDFDocument.load(arrayBuffer)
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices())
        copiedPages.forEach((page) => mergedPdf.addPage(page))
      }

      const mergedPdfFile = await mergedPdf.save()
      const blob = new Blob([mergedPdfFile.buffer as ArrayBuffer], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'merged.pdf'
      link.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error merging PDFs:', error)
      alert('Error merging PDFs. Please make sure all files are valid PDFs.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="pdf-tool">
      <h2>Merge PDFs</h2>
      <p className="tool-description">Combine multiple PDF files into a single document</p>

      <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
        <input {...getInputProps()} />
        <div className="dropzone-content">
          <span className="dropzone-icon">📁</span>
          <p>Drag & drop PDF files here, or click to select</p>
        </div>
      </div>

      {files.length > 0 && (
        <div className="file-list">
          <h3>Files to merge ({files.length})</h3>
          {files.map((file, index) => (
            <div key={index} className="file-item">
              <span className="file-name">
                {index + 1}. {file.name}
              </span>
              <div className="file-actions">
                <button
                  onClick={() => moveFile(index, 'up')}
                  disabled={index === 0}
                  className="btn-small"
                >
                  ↑
                </button>
                <button
                  onClick={() => moveFile(index, 'down')}
                  disabled={index === files.length - 1}
                  className="btn-small"
                >
                  ↓
                </button>
                <button onClick={() => removeFile(index)} className="btn-small btn-danger">
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {files.length > 0 && (
        <button
          onClick={mergePDFs}
          disabled={isProcessing || files.length < 2}
          className="btn-primary"
        >
          {isProcessing ? 'Merging...' : 'Merge PDFs'}
        </button>
      )}
    </div>
  )
}

export default PDFMerger
