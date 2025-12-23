import { useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { PDFDocument } from 'pdf-lib'
import './PDFTool.css'

function ImageToPDF() {
  const [images, setImages] = useState<File[]>([])
  const [isProcessing, setIsProcessing] = useState(false)

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp'] },
    onDrop: (acceptedFiles) => {
      setImages((prev) => [...prev, ...acceptedFiles])
    },
  })

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  const moveImage = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === images.length - 1)
    ) {
      return
    }

    const newImages = [...images]
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    ;[newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]]
    setImages(newImages)
  }

  const convertToPDF = async () => {
    if (images.length === 0) return

    setIsProcessing(true)

    try {
      const pdfDoc = await PDFDocument.create()

      for (const imageFile of images) {
        const arrayBuffer = await imageFile.arrayBuffer()
        let image

        if (imageFile.type === 'image/png') {
          image = await pdfDoc.embedPng(arrayBuffer)
        } else if (
          imageFile.type === 'image/jpeg' ||
          imageFile.type === 'image/jpg'
        ) {
          image = await pdfDoc.embedJpg(arrayBuffer)
        } else {
          // For other formats, we'll need to convert to a canvas first
          const img = new Image()
          const blob = new Blob([arrayBuffer], { type: imageFile.type })
          const url = URL.createObjectURL(blob)

          await new Promise((resolve, reject) => {
            img.onload = resolve
            img.onerror = reject
            img.src = url
          })

          const canvas = document.createElement('canvas')
          canvas.width = img.width
          canvas.height = img.height
          const ctx = canvas.getContext('2d')
          ctx?.drawImage(img, 0, 0)

          const pngDataUrl = canvas.toDataURL('image/png')
          const pngData = await fetch(pngDataUrl).then((r) => r.arrayBuffer())
          image = await pdfDoc.embedPng(pngData)

          URL.revokeObjectURL(url)
        }

        const page = pdfDoc.addPage([image.width, image.height])
        page.drawImage(image, {
          x: 0,
          y: 0,
          width: image.width,
          height: image.height,
        })
      }

      const pdfBytes = await pdfDoc.save()
      const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'images.pdf'
      link.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error converting images to PDF:', error)
      alert('Error converting images to PDF. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="pdf-tool">
      <h2>Image to PDF</h2>
      <p className="tool-description">Convert images to a PDF document</p>

      <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
        <input {...getInputProps()} />
        <div className="dropzone-content">
          <span className="dropzone-icon">🖼️</span>
          <p>Drag & drop images here, or click to select</p>
        </div>
      </div>

      {images.length > 0 && (
        <div className="file-list">
          <h3>Images ({images.length})</h3>
          {images.map((image, index) => (
            <div key={index} className="file-item">
              <span className="file-name">
                {index + 1}. {image.name}
              </span>
              <div className="file-actions">
                <button
                  onClick={() => moveImage(index, 'up')}
                  disabled={index === 0}
                  className="btn-small"
                >
                  ↑
                </button>
                <button
                  onClick={() => moveImage(index, 'down')}
                  disabled={index === images.length - 1}
                  className="btn-small"
                >
                  ↓
                </button>
                <button onClick={() => removeImage(index)} className="btn-small btn-danger">
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {images.length > 0 && (
        <button onClick={convertToPDF} disabled={isProcessing} className="btn-primary">
          {isProcessing ? 'Converting...' : 'Convert to PDF'}
        </button>
      )}
    </div>
  )
}

export default ImageToPDF
