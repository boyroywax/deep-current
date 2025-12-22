/**
 * IPFS status and controls component
 */

interface IPFSPanelProps {
  isReady: boolean;
  isInitializing: boolean;
  error: string | null;
  peerId: string;
  indexCid: string | null;
  onInitialize: () => void;
  onStoreIndex: () => void;
  onLoadIndex: (cid: string) => void;
}

export function IPFSPanel({
  isReady,
  isInitializing,
  error,
  peerId,
  indexCid,
  onInitialize,
  onStoreIndex,
  onLoadIndex,
}: IPFSPanelProps) {
  return (
    <div className="ipfs-panel">
      <h2>📡 IPFS Network</h2>

      <div className="status-section">
        <div className={`status-indicator ${isReady ? 'ready' : 'offline'}`}>
          <span className="status-dot"></span>
          {isReady ? 'Connected' : 'Offline'}
        </div>

        {!isReady && !isInitializing && (
          <button onClick={onInitialize} className="btn-primary">
            Initialize IPFS Node
          </button>
        )}

        {isInitializing && (
          <div className="loading">
            <div className="spinner"></div>
            <span>Initializing IPFS node... (this may take a moment)</span>
          </div>
        )}

        {error && (
          <div className="error-message">
            <strong>Error:</strong> {error}
            {error.includes('timed out') && (
              <p className="error-hint">
                Network connectivity issue. You can still use the crawler and search locally.
                <button onClick={onInitialize} className="btn-retry">
                  Retry Connection
                </button>
              </p>
            )}
          </div>
        )}

        {isReady && peerId && (
          <div className="peer-info">
            <p className="info-label">Peer ID:</p>
            <p className="peer-id" title={peerId}>{peerId.slice(0, 20)}...</p>
          </div>
        )}
      </div>

      {isReady && (
        <div className="ipfs-actions">
          <h3>Index Storage</h3>

          <button
            onClick={onStoreIndex}
            className="btn-secondary"
          >
            📤 Store Index to IPFS
          </button>

          {indexCid && (
            <div className="cid-display">
              <p className="info-label">Current Index CID:</p>
              <div className="cid-box">
                <code>{indexCid}</code>
                <button
                  onClick={() => navigator.clipboard.writeText(indexCid)}
                  className="btn-icon"
                  title="Copy to clipboard"
                >
                  📋
                </button>
              </div>
            </div>
          )}

          <div className="load-index-section">
            <p className="info-label">Load Index from CID:</p>
            <div className="input-group">
              <input
                type="text"
                placeholder="bafybei..."
                id="load-cid-input"
                className="cid-input"
              />
              <button
                onClick={() => {
                  const input = document.getElementById('load-cid-input') as HTMLInputElement;
                  if (input.value) {
                    onLoadIndex(input.value);
                    input.value = '';
                  }
                }}
                className="btn-secondary"
              >
                📥 Load
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
