/**
 * Search index for crawled content
 */

import { CrawledPage, IndexEntry, SearchResult } from './types.js';

export class SearchIndex {
  private index: Map<string, IndexEntry> = new Map();
  private pages: Map<string, CrawledPage> = new Map();

  /**
   * Build search index from crawled pages
   */
  buildIndex(pages: CrawledPage[]): void {
    console.log(`Building search index for ${pages.length} pages...`);

    for (const page of pages) {
      if (!page.cid) continue;

      // Store page reference
      this.pages.set(page.cid, page);

      // Tokenize and index content
      const tokens = this.tokenize(page.title + ' ' + page.content);

      for (const token of tokens) {
        if (token.length < 3) continue; // Skip short tokens

        let entry = this.index.get(token);

        if (!entry) {
          entry = {
            term: token,
            pages: [],
          };
          this.index.set(token, entry);
        }

        // Check if this page is already in the entry
        const existingPage = entry.pages.find(p => p.cid === page.cid);

        if (existingPage) {
          existingPage.frequency++;
        } else {
          entry.pages.push({
            cid: page.cid,
            url: page.url,
            frequency: 1,
          });
        }
      }
    }

    console.log(`Index built with ${this.index.size} unique terms`);
  }

  /**
   * Search the index
   */
  search(query: string, limit: number = 10): SearchResult[] {
    const tokens = this.tokenize(query);
    const results = new Map<string, { page: CrawledPage; score: number }>();

    // Find pages that contain any of the query terms
    for (const token of tokens) {
      const entry = this.index.get(token);

      if (entry) {
        for (const pageRef of entry.pages) {
          const page = this.pages.get(pageRef.cid);

          if (page) {
            const existing = results.get(pageRef.cid);
            const score = pageRef.frequency;

            if (existing) {
              existing.score += score;
            } else {
              results.set(pageRef.cid, { page, score });
            }
          }
        }
      }
    }

    // Convert to SearchResult array and sort by relevance
    const searchResults: SearchResult[] = Array.from(results.values())
      .map(({ page, score }) => ({
        url: page.url,
        title: page.title,
        snippet: this.generateSnippet(page.content, tokens),
        cid: page.cid!,
        relevance: score,
      }))
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, limit);

    return searchResults;
  }

  /**
   * Tokenize text into searchable terms
   */
  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(token => token.length > 0);
  }

  /**
   * Generate a snippet from content highlighting query terms
   */
  private generateSnippet(content: string, queryTokens: string[]): string {
    const maxLength = 200;
    const lowerContent = content.toLowerCase();

    // Find the first occurrence of any query term
    let bestIndex = 0;
    for (const token of queryTokens) {
      const index = lowerContent.indexOf(token);
      if (index !== -1) {
        bestIndex = Math.max(0, index - 50);
        break;
      }
    }

    // Extract snippet
    const snippet = content.slice(bestIndex, bestIndex + maxLength);
    return (bestIndex > 0 ? '...' : '') + snippet.trim() + (bestIndex + maxLength < content.length ? '...' : '');
  }

  /**
   * Export index to JSON
   */
  export(): any {
    const indexData: any = {
      terms: {},
      pages: {},
    };

    // Export index entries
    for (const [term, entry] of this.index) {
      indexData.terms[term] = {
        term: entry.term,
        pages: entry.pages,
      };
    }

    // Export pages
    for (const [cid, page] of this.pages) {
      indexData.pages[cid] = page;
    }

    return indexData;
  }

  /**
   * Import index from JSON
   */
  import(data: any): void {
    this.index.clear();
    this.pages.clear();

    // Import terms
    for (const term in data.terms) {
      this.index.set(term, data.terms[term]);
    }

    // Import pages
    for (const cid in data.pages) {
      this.pages.set(cid, data.pages[cid]);
    }

    console.log(`Loaded index with ${this.index.size} terms and ${this.pages.size} pages`);
  }

  /**
   * Get index statistics
   */
  getStats() {
    return {
      terms: this.index.size,
      pages: this.pages.size,
      avgTermsPerPage: this.pages.size > 0 ? this.index.size / this.pages.size : 0,
    };
  }
}
