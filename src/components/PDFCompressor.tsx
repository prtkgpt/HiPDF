import { useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { PDFDocument } from 'pdf-lib'
import './PDFTool.css'

function PDFCompressor() {
  const [file, setFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [originalSize, setOriginalSize] = useState<number>(0)

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      const pdfFile = acceptedFiles[0]
      setFile(pdfFile)
      setOriginalSize(pdfFile.size)
    },
  })

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const compressPDF = async () => {
    if (!file) return

    setIsProcessing(true)

    try {
      const arrayBuffer = await file.arrayBuffer()
      const pdfDoc = await PDFDocument.load(arrayBuffer)

      // Basic compression: remove metadata and compress
      pdfDoc.setTitle('')
      pdfDoc.setAuthor('')
      pdfDoc.setSubject('')
      pdfDoc.setKeywords([])
      pdfDoc.setProducer('')
      pdfDoc.setCreator('')

      const pdfBytes = await pdfDoc.save({
        useObjectStreams: true,
        addDefaultPage: false,
      })

      const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' })
      const compressedSize = blob.size
      const reduction = ((originalSize - compressedSize) / originalSize) * 100

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `compressed-${file.name}`
      link.click()
      URL.revokeObjectURL(url)

      alert(
        `Compression complete!\nOriginal: ${formatBytes(originalSize)}\nCompressed: ${formatBytes(
          compressedSize
        )}\nReduction: ${reduction.toFixed(1)}%`
      )
    } catch (error) {
      console.error('Error compressing PDF:', error)
      alert('Error compressing PDF. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="pdf-tool">
      <h2>Compress PDF</h2>
      <p className="tool-description">Reduce PDF file size by optimizing and removing unnecessary data</p>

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
          <p>Original size: {formatBytes(originalSize)}</p>

          <button onClick={compressPDF} disabled={isProcessing} className="btn-primary">
            {isProcessing ? 'Compressing...' : 'Compress PDF'}
          </button>
        </div>
      )}
    </div>
  )
}

export default PDFCompressor
