/**
 * Search interface component
 */

import { useState } from 'react';
import type { SearchResult } from '../types';

interface SearchPanelProps {
  onSearch: (query: string) => SearchResult[];
  indexStats: { terms: number; pages: number };
}

export function SearchPanel({ onSearch, indexStats }: SearchPanelProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchTime, setSearchTime] = useState<number>(0);

  const handleSearch = () => {
    if (!query.trim()) return;

    const start = performance.now();
    const searchResults = onSearch(query);
    const end = performance.now();

    setResults(searchResults);
    setSearchTime(end - start);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="search-panel">
      <h2>🔍 Search Index</h2>

      <div className="index-stats">
        <span className="stat-badge">📄 {indexStats.pages} pages</span>
        <span className="stat-badge">🔤 {indexStats.terms} terms</span>
      </div>

      <div className="search-box">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Search..."
          className="search-input"
          disabled={indexStats.pages === 0}
        />
        <button
          onClick={handleSearch}
          disabled={!query.trim() || indexStats.pages === 0}
          className="btn-primary"
        >
          Search
        </button>
      </div>

      {results.length > 0 && (
        <div className="search-results">
          <div className="results-header">
            <p>Found {results.length} result{results.length !== 1 ? 's' : ''} in {searchTime.toFixed(2)}ms</p>
          </div>

          {results.map((result, index) => (
            <div key={result.cid} className="result-item">
              <div className="result-number">{index + 1}</div>
              <div className="result-content">
                <h3>
                  <a href={result.url} target="_blank" rel="noopener noreferrer">
                    {result.title}
                  </a>
                </h3>
                <p className="result-url">{result.url}</p>
                <p className="result-snippet">{result.snippet}</p>
                <div className="result-meta">
                  <span className="meta-item">Relevance: {result.relevance}</span>
                  <span className="meta-item meta-cid" title={result.cid}>
                    CID: {result.cid.slice(0, 12)}...
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {results.length === 0 && query && (
        <div className="no-results">
          <p>No results found for "{query}"</p>
        </div>
      )}
    </div>
  );
}
