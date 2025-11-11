'use client';

import { useState, useEffect } from 'react';
import { Hotspot, Annotation } from '@/types';

interface InfoPopupProps {
  isOpen: boolean;
  hotspot: Hotspot | null;
  existingNote: Annotation | null;
  patientName: string;
  onClose: () => void;
  onSave: (hotspotId: number, notes: string, anatomicalName: string) => void;
  onClear: (hotspotId: number) => void;
}

export default function InfoPopup({
  isOpen,
  hotspot,
  existingNote,
  patientName,
  onClose,
  onSave,
  onClear
}: InfoPopupProps) {
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (existingNote) {
      setNotes(existingNote.notes);
    } else {
      setNotes('');
    }
  }, [existingNote, hotspot]);

  if (!isOpen || !hotspot) return null;

  const handleSave = () => {
    if (!notes.trim()) {
      alert('Please enter some notes before saving');
      return;
    }
    onSave(hotspot.id, notes.trim(), hotspot.name);
  };

  const handleClear = () => {
    if (confirm('Are you sure you want to clear these notes?')) {
      onClear(hotspot.id);
      setNotes('');
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="info-popup visible" onClick={handleBackdropClick}>
      <div className="popup-content">
        <button className="close-btn" onClick={onClose}>
          ×
        </button>
        <h2>{hotspot.name}</h2>
        <div className="popup-body">
          <div style={{ marginBottom: '15px' }}>
            <strong>Anatomical Description:</strong>
            <br />
            <span style={{ color: '#666' }}>{hotspot.description}</span>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <strong>Clinical Significance:</strong>
            <br />
            <span style={{ color: '#666' }}>{hotspot.clinical_significance}</span>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <strong>Clinical Notes for {patientName}:</strong>
          </div>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            style={{
              width: '100%',
              minHeight: '100px',
              padding: '10px',
              border: '2px solid #e3f2fd',
              borderRadius: '8px',
              fontFamily: 'inherit',
              fontSize: '0.95rem'
            }}
            placeholder="Enter your clinical observations here..."
          />

          <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
            <button
              onClick={handleSave}
              style={{
                flex: 1,
                background: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 20px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Save Notes
            </button>
            <button
              onClick={handleClear}
              style={{
                background: 'linear-gradient(135deg, #ef5350 0%, #e53935 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 20px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Clear
            </button>
          </div>

          {existingNote && (
            <div style={{ marginTop: '10px', fontSize: '0.85rem', color: '#999' }}>
              Last updated: {new Date(existingNote.lastUpdated).toLocaleString()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
