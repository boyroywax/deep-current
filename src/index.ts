/**
 * P2P Web Crawler with IPFS Search Index
 * Main entry point
 */

import { WebCrawler } from './crawler.js';
import { IPFSStore } from './ipfs-store.js';
import { SearchIndex } from './search-index.js';

async function main() {
  console.log('=== P2P Web Crawler with IPFS ===\n');

  // Initialize IPFS
  const ipfsStore = new IPFSStore();
  await ipfsStore.init();

  // Show node info
  const nodeInfo = await ipfsStore.getNodeInfo();
  console.log('\nIPFS Node Info:');
  console.log('Peer ID:', nodeInfo?.peerId);
  console.log('Connected Peers:', nodeInfo?.peers);
  console.log('Addresses:', nodeInfo?.addresses.slice(0, 3).join('\n           '));
  console.log();

  // Configure crawler
  const crawler = new WebCrawler({
    maxDepth: 2,
    maxPages: 5,
    delayMs: 1000,
  });

  // Example: Crawl a website
  const seedUrl = process.argv[2] || 'https://example.com';
  console.log(`Starting crawl from: ${seedUrl}\n`);

  const pages = await crawler.crawl(seedUrl);
  console.log(`\nCrawled ${pages.length} pages`);

  // Store pages in IPFS
  console.log('\nStoring pages in IPFS...');
  for (const page of pages) {
    const cid = await ipfsStore.storePage(page);
    page.cid = cid;
  }

  // Build search index
  const searchIndex = new SearchIndex();
  searchIndex.buildIndex(pages);

  // Show index stats
  const stats = searchIndex.getStats();
  console.log('\nIndex Statistics:');
  console.log('- Unique terms:', stats.terms);
  console.log('- Indexed pages:', stats.pages);
  console.log('- Avg terms/page:', stats.avgTermsPerPage.toFixed(2));

  // Store index in IPFS
  const indexData = searchIndex.export();
  const indexCid = await ipfsStore.storeIndex(indexData);
  console.log('\nSearch index stored in IPFS:');
  console.log('CID:', indexCid);

  // Example searches
  console.log('\n=== Example Searches ===\n');

  const queries = ['example', 'domain', 'information'];

  for (const query of queries) {
    const results = searchIndex.search(query, 3);
    console.log(`Query: "${query}"`);
    console.log(`Found ${results.length} results:\n`);

    results.forEach((result, i) => {
      console.log(`${i + 1}. ${result.title}`);
      console.log(`   URL: ${result.url}`);
      console.log(`   CID: ${result.cid}`);
      console.log(`   Relevance: ${result.relevance}`);
      console.log(`   Snippet: ${result.snippet}`);
      console.log();
    });
  }

  // Demonstrate retrieval from IPFS
  if (pages.length > 0 && pages[0].cid) {
    console.log('\n=== Demonstrating IPFS Retrieval ===\n');
    const firstPageCid = pages[0].cid;
    console.log(`Retrieving page from IPFS using CID: ${firstPageCid}`);

    const retrievedPage = await ipfsStore.getPage(firstPageCid);
    if (retrievedPage) {
      console.log('Successfully retrieved page:');
      console.log('- URL:', retrievedPage.url);
      console.log('- Title:', retrievedPage.title);
      console.log('- Content length:', retrievedPage.content.length, 'chars');
      console.log('- Links found:', retrievedPage.links.length);
    }
  }

  // Instructions for distributed usage
  console.log('\n=== Using this in a P2P Network ===\n');
  console.log('To share your index with others:');
  console.log(`1. Share your index CID: ${indexCid}`);
  console.log('2. Others can retrieve it using: ipfsStore.getIndex("${indexCid}")');
  console.log('3. Anyone with the CID can access the same search index');
  console.log('4. All crawled content is addressable via IPFS CIDs');
  console.log('\nThis creates a decentralized, P2P search index!');

  // Cleanup
  console.log('\nShutting down...');
  await ipfsStore.stop();
  console.log('Done!');
}

// Run the application
main().catch(error => {
  console.error('Error:', error);
  process.exit(1);
});
