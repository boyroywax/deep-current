/**
 * Main App component for P2P Web Crawler
 */

import { useState, useCallback } from 'react';
import { useIPFS } from './hooks/useIPFS';
import { SearchIndex } from './utils/searchIndex';
import { CrawlerPanel } from './components/CrawlerPanel';
import { SearchPanel } from './components/SearchPanel';
import { IPFSPanel } from './components/IPFSPanel';
import type { CrawledPage, SearchResult } from './types';
import './App.css';

const searchIndex = new SearchIndex();

function App() {
  const ipfs = useIPFS();
  const [indexStats, setIndexStats] = useState({ terms: 0, pages: 0 });
  const [indexCid, setIndexCid] = useState<string | null>(null);
  const [currentPages, setCurrentPages] = useState<CrawledPage[]>([]);

  const handleCrawlComplete = useCallback(async (pages: CrawledPage[]) => {
    console.log('Crawl complete:', pages.length, 'pages');

    // Store pages in IPFS if ready
    if (ipfs.isReady) {
      const pagesWithCids = await Promise.all(
        pages.map(async (page) => {
          const cid = await ipfs.storePage(page);
          return { ...page, cid: cid || undefined };
        })
      );

      setCurrentPages(pagesWithCids);
      searchIndex.buildIndex(pagesWithCids);
    } else {
      // Just build index without IPFS
      const pagesWithTempCids = pages.map((page, i) => ({
        ...page,
        cid: `local-${i}`,
      }));

      setCurrentPages(pagesWithTempCids);
      searchIndex.buildIndex(pagesWithTempCids);
    }

    setIndexStats(searchIndex.getStats());
  }, [ipfs]);

  const handleSearch = useCallback((query: string): SearchResult[] => {
    return searchIndex.search(query);
  }, []);

  const handleStoreIndex = useCallback(async () => {
    if (!ipfs.isReady) return;

    const indexData = searchIndex.export();
    const cid = await ipfs.storeIndex(indexData);

    if (cid) {
      setIndexCid(cid);
      alert(`Index stored successfully!\nCID: ${cid}`);
    }
  }, [ipfs]);

  const handleLoadIndex = useCallback(async (cid: string) => {
    if (!ipfs.isReady) return;

    const indexData = await ipfs.getIndex(cid);

    if (indexData) {
      searchIndex.import(indexData);
      setIndexStats(searchIndex.getStats());
      setIndexCid(cid);
      alert('Index loaded successfully!');
    } else {
      alert('Failed to load index');
    }
  }, [ipfs]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>🌐 P2P Web Crawler & Search</h1>
        <p className="subtitle">
          Decentralized web crawling and search indexing powered by IPFS
        </p>
      </header>

      <div className="container">
        <div className="main-content">
          <CrawlerPanel onCrawlComplete={handleCrawlComplete} />
          <SearchPanel onSearch={handleSearch} indexStats={indexStats} />
        </div>

        <aside className="sidebar">
          <IPFSPanel
            isReady={ipfs.isReady}
            isInitializing={ipfs.isInitializing}
            error={ipfs.error}
            peerId={ipfs.peerId}
            indexCid={indexCid}
            onInitialize={ipfs.initialize}
            onStoreIndex={handleStoreIndex}
            onLoadIndex={handleLoadIndex}
          />

          <div className="stats-panel">
            <h3>📊 Statistics</h3>
            <div className="stat-grid">
              <div className="stat-item">
                <span className="stat-label">Crawled Pages</span>
                <span className="stat-value">{currentPages.length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Index Terms</span>
                <span className="stat-value">{indexStats.terms}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">IPFS Status</span>
                <span className="stat-value">{ipfs.isReady ? '✓' : '✗'}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <footer className="app-footer">
        <p>Built with React, TypeScript, and Helia IPFS</p>
        <p>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer">
            View on GitHub
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
