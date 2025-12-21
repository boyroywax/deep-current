import { describe, it, expect, beforeEach } from '@jest/globals';
import { SearchIndex } from '../search-index.js';
import { CrawledPage } from '../types.js';

describe('SearchIndex', () => {
  let searchIndex: SearchIndex;
  let samplePages: CrawledPage[];

  beforeEach(() => {
    searchIndex = new SearchIndex();
    samplePages = [
      {
        url: 'https://example.com/page1',
        title: 'Introduction to TypeScript',
        content: 'TypeScript is a typed superset of JavaScript that compiles to plain JavaScript. TypeScript adds optional types to JavaScript.',
        links: ['https://example.com/page2'],
        timestamp: Date.now(),
        cid: 'bafybeigdyrzt1',
      },
      {
        url: 'https://example.com/page2',
        title: 'JavaScript Basics',
        content: 'JavaScript is a programming language that conforms to the ECMAScript specification. JavaScript is high-level and dynamic.',
        links: ['https://example.com/page1'],
        timestamp: Date.now(),
        cid: 'bafybeigdyrzt2',
      },
      {
        url: 'https://example.com/page3',
        title: 'Web Development Guide',
        content: 'Web development involves creating websites and applications for the internet. Modern web development uses tools like TypeScript.',
        links: [],
        timestamp: Date.now(),
        cid: 'bafybeigdyrzt3',
      },
    ];
  });

  describe('buildIndex', () => {
    it('should build an index from crawled pages', () => {
      searchIndex.buildIndex(samplePages);
      const stats = searchIndex.getStats();

      expect(stats.pages).toBe(3);
      expect(stats.terms).toBeGreaterThan(0);
    });

    it('should skip pages without CIDs', () => {
      const pagesWithoutCid = [
        {
          url: 'https://example.com/no-cid',
          title: 'No CID Page',
          content: 'This page has no CID',
          links: [],
          timestamp: Date.now(),
        },
      ];

      searchIndex.buildIndex(pagesWithoutCid);
      const stats = searchIndex.getStats();

      expect(stats.pages).toBe(0);
      expect(stats.terms).toBe(0);
    });

    it('should handle empty pages array', () => {
      searchIndex.buildIndex([]);
      const stats = searchIndex.getStats();

      expect(stats.pages).toBe(0);
      expect(stats.terms).toBe(0);
    });

    it('should count term frequency correctly', () => {
      const pageWithRepeatedTerms: CrawledPage = {
        url: 'https://example.com/repeated',
        title: 'test test test',
        content: 'test test test test test',
        links: [],
        timestamp: Date.now(),
        cid: 'bafybeigdyrzt4',
      };

      searchIndex.buildIndex([pageWithRepeatedTerms]);
      const results = searchIndex.search('test');

      expect(results).toHaveLength(1);
      expect(results[0].relevance).toBeGreaterThan(5);
    });
  });

  describe('search', () => {
    beforeEach(() => {
      searchIndex.buildIndex(samplePages);
    });

    it('should find pages containing search terms', () => {
      const results = searchIndex.search('TypeScript');

      expect(results.length).toBeGreaterThan(0);
      expect(results[0].title).toContain('TypeScript');
    });

    it('should be case-insensitive', () => {
      const lowerResults = searchIndex.search('typescript');
      const upperResults = searchIndex.search('TYPESCRIPT');
      const mixedResults = searchIndex.search('TypeScript');

      expect(lowerResults.length).toBe(upperResults.length);
      expect(lowerResults.length).toBe(mixedResults.length);
    });

    it('should return results sorted by relevance', () => {
      const results = searchIndex.search('JavaScript');

      for (let i = 0; i < results.length - 1; i++) {
        expect(results[i].relevance).toBeGreaterThanOrEqual(results[i + 1].relevance);
      }
    });

    it('should respect the limit parameter', () => {
      const results = searchIndex.search('JavaScript', 1);

      expect(results).toHaveLength(1);
    });

    it('should return empty array for non-existent terms', () => {
      const results = searchIndex.search('nonexistentterm12345');

      expect(results).toEqual([]);
    });

    it('should handle multi-word queries', () => {
      const results = searchIndex.search('TypeScript JavaScript');

      expect(results.length).toBeGreaterThan(0);
    });

    it('should include all required fields in results', () => {
      const results = searchIndex.search('TypeScript');

      expect(results[0]).toHaveProperty('url');
      expect(results[0]).toHaveProperty('title');
      expect(results[0]).toHaveProperty('snippet');
      expect(results[0]).toHaveProperty('cid');
      expect(results[0]).toHaveProperty('relevance');
    });

    it('should generate meaningful snippets', () => {
      const results = searchIndex.search('TypeScript');

      expect(results[0].snippet).toBeTruthy();
      expect(results[0].snippet.length).toBeGreaterThan(0);
      expect(results[0].snippet.length).toBeLessThanOrEqual(203); // 200 + "..."
    });

    it('should handle special characters in queries', () => {
      const results = searchIndex.search('type-script! @#$%');

      // Should not throw and should handle gracefully
      expect(Array.isArray(results)).toBe(true);
    });
  });

  describe('export and import', () => {
    beforeEach(() => {
      searchIndex.buildIndex(samplePages);
    });

    it('should export index to JSON', () => {
      const exported = searchIndex.export();

      expect(exported).toHaveProperty('terms');
      expect(exported).toHaveProperty('pages');
      expect(typeof exported.terms).toBe('object');
      expect(typeof exported.pages).toBe('object');
    });

    it('should import and restore index functionality', () => {
      const exported = searchIndex.export();
      const newIndex = new SearchIndex();

      newIndex.import(exported);

      const originalResults = searchIndex.search('TypeScript');
      const importedResults = newIndex.search('TypeScript');

      expect(importedResults).toEqual(originalResults);
    });

    it('should preserve all data through export/import cycle', () => {
      const exported = searchIndex.export();
      const newIndex = new SearchIndex();

      newIndex.import(exported);

      const originalStats = searchIndex.getStats();
      const importedStats = newIndex.getStats();

      expect(importedStats.terms).toBe(originalStats.terms);
      expect(importedStats.pages).toBe(originalStats.pages);
    });

    it('should handle importing into non-empty index', () => {
      const exported = searchIndex.export();
      const newIndex = new SearchIndex();

      // Build an index first
      newIndex.buildIndex([samplePages[0]]);

      // Import should clear and replace
      newIndex.import(exported);

      const stats = newIndex.getStats();
      expect(stats.pages).toBe(3); // Should have all pages from exported data
    });
  });

  describe('getStats', () => {
    it('should return correct stats for empty index', () => {
      const stats = searchIndex.getStats();

      expect(stats.terms).toBe(0);
      expect(stats.pages).toBe(0);
      expect(stats.avgTermsPerPage).toBe(0);
    });

    it('should return correct stats after building index', () => {
      searchIndex.buildIndex(samplePages);
      const stats = searchIndex.getStats();

      expect(stats.terms).toBeGreaterThan(0);
      expect(stats.pages).toBe(3);
      expect(stats.avgTermsPerPage).toBeGreaterThan(0);
    });

    it('should calculate average terms per page correctly', () => {
      searchIndex.buildIndex(samplePages);
      const stats = searchIndex.getStats();

      const expectedAvg = stats.terms / stats.pages;
      expect(stats.avgTermsPerPage).toBeCloseTo(expectedAvg, 2);
    });
  });

  describe('edge cases', () => {
    it('should handle pages with empty content', () => {
      const emptyPage: CrawledPage = {
        url: 'https://example.com/empty',
        title: '',
        content: '',
        links: [],
        timestamp: Date.now(),
        cid: 'bafybeigdyrzt5',
      };

      searchIndex.buildIndex([emptyPage]);
      const stats = searchIndex.getStats();

      expect(stats.pages).toBe(1);
    });

    it('should handle pages with very long content', () => {
      const longContent = 'test '.repeat(10000);
      const longPage: CrawledPage = {
        url: 'https://example.com/long',
        title: 'Long Page',
        content: longContent,
        links: [],
        timestamp: Date.now(),
        cid: 'bafybeigdyrzt6',
      };

      searchIndex.buildIndex([longPage]);
      const results = searchIndex.search('test');

      expect(results).toHaveLength(1);
      expect(results[0].relevance).toBeGreaterThan(0);
    });

    it('should handle Unicode characters', () => {
      const unicodePage: CrawledPage = {
        url: 'https://example.com/unicode',
        title: 'Unicode Test 你好世界',
        content: 'Testing Unicode: 日本語 Español Français 你好',
        links: [],
        timestamp: Date.now(),
        cid: 'bafybeigdyrzt7',
      };

      searchIndex.buildIndex([unicodePage]);
      const results = searchIndex.search('unicode');

      expect(results).toHaveLength(1);
    });

    it('should filter out very short tokens', () => {
      const shortTokenPage: CrawledPage = {
        url: 'https://example.com/short',
        title: 'a b c d e f',
        content: 'i am at on by',
        links: [],
        timestamp: Date.now(),
        cid: 'bafybeigdyrzt8',
      };

      searchIndex.buildIndex([shortTokenPage]);
      const stats = searchIndex.getStats();

      // Should have filtered out 1-2 character tokens
      expect(stats.terms).toBeLessThan(11); // Less than total words
    });
  });
});
