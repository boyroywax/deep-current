/**
 * Browser-based web crawler utility
 * Note: Due to CORS restrictions, this will only work with CORS-enabled sites
 * or when used with a proxy
 */

import * as cheerio from 'cheerio';
import type { CrawledPage } from '../types';

export interface CrawlerConfig {
  maxPages: number;
  delayMs: number;
  onProgress?: (current: number, total: number, url: string) => void;
}

export class BrowserCrawler {
  private visited = new Set<string>();
  private config: CrawlerConfig;

  constructor(config: Partial<CrawlerConfig> = {}) {
    this.config = {
      maxPages: config.maxPages ?? 5,
      delayMs: config.delayMs ?? 1000,
      onProgress: config.onProgress,
    };
  }

  async crawlSingle(url: string): Promise<CrawledPage | null> {
    try {
      // Due to CORS, we'll use a CORS proxy for demo purposes
      // In production, you'd want your own proxy server
      const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;

      const response = await fetch(proxyUrl);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const html = await response.text();
      const $ = cheerio.load(html);

      // Remove script and style elements
      $('script, style, nav, footer, header').remove();

      // Extract title
      const title = $('title').text().trim() || url;

      // Extract text content
      const content = $('body').text()
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 10000);

      // Extract links
      const links: string[] = [];
      $('a[href]').each((_, elem) => {
        const href = $(elem).attr('href');
        if (href) {
          try {
            const absoluteUrl = new URL(href, url).href;
            if (absoluteUrl.startsWith('http')) {
              links.push(absoluteUrl);
            }
          } catch {
            // Invalid URL, skip
          }
        }
      });

      return {
        url,
        title,
        content,
        links: [...new Set(links)].slice(0, 50), // Limit and dedupe links
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error(`Failed to crawl ${url}:`, error);
      return null;
    }
  }

  async crawl(seedUrl: string): Promise<CrawledPage[]> {
    const results: CrawledPage[] = [];
    const queue = [seedUrl];

    while (queue.length > 0 && results.length < this.config.maxPages) {
      const url = queue.shift()!;

      if (this.visited.has(url)) {
        continue;
      }

      this.config.onProgress?.(results.length + 1, this.config.maxPages, url);

      const page = await this.crawlSingle(url);

      if (page) {
        this.visited.add(url);
        results.push(page);

        // Delay between requests
        if (this.config.delayMs > 0) {
          await new Promise(resolve => setTimeout(resolve, this.config.delayMs));
        }
      }
    }

    return results;
  }
}
