import { describe, it, expect, beforeEach, jest, beforeAll } from '@jest/globals';
import type { Mock } from 'jest-mock';

// Mock node-fetch BEFORE importing the module
const mockFetch = jest.fn() as Mock<any>;

// Set up mock before any imports
jest.unstable_mockModule('node-fetch', () => ({
  default: mockFetch,
}));

// Dynamically import after mocks are set up
const { WebCrawler } = await import('../crawler.js');

describe('WebCrawler', () => {
  let crawler: typeof WebCrawler.prototype;

  beforeEach(() => {
    mockFetch.mockClear();
    crawler = new WebCrawler({
      maxDepth: 2,
      maxPages: 5,
      delayMs: 0, // No delay in tests
    });
  });

  const createMockResponse = (html: string, contentType = 'text/html') => ({
    ok: true,
    headers: {
      get: (name: string) => {
        if (name === 'content-type') return contentType;
        return null;
      },
    },
    text: async () => html,
  });

  describe('constructor', () => {
    it('should use default config values', () => {
      const defaultCrawler = new WebCrawler();
      const stats = defaultCrawler.getStats();

      expect(stats.visited).toBe(0);
      expect(stats.queued).toBe(0);
    });

    it('should accept custom config', () => {
      const customCrawler = new WebCrawler({
        maxDepth: 5,
        maxPages: 20,
        delayMs: 2000,
        allowedDomains: ['example.com'],
      });

      expect(customCrawler).toBeDefined();
    });
  });

  describe('crawl', () => {
    it('should crawl a single page', async () => {
      const html = `
        <html>
          <head><title>Test Page</title></head>
          <body>
            <h1>Hello World</h1>
            <p>This is test content.</p>
          </body>
        </html>
      `;

      mockFetch.mockResolvedValueOnce(createMockResponse(html));

      const results = await crawler.crawl('https://example.com');

      expect(results).toHaveLength(1);
      expect(results[0].url).toBe('https://example.com');
      expect(results[0].title).toBe('Test Page');
      expect(results[0].content).toContain('Hello World');
    });

    it('should extract links from pages', async () => {
      const html = `
        <html>
          <head><title>Page with Links</title></head>
          <body>
            <a href="/page1">Link 1</a>
            <a href="/page2">Link 2</a>
            <a href="https://external.com">External</a>
          </body>
        </html>
      `;

      mockFetch.mockResolvedValueOnce(createMockResponse(html));

      const results = await crawler.crawl('https://example.com');

      expect(results[0].links.length).toBeGreaterThan(0);
      expect(results[0].links).toContain('https://example.com/page1');
      expect(results[0].links).toContain('https://example.com/page2');
    });

    it('should respect maxPages limit', async () => {
      const html = `
        <html>
          <head><title>Test</title></head>
          <body>Content</body>
        </html>
      `;

      mockFetch.mockResolvedValue(createMockResponse(html));

      const limitedCrawler = new WebCrawler({
        maxDepth: 0,
        maxPages: 1,
        delayMs: 0,
      });

      const results = await limitedCrawler.crawl('https://example.com');

      expect(results.length).toBeLessThanOrEqual(1);
    });

    it('should handle fetch errors gracefully', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const results = await crawler.crawl('https://example.com');

      expect(results).toHaveLength(0);
    });

    it('should skip non-HTML content', async () => {
      const mockResponse = {
        ok: true,
        headers: {
          get: (name: string) => {
            if (name === 'content-type') return 'application/json';
            return null;
          },
        },
        text: async () => '{"data": "json"}',
      };

      mockFetch.mockResolvedValueOnce(mockResponse);

      const results = await crawler.crawl('https://example.com/api.json');

      expect(results).toHaveLength(0);
    });

    it('should skip failed HTTP responses', async () => {
      const mockResponse = {
        ok: false,
        status: 404,
        headers: {
          get: () => 'text/html',
        },
      };

      mockFetch.mockResolvedValueOnce(mockResponse);

      const results = await crawler.crawl('https://example.com/notfound');

      expect(results).toHaveLength(0);
    });

    it('should include timestamp in crawled pages', async () => {
      const html = '<html><body>Test</body></html>';
      mockFetch.mockResolvedValueOnce(createMockResponse(html));

      const beforeCrawl = Date.now();
      const results = await crawler.crawl('https://example.com');
      const afterCrawl = Date.now();

      expect(results[0].timestamp).toBeGreaterThanOrEqual(beforeCrawl);
      expect(results[0].timestamp).toBeLessThanOrEqual(afterCrawl);
    });
  });

  describe('getStats', () => {
    it('should return stats before crawling', () => {
      const stats = crawler.getStats();

      expect(stats.visited).toBe(0);
      expect(stats.queued).toBe(0);
    });

    it('should update stats after crawling', async () => {
      const html = '<html><body>Test</body></html>';
      mockFetch.mockResolvedValueOnce(createMockResponse(html));

      await crawler.crawl('https://example.com');
      const stats = crawler.getStats();

      expect(stats.visited).toBe(1);
    });
  });
});
