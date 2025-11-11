'use client';

import { Patient, Hotspot } from '@/types';

interface NotesPanelProps {
  patient: Patient | null;
  hotspots: Hotspot[];
  onEditNote: (hotspotId: number) => void;
  onDeleteNote: (hotspotId: number) => void;
}

export default function NotesPanel({
  patient,
  hotspots,
  onEditNote,
  onDeleteNote
}: NotesPanelProps) {
  if (!patient) return null;

  const annotations = patient.annotations || {};
  const noteCount = Object.keys(annotations).length;

  const sortedNotes = Object.entries(annotations).sort(
    (a, b) => parseInt(a[0]) - parseInt(b[0])
  );

  return (
    <div className="patient-notes-panel">
      <h3>Clinical Notes</h3>
      {noteCount === 0 ? (
        <div className="notes-empty-state">
          <p>No clinical notes recorded yet.</p>
          <p className="notes-hint">Click hotspots on the model to add notes.</p>
        </div>
      ) : (
        <div className="patient-notes-list">
          {sortedNotes.map(([hotspotIdStr, note]) => {
            const hotspotId = parseInt(hotspotIdStr);
            const hotspot = hotspots.find((h) => h.id === hotspotId);
            const anatomicalName = hotspot ? hotspot.name : note.anatomicalName || 'Unknown';
            const date = new Date(note.lastUpdated).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div key={hotspotId} className="note-item">
                <div className="note-item-header">
                  <div className="note-item-title">
                    <span className="note-item-number">{hotspotId}</span>
                    {anatomicalName}
                  </div>
                  <div className="note-item-date">{date}</div>
                </div>
                <div className="note-item-content">{note.notes}</div>
                <div className="note-item-actions">
                  <button
                    className="btn-note-edit"
                    onClick={() => onEditNote(hotspotId)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn-note-delete"
                    onClick={() => onDeleteNote(hotspotId)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
