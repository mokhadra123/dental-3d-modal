import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Patient, Annotation } from '@/types';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ patientId: string; hotspotId: string }> }
) {
  try {
    const { patientId, hotspotId } = await params;
    const { notes, anatomicalName } = await request.json();

    const filePath = path.join(process.cwd(), 'data', 'patients', `${patientId}.json`);

    try {
      const data = await fs.readFile(filePath, 'utf-8');
      const patient: Patient = JSON.parse(data);

      const annotation: Annotation = {
        notes,
        anatomicalName,
        lastUpdated: new Date().toISOString()
      };

      patient.annotations[parseInt(hotspotId)] = annotation;
      patient.lastModified = new Date().toISOString();

      await fs.writeFile(filePath, JSON.stringify(patient, null, 2));

      return NextResponse.json({ success: true, annotation });
    } catch {
      return NextResponse.json(
        { success: false, error: 'Patient not found' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Error saving annotation:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to save annotation' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ patientId: string; hotspotId: string }> }
) {
  try {
    const { patientId, hotspotId } = await params;
    const filePath = path.join(process.cwd(), 'data', 'patients', `${patientId}.json`);

    try {
      const data = await fs.readFile(filePath, 'utf-8');
      const patient: Patient = JSON.parse(data);

      delete patient.annotations[parseInt(hotspotId)];
      patient.lastModified = new Date().toISOString();

      await fs.writeFile(filePath, JSON.stringify(patient, null, 2));

      return NextResponse.json({ success: true });
    } catch {
      return NextResponse.json(
        { success: false, error: 'Patient not found' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Error deleting annotation:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete annotation' },
      { status: 500 }
    );
  }
}
