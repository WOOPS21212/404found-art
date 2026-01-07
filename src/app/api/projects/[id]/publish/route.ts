import { NextRequest, NextResponse } from 'next/server';
import { getServerClient } from '@/lib/supabase/client';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { status } = await request.json();

    // Validate status
    if (status !== 'draft' && status !== 'published') {
      return NextResponse.json(
        { error: 'Invalid status. Must be "draft" or "published"' },
        { status: 400 }
      );
    }

    const supabase = getServerClient();

    // Get current project data
    const { data: project, error: fetchError } = await supabase
      .from('projects')
      .select('data')
      .eq('id', id)
      .single();

    if (fetchError || !project) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }

    // Update status and published_at timestamp
    const updatedData = {
      ...(project as any).data,
      status,
      published_at: status === 'published' ? new Date().toISOString() : null,
    };

    const { error: updateError } = await (supabase as any)
      .from('projects')
      .update({ data: updatedData })
      .eq('id', id);

    if (updateError) {
      console.error('Error updating project status:', updateError);
      return NextResponse.json(
        { error: 'Failed to update publish status' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      status,
      published_at: updatedData.published_at,
    });
  } catch (error) {
    console.error('Error in publish route:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
