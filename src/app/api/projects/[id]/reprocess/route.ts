import { NextRequest, NextResponse } from 'next/server';
import { getProjectReadmeContent } from '@/features/extraction/services/database';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Project ID is required' },
        { status: 400 }
      );
    }

    // Get the README content for this project
    const readmeContent = await getProjectReadmeContent(id);

    if (!readmeContent) {
      return NextResponse.json(
        { error: 'Project not found or no README content available' },
        { status: 404 }
      );
    }

    // Return the README content so the frontend can redirect to the main page
    // with this content to trigger reprocessing
    return NextResponse.json({
      success: true,
      readmeContent,
      projectId: id,
    });
  } catch (error) {
    console.error('Error getting README for reprocessing:', error);
    return NextResponse.json(
      { error: 'Failed to prepare project for reprocessing' },
      { status: 500 }
    );
  }
}
