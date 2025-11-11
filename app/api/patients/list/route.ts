import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Patient } from '@/types';

export async function GET() {
  try {
    const dataDir = path.join(process.cwd(), 'data', 'patients');

    // Create directory if it doesn't exist
    try {
      await fs.access(dataDir);
    } catch {
      await fs.mkdir(dataDir, { recursive: true });
      return NextResponse.json({ success: true, patients: [] });
    }

    const files = await fs.readdir(dataDir);
    const patientFiles = files.filter(file => file.endsWith('.json'));

    const patients: Patient[] = [];

    for (const file of patientFiles) {
      const filePath = path.join(dataDir, file);
      const data = await fs.readFile(filePath, 'utf-8');
      const patient = JSON.parse(data);
      patients.push(patient);
    }

    return NextResponse.json({
      success: true,
      patients: patients.sort((a, b) => a.name.localeCompare(b.name))
    });
  } catch (error) {
    console.error('Error loading patients:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load patients' },
      { status: 500 }
    );
  }
}
