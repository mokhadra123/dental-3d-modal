'use client';

import { Patient } from '@/types';

interface PatientSelectorProps {
  patients: Patient[];
  selectedPatientId: string | null;
  onSelectPatient: (patientId: string) => void;
  onAddPatient: () => void;
}

export default function PatientSelector({
  patients,
  selectedPatientId,
  onSelectPatient,
  onAddPatient
}: PatientSelectorProps) {
  return (
    <div className="patient-management">
      <div className="patient-selector">
        <label htmlFor="patient-select">Current Patient:</label>
        <select
          id="patient-select"
          value={selectedPatientId || ''}
          onChange={(e) => onSelectPatient(e.target.value)}
        >
          <option value="">-- Select Patient --</option>
          {patients.map((patient) => (
            <option key={patient.patientId} value={patient.patientId}>
              {patient.name} ({patient.patientId})
            </option>
          ))}
        </select>
        <button onClick={onAddPatient} className="btn-add-patient">
          ➕ Add New Patient
        </button>
      </div>
    </div>
  );
}
