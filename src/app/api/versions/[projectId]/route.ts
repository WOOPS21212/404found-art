import { NextRequest, NextResponse } from 'next/server';
import { getProjectVersions, getVersionData } from '@/features/extraction/services/database';

/**
 * GET /api/versions/[projectId]
 * Fetch all versions for a project
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params;

    // Get query params
    const searchParams = request.nextUrl.searchParams;
    const versionNumber = searchParams.get('version');

    // If specific version requested, return that version's data
    if (versionNumber) {
      const versionData = await getVersionData(projectId, parseInt(versionNumber, 10));

      if (!versionData) {
        return NextResponse.json(
          { error: 'Version not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: versionData
      });
    }

    // Otherwise return all versions
    const versions = await getProjectVersions(projectId);

    return NextResponse.json({
      success: true,
      versions
    });
  } catch (error) {
    console.error('[API] Failed to fetch versions:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch versions'
      },
      { status: 500 }
    );
  }
}
