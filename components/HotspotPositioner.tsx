'use client';

import { useState, useEffect } from 'react';
import { Hotspot } from '@/types';

interface HotspotPositionerProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (hotspots: Hotspot[]) => void;
  initialHotspots: Hotspot[];
  modelViewerRef: React.RefObject<any>;
}

export default function HotspotPositioner({
  isOpen,
  onClose,
  onSave,
  initialHotspots,
  modelViewerRef
}: HotspotPositionerProps) {
  const [hotspots, setHotspots] = useState<Hotspot[]>(initialHotspots);
  const [selectedHotspotId, setSelectedHotspotId] = useState<number | null>(null);
  const [cameraPosition, setCameraPosition] = useState({ x: 0, y: 0, z: 0 });

  useEffect(() => {
    setHotspots(initialHotspots);
  }, [initialHotspots]);

  const handleGetCameraTarget = () => {
    if (!modelViewerRef.current) return;

    const modelViewer = modelViewerRef.current;
    const target = modelViewer.getCameraTarget();

    setCameraPosition({
      x: parseFloat(target.x.toFixed(4)),
      y: parseFloat(target.y.toFixed(4)),
      z: parseFloat(target.z.toFixed(4))
    });
  };

  const handleSetPosition = () => {
    if (selectedHotspotId === null) {
      alert('Please select a hotspot first');
      return;
    }

    const updatedHotspots = hotspots.map(h => {
      if (h.id === selectedHotspotId) {
        return {
          ...h,
          position: cameraPosition
        };
      }
      return h;
    });

    setHotspots(updatedHotspots);
  };

  const handleSave = async () => {
    try {
      const response = await fetch('/api/tooth-template/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ hotspots })
      });

      if (response.ok) {
        alert('Hotspot positions saved! Refresh the page to see changes.');
        onSave(hotspots);
        onClose();
      } else {
        alert('Failed to save positions');
      }
    } catch (error) {
      console.error('Error saving positions:', error);
      alert('Error saving positions');
    }
  };

  if (!isOpen) return null;

  const selectedHotspot = hotspots.find(h => h.id === selectedHotspotId);

  return (
    <div className="modal">
      <div className="modal-content" style={{ maxWidth: '800px' }}>
        <h2>Position Hotspots</h2>

        <div style={{ marginBottom: '20px', padding: '15px', background: '#e3f2fd', borderRadius: '8px' }}>
          <h3>Instructions:</h3>
          <ol style={{ marginLeft: '20px', lineHeight: '1.8' }}>
            <li>Select a hotspot from the list below</li>
            <li>Rotate and zoom the 3D model to focus on where the hotspot should be</li>
            <li>Click "Get Camera Target" to capture the position</li>
            <li>Click "Set Position" to apply it to the selected hotspot</li>
            <li>Repeat for all hotspots, then click "Save All Positions"</li>
          </ol>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
          <div>
            <h3>Hotspots</h3>
            <div style={{ maxHeight: '400px', overflowY: 'auto', border: '2px solid #e3f2fd', borderRadius: '8px', padding: '10px' }}>
              {hotspots.map(hotspot => (
                <div
                  key={hotspot.id}
                  onClick={() => setSelectedHotspotId(hotspot.id)}
                  style={{
                    padding: '10px',
                    marginBottom: '5px',
                    background: selectedHotspotId === hotspot.id ? '#2196f3' : '#f5f5f5',
                    color: selectedHotspotId === hotspot.id ? 'white' : 'black',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <strong>#{hotspot.id}</strong> - {hotspot.name}
                  <div style={{ fontSize: '0.85rem', marginTop: '5px', opacity: 0.8 }}>
                    x: {hotspot.position.x}, y: {hotspot.position.y}, z: {hotspot.position.z}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3>Position Controls</h3>
            <div style={{ padding: '15px', border: '2px solid #e3f2fd', borderRadius: '8px' }}>
              {selectedHotspot && (
                <div style={{ marginBottom: '20px', padding: '10px', background: '#e8f5e9', borderRadius: '6px' }}>
                  <strong>Selected:</strong> {selectedHotspot.name}
                </div>
              )}

              <button
                onClick={handleGetCameraTarget}
                style={{
                  width: '100%',
                  padding: '12px',
                  marginBottom: '15px',
                  background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                📍 Get Camera Target
              </button>

              <div style={{ marginBottom: '15px', padding: '15px', background: '#f5f5f5', borderRadius: '8px' }}>
                <div><strong>Camera Position:</strong></div>
                <div>X: {cameraPosition.x}</div>
                <div>Y: {cameraPosition.y}</div>
                <div>Z: {cameraPosition.z}</div>
              </div>

              <button
                onClick={handleSetPosition}
                disabled={selectedHotspotId === null}
                style={{
                  width: '100%',
                  padding: '12px',
                  marginBottom: '10px',
                  background: selectedHotspotId ? 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)' : '#ccc',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: selectedHotspotId ? 'pointer' : 'not-allowed'
                }}
              >
                ✓ Set Position for Selected Hotspot
              </button>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button onClick={handleSave} className="btn-save">
            💾 Save All Positions
          </button>
          <button onClick={onClose} className="btn-cancel">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
