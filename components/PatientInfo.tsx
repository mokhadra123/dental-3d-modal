'use client';

import { Patient } from '@/types';

interface PatientInfoProps {
  patient: Patient | null;
}

export default function PatientInfo({ patient }: PatientInfoProps) {
  if (!patient) return null;

  const noteCount = Object.keys(patient.annotations || {}).length;

  return (
    <div className="patient-info">
      <span id="patient-display">
        Patient: {patient.name} ({patient.patientId})
      </span>
      <span id="patient-notes-count">{noteCount} notes recorded</span>
    </div>
  );
}
