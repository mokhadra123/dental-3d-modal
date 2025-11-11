import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Patient } from '@/types';

export async function POST(request: Request) {
  try {
    const { name, patientId } = await request.json();

    if (!name || !patientId) {
      return NextResponse.json(
        { success: false, error: 'Name and Patient ID are required' },
        { status: 400 }
      );
    }

    const dataDir = path.join(process.cwd(), 'data', 'patients');
    const filePath = path.join(dataDir, `${patientId}.json`);

    // Create directory if it doesn't exist
    try {
      await fs.access(dataDir);
    } catch {
      await fs.mkdir(dataDir, { recursive: true });
    }

    // Check if patient already exists
    try {
      await fs.access(filePath);
      return NextResponse.json(
        { success: false, error: 'Patient ID already exists' },
        { status: 409 }
      );
    } catch {
      // Patient doesn't exist, continue
    }

    const newPatient: Patient = {
      patientId,
      name,
      annotations: {},
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString()
    };

    await fs.writeFile(filePath, JSON.stringify(newPatient, null, 2));

    return NextResponse.json({ success: true, patient: newPatient });
  } catch (error) {
    console.error('Error creating patient:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create patient' },
      { status: 500 }
    );
  }
}
