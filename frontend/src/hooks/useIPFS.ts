/**
 * React hook for IPFS/Helia integration
 */

import { useState, useEffect, useCallback } from 'react';
import { createHelia } from 'helia';
import { unixfs } from '@helia/unixfs';
import { strings } from '@helia/strings';
import type { Helia } from 'helia';
import type { UnixFS } from '@helia/unixfs';
import type { Strings } from '@helia/strings';
import type { CrawledPage } from '../types';

export function useIPFS() {
  const [helia, setHelia] = useState<Helia | null>(null);
  const [fs, setFs] = useState<UnixFS | null>(null);
  const [stringStore, setStringStore] = useState<Strings | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [peerId, setPeerId] = useState<string>('');

  const initialize = useCallback(async () => {
    if (isInitializing || isReady) return;

    setIsInitializing(true);
    setError(null);

    try {
      console.log('Initializing Helia IPFS node...');
      const node = await createHelia();
      const fileSystem = unixfs(node);
      const str = strings(node);

      setHelia(node);
      setFs(fileSystem);
      setStringStore(str);
      setPeerId(node.libp2p.peerId.toString());
      setIsReady(true);

      console.log('IPFS node ready:', node.libp2p.peerId.toString());
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      console.error('Failed to initialize IPFS:', err);
    } finally {
      setIsInitializing(false);
    }
  }, [isInitializing, isReady]);

  const storePage = useCallback(async (page: CrawledPage): Promise<string | null> => {
    if (!fs) {
      setError('IPFS not initialized');
      return null;
    }

    try {
      const pageData = JSON.stringify(page);
      const encoder = new TextEncoder();
      const bytes = encoder.encode(pageData);

      const cid = await fs.addBytes(bytes);
      return cid.toString();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      return null;
    }
  }, [fs]);

  const getPage = useCallback(async (cidString: string): Promise<CrawledPage | null> => {
    if (!fs) {
      setError('IPFS not initialized');
      return null;
    }

    try {
      const { CID } = await import('multiformats/cid');
      const cid = CID.parse(cidString);
      const decoder = new TextDecoder();
      let data = '';

      for await (const chunk of fs.cat(cid)) {
        data += decoder.decode(chunk, { stream: true });
      }

      return JSON.parse(data) as CrawledPage;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      return null;
    }
  }, [fs]);

  const storeIndex = useCallback(async (index: any): Promise<string | null> => {
    if (!stringStore) {
      setError('IPFS not initialized');
      return null;
    }

    try {
      const indexData = JSON.stringify(index, null, 2);
      const cid = await stringStore.add(indexData);
      return cid.toString();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      return null;
    }
  }, [stringStore]);

  const getIndex = useCallback(async (cidString: string): Promise<any> => {
    if (!stringStore) {
      setError('IPFS not initialized');
      return null;
    }

    try {
      const { CID } = await import('multiformats/cid');
      const cid = CID.parse(cidString);
      const indexData = await stringStore.get(cid);
      return JSON.parse(indexData);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      return null;
    }
  }, [stringStore]);

  const stop = useCallback(async () => {
    if (helia) {
      await helia.stop();
      setHelia(null);
      setFs(null);
      setStringStore(null);
      setIsReady(false);
      setPeerId('');
    }
  }, [helia]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (helia) {
        helia.stop().catch(console.error);
      }
    };
  }, [helia]);

  return {
    isInitializing,
    isReady,
    error,
    peerId,
    initialize,
    storePage,
    getPage,
    storeIndex,
    getIndex,
    stop,
  };
}
