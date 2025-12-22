/**
 * Browser-based search index
 */

import type { CrawledPage, SearchResult, IndexEntry, SearchIndex as SearchIndexType } from '../types';

export class SearchIndex {
  private index: Map<string, IndexEntry> = new Map();
  private pages: Map<string, CrawledPage> = new Map();

  buildIndex(pages: CrawledPage[]): void {
    this.index.clear();
    this.pages.clear();

    for (const page of pages) {
      if (!page.cid) continue;

      this.pages.set(page.cid, page);

      const tokens = this.tokenize(page.title + ' ' + page.content);

      for (const token of tokens) {
        if (token.length < 3) continue;

        let entry = this.index.get(token);

        if (!entry) {
          entry = {
            term: token,
            pages: [],
          };
          this.index.set(token, entry);
        }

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
  }

  search(query: string, limit: number = 10): SearchResult[] {
    const tokens = this.tokenize(query);
    const results = new Map<string, { page: CrawledPage; score: number }>();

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

    return Array.from(results.values())
      .map(({ page, score }) => ({
        url: page.url,
        title: page.title,
        snippet: this.generateSnippet(page.content, tokens),
        cid: page.cid!,
        relevance: score,
      }))
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, limit);
  }

  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(token => token.length > 0);
  }

  private generateSnippet(content: string, queryTokens: string[]): string {
    const maxLength = 200;
    const lowerContent = content.toLowerCase();

    let bestIndex = 0;
    for (const token of queryTokens) {
      const index = lowerContent.indexOf(token);
      if (index !== -1) {
        bestIndex = Math.max(0, index - 50);
        break;
      }
    }

    const snippet = content.slice(bestIndex, bestIndex + maxLength);
    return (bestIndex > 0 ? '...' : '') + snippet.trim() + (bestIndex + maxLength < content.length ? '...' : '');
  }

  export(): SearchIndexType {
    const indexData: SearchIndexType = {
      terms: {},
      pages: {},
    };

    for (const [term, entry] of this.index) {
      indexData.terms[term] = {
        term: entry.term,
        pages: entry.pages,
      };
    }

    for (const [cid, page] of this.pages) {
      indexData.pages[cid] = page;
    }

    return indexData;
  }

  import(data: SearchIndexType): void {
    this.index.clear();
    this.pages.clear();

    for (const term in data.terms) {
      this.index.set(term, data.terms[term]);
    }

    for (const cid in data.pages) {
      this.pages.set(cid, data.pages[cid]);
    }
  }

  getStats() {
    return {
      terms: this.index.size,
      pages: this.pages.size,
    };
  }
}
