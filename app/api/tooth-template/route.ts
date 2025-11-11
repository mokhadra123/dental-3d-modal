import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { ToothTemplate } from '@/types';

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'tooth-template.json');

    try {
      const data = await fs.readFile(filePath, 'utf-8');
      const template: ToothTemplate = JSON.parse(data);
      return NextResponse.json({ success: true, template });
    } catch {
      return NextResponse.json(
        { success: false, error: 'Tooth template not found' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Error loading tooth template:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load tooth template' },
      { status: 500 }
    );
  }
}
