import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import type { Mock } from 'jest-mock';
import type { CrawledPage } from '../types.js';

// Mock CID
const mockCID = {
  toString: () => 'bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi',
  parse: (str: string) => ({
    toString: () => str,
  }),
};

// Mock Helia modules
const mockFs = {
  addBytes: jest.fn() as Mock<any>,
  cat: jest.fn() as Mock<any>,
};

const mockStringStore = {
  add: jest.fn() as Mock<any>,
  get: jest.fn() as Mock<any>,
};

const mockLibp2p = {
  peerId: {
    toString: () => '12D3KooWTest123',
  },
  peerStore: {
    all: jest.fn() as Mock<any>,
  },
  getMultiaddrs: jest.fn() as Mock<any>,
};

const mockHelia = {
  libp2p: mockLibp2p,
  stop: jest.fn() as Mock<any>,
};

jest.unstable_mockModule('helia', () => ({
  createHelia: jest.fn(() => Promise.resolve(mockHelia)) as Mock<any>,
}));

jest.unstable_mockModule('@helia/unixfs', () => ({
  unixfs: jest.fn(() => mockFs) as Mock<any>,
}));

jest.unstable_mockModule('@helia/strings', () => ({
  strings: jest.fn(() => mockStringStore) as Mock<any>,
}));

jest.unstable_mockModule('multiformats/cid', () => ({
  CID: mockCID,
}));

// Dynamically import after mocks are set up
const { IPFSStore } = await import('../ipfs-store.js');

describe('IPFSStore', () => {
  let ipfsStore: typeof IPFSStore.prototype;

  beforeEach(() => {
    jest.clearAllMocks();
    ipfsStore = new IPFSStore();

    mockFs.addBytes.mockResolvedValue(mockCID);
    mockFs.cat.mockReturnValue([]);
    mockStringStore.add.mockResolvedValue(mockCID);
    mockStringStore.get.mockResolvedValue('{}');
    mockLibp2p.peerStore.all.mockResolvedValue([]);
    mockLibp2p.getMultiaddrs.mockReturnValue([
      { toString: () => '/ip4/127.0.0.1/tcp/4001' },
    ]);
  });

  describe('init', () => {
    it('should initialize IPFS node', async () => {
      await ipfsStore.init();

      const nodeInfo = await ipfsStore.getNodeInfo();
      expect(nodeInfo).toBeDefined();
      expect(nodeInfo?.peerId).toBe('12D3KooWTest123');
    });
  });

  describe('storePage', () => {
    beforeEach(async () => {
      await ipfsStore.init();
    });

    it('should store a page and return CID', async () => {
      const page: CrawledPage = {
        url: 'https://example.com',
        title: 'Test Page',
        content: 'Test content',
        links: [],
        timestamp: Date.now(),
      };

      const cid = await ipfsStore.storePage(page);

      expect(cid).toBe('bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi');
      expect(mockFs.addBytes).toHaveBeenCalledTimes(1);
    });

    it('should throw error if not initialized', async () => {
      const uninitializedStore = new IPFSStore();
      const page: CrawledPage = {
        url: 'https://example.com',
        title: 'Test',
        content: 'Content',
        links: [],
        timestamp: Date.now(),
      };

      await expect(uninitializedStore.storePage(page)).rejects.toThrow('IPFS not initialized');
    });
  });

  describe('getPage', () => {
    beforeEach(async () => {
      await ipfsStore.init();
    });

    it('should retrieve a page by CID', async () => {
      const expectedPage: CrawledPage = {
        url: 'https://example.com',
        title: 'Retrieved Page',
        content: 'Retrieved content',
        links: [],
        timestamp: Date.now(),
      };

      const pageJson = JSON.stringify(expectedPage);
      const encoder = new TextEncoder();
      const chunks = [encoder.encode(pageJson)];

      mockFs.cat.mockReturnValue((async function* () {
        for (const chunk of chunks) {
          yield chunk;
        }
      })());

      const page = await ipfsStore.getPage('bafybeig123');

      expect(page).toBeDefined();
      expect(page?.url).toBe(expectedPage.url);
      expect(page?.title).toBe(expectedPage.title);
    });

    it('should handle retrieval errors gracefully', async () => {
      mockFs.cat.mockImplementation(() => {
        throw new Error('IPFS retrieval failed');
      });

      const page = await ipfsStore.getPage('invalid-cid');

      expect(page).toBeNull();
    });
  });

  describe('storeIndex', () => {
    beforeEach(async () => {
      await ipfsStore.init();
    });

    it('should store search index and return CID', async () => {
      const index = {
        terms: { test: { pages: [] } },
        pages: {},
      };

      const cid = await ipfsStore.storeIndex(index);

      expect(cid).toBe('bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi');
      expect(mockStringStore.add).toHaveBeenCalledTimes(1);
    });
  });

  describe('getIndex', () => {
    beforeEach(async () => {
      await ipfsStore.init();
    });

    it('should retrieve index by CID', async () => {
      const expectedIndex = {
        terms: { test: { pages: [] } },
        pages: {},
      };

      mockStringStore.get.mockResolvedValue(JSON.stringify(expectedIndex));

      const index = await ipfsStore.getIndex('bafybeig123');

      expect(index).toEqual(expectedIndex);
    });

    it('should handle retrieval errors gracefully', async () => {
      mockStringStore.get.mockRejectedValue(new Error('IPFS retrieval failed'));

      const index = await ipfsStore.getIndex('invalid-cid');

      expect(index).toBeNull();
    });
  });

  describe('getNodeInfo', () => {
    it('should return null if not initialized', async () => {
      const nodeInfo = await ipfsStore.getNodeInfo();

      expect(nodeInfo).toBeNull();
    });

    it('should return node information after initialization', async () => {
      await ipfsStore.init();

      const nodeInfo = await ipfsStore.getNodeInfo();

      expect(nodeInfo).toBeDefined();
      expect(nodeInfo?.peerId).toBe('12D3KooWTest123');
      expect(nodeInfo?.peers).toBe(0);
      expect(Array.isArray(nodeInfo?.addresses)).toBe(true);
    });
  });

  describe('stop', () => {
    it('should stop the IPFS node', async () => {
      await ipfsStore.init();
      await ipfsStore.stop();

      expect(mockHelia.stop).toHaveBeenCalledTimes(1);
    });

    it('should not throw if called before initialization', async () => {
      await expect(ipfsStore.stop()).resolves.not.toThrow();
    });
  });
});
