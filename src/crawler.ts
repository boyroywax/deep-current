/**
 * Web crawler module for fetching and parsing web pages
 */

import fetch from 'node-fetch';
import * as cheerio from 'cheerio';
import { CrawledPage, CrawlerConfig } from './types.js';

export class WebCrawler {
  private visited = new Set<string>();
  private queue: { url: string; depth: number }[] = [];
  private config: CrawlerConfig;

  constructor(config: Partial<CrawlerConfig> = {}) {
    this.config = {
      maxDepth: config.maxDepth ?? 2,
      maxPages: config.maxPages ?? 10,
      delayMs: config.delayMs ?? 1000,
      allowedDomains: config.allowedDomains,
    };
  }

  /**
   * Crawl starting from a seed URL
   */
  async crawl(seedUrl: string): Promise<CrawledPage[]> {
    this.queue.push({ url: seedUrl, depth: 0 });
    const results: CrawledPage[] = [];

    while (this.queue.length > 0 && results.length < this.config.maxPages) {
      const { url, depth } = this.queue.shift()!;

      if (this.visited.has(url) || depth > this.config.maxDepth) {
        continue;
      }

      try {
        console.log(`Crawling: ${url} (depth: ${depth})`);
        const page = await this.fetchPage(url);

        if (page) {
          this.visited.add(url);
          results.push(page);

          // Add links to queue if we haven't reached max depth
          if (depth < this.config.maxDepth) {
            const validLinks = this.filterLinks(page.links, url);
            validLinks.forEach(link => {
              if (!this.visited.has(link)) {
                this.queue.push({ url: link, depth: depth + 1 });
              }
            });
          }

          // Delay between requests to be polite
          await this.delay(this.config.delayMs);
        }
      } catch (error) {
        console.error(`Error crawling ${url}:`, error);
      }
    }

    return results;
  }

  /**
   * Fetch and parse a single page
   */
  private async fetchPage(url: string): Promise<CrawledPage | null> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'P2P-Web-Crawler/1.0',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) {
        return null;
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
        .slice(0, 10000); // Limit content length

      // Extract links
      const links: string[] = [];
      $('a[href]').each((_, elem) => {
        const href = $(elem).attr('href');
        if (href) {
          try {
            const absoluteUrl = new URL(href, url).href;
            links.push(absoluteUrl);
          } catch {
            // Invalid URL, skip
          }
        }
      });

      return {
        url,
        title,
        content,
        links,
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error(`Failed to fetch ${url}:`, error);
      return null;
    }
  }

  /**
   * Filter links based on allowed domains
   */
  private filterLinks(links: string[], baseUrl: string): string[] {
    const baseDomain = new URL(baseUrl).hostname;

    return links.filter(link => {
      try {
        const url = new URL(link);

        // Skip non-http(s) protocols
        if (!url.protocol.startsWith('http')) {
          return false;
        }

        // If allowed domains specified, check against them
        if (this.config.allowedDomains) {
          return this.config.allowedDomains.some(domain =>
            url.hostname === domain || url.hostname.endsWith('.' + domain)
          );
        }

        // Otherwise, stay on the same domain
        return url.hostname === baseDomain;
      } catch {
        return false;
      }
    });
  }

  /**
   * Delay helper
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get crawl statistics
   */
  getStats() {
    return {
      visited: this.visited.size,
      queued: this.queue.length,
    };
  }
}
