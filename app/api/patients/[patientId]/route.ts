import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Patient } from '@/types';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ patientId: string }> }
) {
  try {
    const { patientId } = await params;
    const filePath = path.join(process.cwd(), 'data', 'patients', `${patientId}.json`);

    try {
      const data = await fs.readFile(filePath, 'utf-8');
      const patient: Patient = JSON.parse(data);
      return NextResponse.json({ success: true, patient });
    } catch {
      return NextResponse.json(
        { success: false, error: 'Patient not found' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Error loading patient:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load patient' },
      { status: 500 }
    );
  }
}
