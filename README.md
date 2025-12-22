# P2P Web Crawler with IPFS Search Index

[![CI](https://github.com/boyroywax/Deep-current/actions/workflows/ci.yml/badge.svg)](https://github.com/boyroywax/Deep-current/actions/workflows/ci.yml)
[![Code Quality](https://github.com/boyroywax/Deep-current/actions/workflows/code-quality.yml/badge.svg)](https://github.com/boyroywax/Deep-current/actions/workflows/code-quality.yml)
[![CD](https://github.com/boyroywax/Deep-current/actions/workflows/cd.yml/badge.svg)](https://github.com/boyroywax/Deep-current/actions/workflows/cd.yml)

A peer-to-peer web crawler and search index built with TypeScript and Helia IPFS. This prototype demonstrates how to create a decentralized search engine where crawled content and search indices are stored on IPFS and can be shared across a P2P network.

## Features

- **Web Crawler**: Fetches and parses web pages with configurable depth and limits
- **IPFS Storage**: Stores crawled content using Helia IPFS with content addressing
- **Search Index**: Builds an inverted index for full-text search
- **P2P Distribution**: Share search indices via IPFS CIDs
- **TypeScript**: Fully typed codebase for better developer experience
- **Interactive Frontend**: React-based web interface for easy crawling and searching

## Project Structure

This project includes both a Node.js backend and a React frontend:

- **Backend** (`src/`) - Node.js CLI application for crawling and indexing
- **Frontend** (`frontend/`) - React web app with browser-based IPFS

## Architecture

```
┌─────────────┐
│ Web Crawler │ ──> Fetches pages from the web
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ IPFS Store  │ ──> Stores content with CIDs
└──────┬──────┘
       │
       ▼
┌─────────────┐
│Search Index │ ──> Builds searchable index
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  IPFS CID   │ ──> Shareable search index
└─────────────┘
```

## Installation

```bash
# Install dependencies
npm install --ignore-scripts

# Build TypeScript
npm run build
```

Note: We use `--ignore-scripts` to skip native module builds that may fail in some environments. The core IPFS functionality will still work.

## Testing

This project includes a comprehensive test suite with Jest:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

### Test Coverage

- **Overall**: 94.28% statement coverage
- **SearchIndex**: 100% coverage (27 tests)
- **WebCrawler**: 88.33% coverage (11 tests)
- **IPFSStore**: 94.11% coverage (9 tests)

All tests use proper mocking for external dependencies (node-fetch, Helia IPFS) to ensure fast, reliable unit tests without requiring external services.

## Usage

### Backend (Node.js CLI)

```bash
# Crawl a website and build a search index
npm run dev

# Crawl a specific URL
npm run dev -- https://example.com
```

### Frontend (React Web App)

The frontend provides an interactive web interface for crawling and searching:

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install --ignore-scripts

# Start development server
npm run dev
```

Then open `http://localhost:5173` in your browser.

**Frontend Features:**
- Visual web crawler interface
- Real-time crawl progress
- Interactive search with live results
- IPFS integration for storing and sharing indices
- Responsive design for desktop and mobile

See [`frontend/README.md`](frontend/README.md) for detailed frontend documentation.

### Programmatic Usage

```typescript
import { WebCrawler } from './crawler.js';
import { IPFSStore } from './ipfs-store.js';
import { SearchIndex } from './search-index.js';

// Initialize IPFS
const ipfsStore = new IPFSStore();
await ipfsStore.init();

// Crawl websites
const crawler = new WebCrawler({
  maxDepth: 2,
  maxPages: 10,
  delayMs: 1000,
});

const pages = await crawler.crawl('https://example.com');

// Store in IPFS
for (const page of pages) {
  page.cid = await ipfsStore.storePage(page);
}

// Build search index
const searchIndex = new SearchIndex();
searchIndex.buildIndex(pages);

// Search
const results = searchIndex.search('query term');

// Store index in IPFS for sharing
const indexData = searchIndex.export();
const indexCid = await ipfsStore.storeIndex(indexData);
console.log('Share this CID:', indexCid);
```

### Loading a Shared Index

```typescript
// Someone shares an index CID with you
const sharedIndexCid = 'bafybeig...';

// Retrieve it from IPFS
const indexData = await ipfsStore.getIndex(sharedIndexCid);

// Load into search index
const searchIndex = new SearchIndex();
searchIndex.import(indexData);

// Now you can search the shared index
const results = searchIndex.search('example');
```

## How It Works

### 1. Web Crawling

The `WebCrawler` class:
- Starts from a seed URL
- Fetches and parses HTML content
- Extracts links and follows them up to a specified depth
- Respects crawl delays to be polite to servers
- Filters links to stay within allowed domains

### 2. IPFS Storage

The `IPFSStore` class uses Helia to:
- Store crawled pages as content-addressed data
- Each page gets a unique CID (Content Identifier)
- Data is stored in a distributed hash table (DHT)
- Content can be retrieved by anyone with the CID

### 3. Search Indexing

The `SearchIndex` class:
- Tokenizes page content into searchable terms
- Builds an inverted index (term → pages)
- Tracks term frequency for relevance scoring
- Generates snippets highlighting search terms

### 4. P2P Distribution

The entire search index can be:
- Exported to JSON
- Stored in IPFS with a single CID
- Shared across the network
- Loaded by anyone with the CID

## Configuration

### Crawler Configuration

```typescript
const crawler = new WebCrawler({
  maxDepth: 2,        // How deep to crawl
  maxPages: 10,       // Maximum pages to crawl
  delayMs: 1000,      // Delay between requests
  allowedDomains: ['example.com'], // Optional domain filter
});
```

## Project Structure

```
src/
├── types.ts         # TypeScript type definitions
├── crawler.ts       # Web crawler implementation
├── ipfs-store.ts    # IPFS storage layer
├── search-index.ts  # Search index implementation
└── index.ts         # Main application entry point
```

## API Reference

### WebCrawler

- `crawl(seedUrl: string): Promise<CrawledPage[]>` - Start crawling from a URL
- `getStats()` - Get crawl statistics

### IPFSStore

- `init()` - Initialize the IPFS node
- `storePage(page: CrawledPage): Promise<string>` - Store a page, returns CID
- `getPage(cid: string): Promise<CrawledPage>` - Retrieve a page by CID
- `storeIndex(index: any): Promise<string>` - Store search index, returns CID
- `getIndex(cid: string): Promise<any>` - Retrieve index by CID
- `getNodeInfo()` - Get IPFS node information
- `stop()` - Stop the IPFS node

### SearchIndex

- `buildIndex(pages: CrawledPage[])` - Build index from pages
- `search(query: string, limit?: number): SearchResult[]` - Search the index
- `export()` - Export index to JSON
- `import(data: any)` - Import index from JSON
- `getStats()` - Get index statistics

## Example Output

```
=== P2P Web Crawler with IPFS ===

Initializing Helia IPFS node...
IPFS node initialized
Peer ID: 12D3KooW...

Starting crawl from: https://example.com

Crawling: https://example.com (depth: 0)
Stored page https://example.com with CID: bafybeig...

Crawled 5 pages

Index Statistics:
- Unique terms: 234
- Indexed pages: 5
- Avg terms/page: 46.80

Search index stored in IPFS:
CID: bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi

=== Example Searches ===

Query: "example"
Found 3 results:

1. Example Domain
   URL: https://example.com
   CID: bafybeig...
   Relevance: 8
   Snippet: ...This domain is for use in illustrative examples...
```

## Use Cases

1. **Decentralized Search**: Build and share search indices without central servers
2. **Archive Distribution**: Preserve and distribute web archives via IPFS
3. **Research**: Create domain-specific search engines
4. **Content Discovery**: Help users find content in P2P networks

## Limitations & Future Improvements

- Currently stores everything in memory
- No persistent storage between runs
- Limited P2P networking (node-datachannel disabled)
- Basic search relevance algorithm
- No robots.txt compliance yet

Future enhancements could include:
- Persistent storage with databases
- Advanced relevance ranking (TF-IDF, PageRank)
- Distributed crawling across multiple nodes
- Full P2P discovery and replication
- Web UI for search interface

## CI/CD Pipeline

This project includes a comprehensive CI/CD pipeline using GitHub Actions:

### Continuous Integration (CI)

The CI pipeline runs automatically on every push and pull request:

- **Multi-version testing**: Tests run on Node.js 18.x, 20.x, and 22.x
- **Build verification**: Ensures the TypeScript compilation succeeds
- **Test execution**: Runs the complete test suite with coverage reporting
- **Code coverage**: Uploads coverage reports to Codecov (optional)
- **Security audit**: Checks for known vulnerabilities in dependencies

### Code Quality Checks

Automated code quality checks include:

- **TypeScript type checking**: Ensures type safety across the codebase
- **Format checking**: Verifies code formatting consistency (Prettier, if configured)
- **Dependency review**: Analyzes new dependencies in pull requests for security and licensing issues

### Pull Request Automation

Pull requests benefit from additional automation:

- **Coverage reporting**: Automatic test coverage comments on PRs
- **Size labeling**: PRs are automatically labeled by size (XS, S, M, L, XL)
- **Title convention checking**: Suggests conventional commit format for PR titles

### Continuous Deployment (CD)

The CD pipeline handles package publishing:

- **Automatic publishing**: Publishes to npm when a new release is created
- **Manual deployment**: Supports manual deployment via workflow dispatch
- **Version management**: Automatically creates Git tags for new versions
- **GitHub releases**: Creates release notes for published versions

### Nightly Builds

Scheduled nightly builds provide ongoing quality assurance:

- **Daily test runs**: Complete test suite runs every night at 2 AM UTC
- **Dependency audits**: Regular security checks for vulnerabilities
- **Outdated packages**: Reports on dependencies that need updating
- **Coverage tracking**: Maintains historical coverage data

### Workflows Overview

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| `ci.yml` | Push, PR | Run tests and build verification |
| `code-quality.yml` | Push, PR | Type checking and code quality |
| `pr-automation.yml` | PR events | Add labels, coverage comments |
| `cd.yml` | Release, Manual | Publish package to npm |
| `nightly.yml` | Schedule, Manual | Nightly tests and security audits |

### Setting Up CI/CD

To enable full CI/CD functionality, configure these secrets in your repository:

1. **NPM_TOKEN**: Required for publishing to npm (Settings → Secrets → Actions)
2. **CODECOV_TOKEN**: Optional, for coverage reporting (get from codecov.io)

### Running Workflows Locally

You can test workflows locally using [act](https://github.com/nektos/act):

```bash
# Install act
brew install act  # macOS
# or
curl https://raw.githubusercontent.com/nektos/act/master/install.sh | sudo bash

# Run CI workflow
act push

# Run PR workflow
act pull_request
```

## License

MIT

## Contributing

This is a prototype for demonstration purposes. Feel free to fork and extend!
