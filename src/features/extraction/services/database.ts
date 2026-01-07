import { getServerClient } from '@/lib/supabase/client';
import { generateContentHash, generateSlug } from '../lib/hash';
import type { BasicsExtraction, InsightsExtraction } from '../schemas/extraction';
import type { ProjectData, ExtractionHistoryData } from '@/lib/supabase/database.types';

interface SaveExtractionParams {
  readmeContent: string;
  basics: BasicsExtraction;
  insights: InsightsExtraction;
  processingTimeMs: number;
  apiCostUsd: number;
}

interface CachedExtraction {
  basics: BasicsExtraction;
  insights: InsightsExtraction;
  cached: true;
  projectId: string;
  versionNumber: number;
}

/**
 * Check if extraction exists in database by content hash
 * Returns cached extraction if found, null otherwise
 *
 * Uses JSONB query: data->>'content_hash'
 */
export async function checkExistingExtraction(
  readmeContent: string
): Promise<CachedExtraction | null> {
  const supabase = getServerClient();
  const contentHash = generateContentHash(readmeContent);

  // Query JSONB field for content_hash
  const { data: projects, error: projectError } = await supabase
    .from('projects')
    .select('id, data')
    .eq('data->>content_hash', contentHash)
    .limit(1);

  if (projectError || !projects || projects.length === 0) {
    return null; // No cached extraction found
  }

  const project = projects[0] as { id: string; data: ProjectData };

  // Get latest extraction for this project
  const { data: extractions, error: extractionError } = await supabase
    .from('extraction_history')
    .select('version_number, data')
    .eq('project_id', project.id)
    .order('version_number', { ascending: false })
    .limit(1);

  if (extractionError || !extractions || extractions.length === 0) {
    return null;
  }

  const extraction = extractions[0] as { version_number: number; data: ExtractionHistoryData };
  const extractionData = extraction.data;

  return {
    basics: extractionData.extraction.basics,
    insights: extractionData.extraction.insights,
    cached: true,
    projectId: project.id,
    versionNumber: extraction.version_number,
  };
}

/**
 * Save extraction to database with flexible JSONB structure
 * Creates new project or updates existing, adds to extraction history
 */
export async function saveExtraction(params: SaveExtractionParams) {
  const supabase = getServerClient();
  const contentHash = generateContentHash(params.readmeContent);
  const baseSlug = generateSlug(params.basics.title);

  // Check if project exists with this hash (JSONB query)
  const { data: existingProjects } = await supabase
    .from('projects')
    .select('id')
    .eq('data->>content_hash', contentHash)
    .limit(1);

  let projectId: string;

  if (existingProjects && existingProjects.length > 0) {
    // Project exists, just return its ID
    projectId = (existingProjects[0] as { id: string }).id;
  } else {
    // Use database function for unique slug generation
    const { data: uniqueSlug } = (await (supabase as any)
      .rpc('generate_unique_slug', { base_slug: baseSlug })) as { data: string | null };

    const finalSlug = uniqueSlug || baseSlug;

    // Create new project with JSONB data
    const projectData: ProjectData = {
      title: params.basics.title,
      slug: finalSlug,
      readme_content: params.readmeContent,
      content_hash: contentHash,
      status: 'active',
      visibility: 'private', // Default to private, can be changed later
    };

    const { data: newProject, error: insertError } = await (supabase as any)
      .from('projects')
      .insert({
        user_id: null, // Will be set when auth is added
        data: projectData,
      })
      .select('id')
      .single() as { data: { id: string } | null; error: any };

    if (insertError || !newProject) {
      throw new Error(`Failed to create project: ${insertError?.message}`);
    }

    projectId = newProject.id;
  }

  // Get next version number
  const { data: lastVersions } = await supabase
    .from('extraction_history')
    .select('version_number')
    .eq('project_id', projectId)
    .order('version_number', { ascending: false })
    .limit(1);

  const versionNumber = lastVersions && lastVersions.length > 0
    ? (lastVersions[0] as { version_number: number }).version_number + 1
    : 1;

  // Create extraction history data (JSONB)
  const extractionHistoryData: ExtractionHistoryData = {
    extraction: {
      basics: params.basics,
      insights: params.insights,
    },
    metadata: {
      processing_time_ms: params.processingTimeMs,
      api_cost_usd: params.apiCostUsd,
      cached: false,
      model_versions: {
        step1: 'gpt-4o-mini',
        step2: 'gpt-4o',
      },
    },
  };

  // Save extraction to history
  const { error: historyError } = await (supabase as any)
    .from('extraction_history')
    .insert({
      project_id: projectId,
      version_number: versionNumber,
      data: extractionHistoryData,
    }) as { error: any };

  if (historyError) {
    throw new Error(`Failed to save extraction: ${historyError.message}`);
  }

  return { projectId, versionNumber };
}

/**
 * Get version history for a project
 */
export async function getProjectVersions(projectId: string) {
  const supabase = getServerClient();

  const { data, error } = await supabase
    .from('extraction_history')
    .select('id, version_number, data, created_at')
    .eq('project_id', projectId)
    .order('version_number', { ascending: false })
    .limit(5);

  if (error) {
    throw new Error(`Failed to fetch versions: ${error.message}`);
  }

  return data;
}

/**
 * Get specific version data by version number
 */
export async function getVersionData(
  projectId: string,
  versionNumber: number
): Promise<ExtractionHistoryData | null> {
  const supabase = getServerClient();

  const { data, error } = await supabase
    .from('extraction_history')
    .select('data')
    .eq('project_id', projectId)
    .eq('version_number', versionNumber)
    .single();

  if (error || !data) {
    return null;
  }

  return (data as { data: ExtractionHistoryData }).data;
}

/**
 * Get version count for a project
 */
export async function getVersionCount(projectId: string): Promise<number> {
  const supabase = getServerClient();

  const { count, error } = await supabase
    .from('extraction_history')
    .select('*', { count: 'exact', head: true })
    .eq('project_id', projectId);

  if (error) {
    return 0;
  }

  return count || 0;
}

/**
 * Get all projects summary data optimized for list view
 * Returns project summary with essential data for cards
 */
export async function getAllProjects() {
  const supabase = getServerClient();

  const { data, error } = await supabase
    .from('projects')
    .select('id, data, created_at, updated_at')
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch projects: ${error.message}`);
  }

  // Get latest extraction data for each project
  const projectsWithLatest = await Promise.all(
    (data || []).map(async (project: any) => {
      const { data: latestExtraction } = await supabase
        .from('extraction_history')
        .select('data')
        .eq('project_id', project.id)
        .order('version_number', { ascending: false })
        .limit(1)
        .single();

      const projectData = project.data as ProjectData;
      const extractionData = (latestExtraction as any)?.data as ExtractionHistoryData | undefined;

      return {
        id: project.id,
        title: projectData.title || 'Untitled Project',
        slug: projectData.slug || '',
        oneLiner: extractionData?.extraction.basics.oneLiner,
        about: extractionData?.extraction.basics.about,
        techStack: extractionData?.extraction.basics.techStack || [],
        status: extractionData?.extraction.basics.status || projectData.status,
        cached: extractionData?.metadata.cached || false,
        created_at: project.created_at,
        updated_at: project.updated_at,
      };
    })
  );

  return projectsWithLatest;
}

/**
 * Get single project by ID with latest extraction
 */
export async function getProjectById(projectId: string) {
  const supabase = getServerClient();

  // Get project
  const { data: project, error: projectError } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .single();

  if (projectError || !project) {
    return null;
  }

  // Get latest extraction version
  const { data: latestExtraction } = await supabase
    .from('extraction_history')
    .select('data, version_number')
    .eq('project_id', projectId)
    .order('version_number', { ascending: false })
    .limit(1)
    .single();

  const projectData = (project as any).data as ProjectData;
  const extractionData = (latestExtraction as any)?.data as ExtractionHistoryData | undefined;

  return {
    id: (project as any).id,
    title: projectData.title,
    slug: projectData.slug,
    created_at: (project as any).created_at,
    updated_at: (project as any).updated_at,
    latestExtraction: extractionData ? {
      basics: extractionData.extraction.basics,
      insights: extractionData.extraction.insights,
      versionNumber: (latestExtraction as any)?.version_number,
      metadata: extractionData.metadata,
    } : undefined,
  };
}

/**
 * Delete project and all its versions
 * Cascade delete will remove extraction_history automatically
 */
export async function deleteProject(projectId: string) {
  const supabase = getServerClient();

  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', projectId);

  if (error) {
    throw new Error(`Failed to delete project: ${error.message}`);
  }

  return { success: true };
}

/**
 * Get README content for reprocessing
 */
export async function getProjectReadmeContent(projectId: string): Promise<string | null> {
  const supabase = getServerClient();

  const { data: project, error } = await supabase
    .from('projects')
    .select('data')
    .eq('id', projectId)
    .single();

  if (error || !project) {
    return null;
  }

  const projectData = (project as any).data as ProjectData;
  return projectData.readme_content || null;
}
