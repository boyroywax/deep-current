/**
 * Shared types for the P2P web crawler
 */

export interface CrawledPage {
  url: string;
  title: string;
  content: string;
  links: string[];
  timestamp: number;
  cid?: string; // IPFS Content Identifier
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

export interface CrawlerConfig {
  maxDepth: number;
  maxPages: number;
  delayMs: number;
  allowedDomains?: string[];
}
