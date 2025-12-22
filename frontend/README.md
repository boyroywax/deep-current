# P2P Web Crawler Frontend

A React-based frontend for the P2P Web Crawler, providing an interactive interface for crawling websites, building search indices, and storing them in IPFS.

## Features

- **Web Crawling Interface** - Input URLs and crawl websites with configurable limits
- **Real-time Progress** - Visual progress indicators during crawling
- **Search Interface** - Full-text search across crawled content
- **IPFS Integration** - Store and retrieve search indices using Helia IPFS
- **P2P Sharing** - Share search indices via IPFS CIDs
- **Responsive Design** - Works on desktop and mobile devices

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Helia IPFS** - Browser-based IPFS node
- **Cheerio** - HTML parsing for web crawling

## Getting Started

### Installation

```bash
npm install --ignore-scripts
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

## Usage Guide

### 1. Initialize IPFS (Optional)

Click "Initialize IPFS Node" in the sidebar to enable P2P features.

### 2. Crawl a Website

1. Enter a URL (e.g., `https://example.com`)
2. Set max pages (1-20)
3. Click "Start Crawl"

**Note**: Due to CORS restrictions, some websites may not be accessible.

### 3. Search the Index

Enter search terms and view ranked results with snippets.

### 4. Store & Share (with IPFS)

- Click "Store Index to IPFS" to save your search index
- Copy the CID to share with others
- Load someone else's index by pasting their CID

## License

MIT
