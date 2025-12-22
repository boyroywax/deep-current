/**
 * Shared types for the P2P web crawler frontend
 */

export interface CrawledPage {
  url: string;
  title: string;
  content: string;
  links: string[];
  timestamp: number;
  cid?: string;
}

export interface SearchResult {
  url: string;
  title: string;
  snippet: string;
  cid: string;
  relevance: number;
}

export interface IndexEntry {
  term: string;
  pages: {
    cid: string;
    url: string;
    frequency: number;
  }[];
}

export interface SearchIndex {
  terms: Record<string, IndexEntry>;
  pages: Record<string, CrawledPage>;
}

export interface CrawlProgress {
  current: number;
  total: number;
  currentUrl: string;
  status: 'idle' | 'crawling' | 'indexing' | 'storing' | 'complete' | 'error';
  message?: string;
}
