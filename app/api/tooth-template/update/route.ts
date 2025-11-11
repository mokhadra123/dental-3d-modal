import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { ToothTemplate, Hotspot } from '@/types';

export async function POST(request: Request) {
  try {
    const { hotspots } = await request.json();

    if (!hotspots || !Array.isArray(hotspots)) {
      return NextResponse.json(
        { success: false, error: 'Invalid hotspots data' },
        { status: 400 }
      );
    }

    const filePath = path.join(process.cwd(), 'data', 'tooth-template.json');

    // Read existing template
    const data = await fs.readFile(filePath, 'utf-8');
    const template: ToothTemplate = JSON.parse(data);

    // Update hotspot positions
    template.hotspots = hotspots;

    // Save updated template
    await fs.writeFile(filePath, JSON.stringify(template, null, 2));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating tooth template:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update tooth template' },
      { status: 500 }
    );
  }
}
