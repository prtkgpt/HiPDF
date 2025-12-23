# PDF0.dev - Free PDF Tools

A privacy-first, browser-based PDF manipulation toolkit. All processing happens locally in your browser - no files are uploaded to any server.

## Features

- **Merge PDFs** - Combine multiple PDF files into one document
- **Split PDF** - Extract specific pages from a PDF
- **Compress PDF** - Reduce PDF file size
- **Image to PDF** - Convert images to PDF format

## Privacy & Security

All file processing happens entirely in your browser using JavaScript. Your files never leave your device and are not uploaded to any server. This makes PDF0.dev:

- ✅ Completely private
- ✅ Secure
- ✅ Fast (no upload/download time)
- ✅ Works offline (after initial load)

## Tech Stack

- **React** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **pdf-lib** - PDF manipulation library
- **react-dropzone** - File upload handling

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd HiPDF
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory, ready to be deployed to any static hosting service.

## Deployment

This app can be deployed to any static hosting service:

- **Vercel**: `vercel deploy`
- **Netlify**: Drag and drop the `dist` folder
- **GitHub Pages**: Use the `gh-pages` branch
- **Cloudflare Pages**: Connect your repository

## Browser Support

Requires a modern browser with support for:
- ES2020
- WebAssembly (for pdf-lib)
- File API
- Blob API

Tested on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for any purpose.

## Acknowledgments

- [pdf-lib](https://pdf-lib.js.org/) - PDF manipulation
- [react-dropzone](https://react-dropzone.js.org/) - File handling

---

Made with ❤️ for privacy-conscious users
