'use client';

interface ControlPanelProps {
  onResetCamera: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleHotspots: () => void;
  onEditPositions: () => void;
  hotspotsVisible: boolean;
}

export default function ControlPanel({
  onResetCamera,
  onZoomIn,
  onZoomOut,
  onToggleHotspots,
  onEditPositions,
  hotspotsVisible
}: ControlPanelProps) {
  return (
    <div className="control-panel">
      <h3>View Controls</h3>
      <div className="control-buttons">
        <button className="control-btn" onClick={onResetCamera}>
          <span>🔄</span> Reset Camera
        </button>
        <button className="control-btn" onClick={onZoomIn}>
          <span>➕</span> Zoom In
        </button>
        <button className="control-btn" onClick={onZoomOut}>
          <span>➖</span> Zoom Out
        </button>
        <button
          className={`control-btn ${!hotspotsVisible ? 'active' : ''}`}
          onClick={onToggleHotspots}
        >
          <span>👁️</span> Toggle Hotspots
        </button>
      </div>

      <h3 style={{ marginTop: '20px' }}>Template Editor</h3>
      <div className="control-buttons">
        <button className="control-btn" onClick={onEditPositions}>
          <span>📍</span> Edit Hotspot Positions
        </button>
      </div>
    </div>
  );
}
