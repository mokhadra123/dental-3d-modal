export interface Position {
  x: number;
  y: number;
  z: number;
}

export interface Normal {
  x: number;
  y: number;
  z: number;
}

export interface Hotspot {
  id: number;
  name: string;
  description: string;
  clinical_significance: string;
  position: Position;
  normal: Normal;
}

export interface ToothTemplate {
  tooth_type: string;
  tooth_number: string;
  hotspots: Hotspot[];
}

export interface Annotation {
  notes: string;
  anatomicalName: string;
  lastUpdated: string;
}

export interface Patient {
  patientId: string;
  name: string;
  annotations: Record<number, Annotation>;
  createdAt: string;
  lastModified: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
