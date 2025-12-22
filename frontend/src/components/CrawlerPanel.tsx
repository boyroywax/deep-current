/**
 * Crawler interface component
 */

import { useState } from 'react';
import { BrowserCrawler } from '../utils/crawler';
import type { CrawledPage, CrawlProgress } from '../types';

interface CrawlerPanelProps {
  onCrawlComplete: (pages: CrawledPage[]) => void;
}

export function CrawlerPanel({ onCrawlComplete }: CrawlerPanelProps) {
  const [url, setUrl] = useState('');
  const [maxPages, setMaxPages] = useState(5);
  const [progress, setProgress] = useState<CrawlProgress>({
    current: 0,
    total: 0,
    currentUrl: '',
    status: 'idle',
  });

  const handleCrawl = async () => {
    if (!url) return;

    setProgress({
      current: 0,
      total: maxPages,
      currentUrl: url,
      status: 'crawling',
    });

    try {
      const crawler = new BrowserCrawler({
        maxPages,
        delayMs: 1000,
        onProgress: (current, total, currentUrl) => {
          setProgress({
            current,
            total,
            currentUrl,
            status: 'crawling',
            message: `Crawling ${current}/${total}`,
          });
        },
      });

      const pages = await crawler.crawl(url);

      setProgress({
        current: pages.length,
        total: pages.length,
        currentUrl: '',
        status: 'complete',
        message: `Successfully crawled ${pages.length} pages`,
      });

      onCrawlComplete(pages);
    } catch (error) {
      setProgress({
        current: 0,
        total: 0,
        currentUrl: '',
        status: 'error',
        message: error instanceof Error ? error.message : 'Crawl failed',
      });
    }
  };

  return (
    <div className="crawler-panel">
      <h2>🕷️ Web Crawler</h2>

      <div className="form-group">
        <label htmlFor="url">Starting URL:</label>
        <input
          id="url"
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com"
          disabled={progress.status === 'crawling'}
        />
      </div>

      <div className="form-group">
        <label htmlFor="maxPages">Max Pages:</label>
        <input
          id="maxPages"
          type="number"
          min="1"
          max="20"
          value={maxPages}
          onChange={(e) => setMaxPages(parseInt(e.target.value) || 5)}
          disabled={progress.status === 'crawling'}
        />
      </div>

      <button
        onClick={handleCrawl}
        disabled={!url || progress.status === 'crawling'}
        className="btn-primary"
      >
        {progress.status === 'crawling' ? 'Crawling...' : 'Start Crawl'}
      </button>

      {progress.status !== 'idle' && (
        <div className={`progress-info status-${progress.status}`}>
          {progress.message && <p>{progress.message}</p>}
          {progress.status === 'crawling' && (
            <>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                />
              </div>
              <p className="progress-url">{progress.currentUrl}</p>
            </>
          )}
        </div>
      )}

      <div className="info-box">
        <p><strong>Note:</strong> Due to CORS restrictions, some websites may not be accessible.
        The crawler uses a proxy service for demonstration purposes.</p>
      </div>
    </div>
  );
}
