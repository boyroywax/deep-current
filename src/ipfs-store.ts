/**
 * IPFS storage layer for crawled content
 */

import { createHelia } from 'helia';
import { unixfs } from '@helia/unixfs';
import { strings } from '@helia/strings';
import { CID } from 'multiformats/cid';
import type { Helia } from 'helia';
import type { UnixFS } from '@helia/unixfs';
import type { Strings } from '@helia/strings';
import { CrawledPage } from './types.js';

export class IPFSStore {
  private helia: Helia | null = null;
  private fs: UnixFS | null = null;
  private stringStore: Strings | null = null;

  /**
   * Initialize the IPFS node
   */
  async init(): Promise<void> {
    console.log('Initializing Helia IPFS node...');
    this.helia = await createHelia();
    this.fs = unixfs(this.helia);
    this.stringStore = strings(this.helia);
    console.log('IPFS node initialized');
    console.log('Peer ID:', this.helia.libp2p.peerId.toString());
  }

  /**
   * Store a crawled page in IPFS
   */
  async storePage(page: CrawledPage): Promise<string> {
    if (!this.fs) {
      throw new Error('IPFS not initialized');
    }

    const pageData = JSON.stringify(page);
    const encoder = new TextEncoder();
    const bytes = encoder.encode(pageData);

    const cid = await this.fs.addBytes(bytes);
    console.log(`Stored page ${page.url} with CID: ${cid.toString()}`);

    return cid.toString();
  }

  /**
   * Retrieve a page from IPFS by CID
   */
  async getPage(cidString: string): Promise<CrawledPage | null> {
    if (!this.fs) {
      throw new Error('IPFS not initialized');
    }

    try {
      const cid = CID.parse(cidString);
      const decoder = new TextDecoder();
      let data = '';

      for await (const chunk of this.fs.cat(cid)) {
        data += decoder.decode(chunk, { stream: true });
      }

      return JSON.parse(data) as CrawledPage;
    } catch (error) {
      console.error(`Failed to retrieve CID ${cidString}:`, error);
      return null;
    }
  }

  /**
   * Store the search index in IPFS
   */
  async storeIndex(index: any): Promise<string> {
    if (!this.stringStore) {
      throw new Error('IPFS not initialized');
    }

    const indexData = JSON.stringify(index, null, 2);
    const cid = await this.stringStore.add(indexData);
    console.log(`Stored search index with CID: ${cid.toString()}`);

    return cid.toString();
  }

  /**
   * Retrieve the search index from IPFS
   */
  async getIndex(cidString: string): Promise<any> {
    if (!this.stringStore) {
      throw new Error('IPFS not initialized');
    }

    try {
      const cid = CID.parse(cidString);
      const indexData = await this.stringStore.get(cid);
      return JSON.parse(indexData);
    } catch (error) {
      console.error(`Failed to retrieve index CID ${cidString}:`, error);
      return null;
    }
  }

  /**
   * Get IPFS node info
   */
  async getNodeInfo() {
    if (!this.helia) {
      return null;
    }

    const peers = await this.helia.libp2p.peerStore.all();

    return {
      peerId: this.helia.libp2p.peerId.toString(),
      peers: peers.length,
      addresses: this.helia.libp2p.getMultiaddrs().map(addr => addr.toString()),
    };
  }

  /**
   * Stop the IPFS node
   */
  async stop(): Promise<void> {
    if (this.helia) {
      console.log('Stopping IPFS node...');
      await this.helia.stop();
      console.log('IPFS node stopped');
    }
  }
}
