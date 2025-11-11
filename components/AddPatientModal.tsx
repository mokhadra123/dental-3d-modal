'use client';

import { useState, FormEvent } from 'react';

interface AddPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, patientId: string) => void;
}

export default function AddPatientModal({
  isOpen,
  onClose,
  onSubmit
}: AddPatientModalProps) {
  const [name, setName] = useState('');
  const [patientId, setPatientId] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim() && patientId.trim()) {
      onSubmit(name.trim(), patientId.trim());
      setName('');
      setPatientId('');
    }
  };

  const handleClose = () => {
    setName('');
    setPatientId('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal">
      <div className="modal-content">
        <h2>Add New Patient</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="new-patient-name">Patient Name:</label>
            <input
              type="text"
              id="new-patient-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g., John Doe"
              autoFocus
            />
          </div>
          <div className="form-group">
            <label htmlFor="new-patient-id">Patient ID:</label>
            <input
              type="text"
              id="new-patient-id"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              required
              placeholder="e.g., P001"
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-save">
              Create Patient
            </button>
            <button type="button" onClick={handleClose} className="btn-cancel">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
