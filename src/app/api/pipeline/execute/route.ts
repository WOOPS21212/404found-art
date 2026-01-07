import { NextRequest, NextResponse } from 'next/server';
import { runExtractionPipeline } from '@/features/extraction/lib/openrouter';
import { PipelineExecuteRequestSchema } from '@/features/extraction/schemas/extraction';
import { PipelineResponse } from '@/features/extraction/types';
import { checkExistingExtraction, saveExtraction } from '@/features/extraction/services/database';

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();
    
    // Validate request
    const validationResult = PipelineExecuteRequestSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json<PipelineResponse>(
        {
          success: false,
          error: 'Invalid request data',
        },
        { status: 400 }
      );
    }

    const { readme, config } = validationResult.data;
    const enableCache = config?.cacheResults !== false;

    // Check for API key
    if (!process.env.OPENROUTER_API_KEY) {
      return NextResponse.json<PipelineResponse>(
        {
          success: false,
          error: 'OpenRouter API key not configured',
        },
        { status: 500 }
      );
    }

    // Check database cache if enabled
    if (enableCache) {
      try {
        const cached = await checkExistingExtraction(readme);

        if (cached) {
          console.log('[API] Returning cached extraction from database');
          return NextResponse.json<PipelineResponse>({
            success: true,
            data: {
              basics: cached.basics,
              insights: cached.insights
            },
            metadata: {
              totalCost: 0, // Cached results have no cost
              totalDuration: 0,
              cached: true,
              steps: {
                basics: {
                  duration: 0,
                  cost: 0,
                  cached: true,
                  model: 'gpt-4o-mini',
                  timestamp: new Date().toISOString()
                },
                insights: {
                  duration: 0,
                  cost: 0,
                  cached: true,
                  model: 'gpt-4o',
                  timestamp: new Date().toISOString()
                }
              }
            },
            projectId: cached.projectId,
            versionNumber: cached.versionNumber
          });
        }
      } catch (cacheError) {
        // Log cache error but continue with fresh extraction
        console.error('[API] Cache check failed, proceeding with fresh extraction:', cacheError);
      }
    }

    // Run the extraction pipeline
    console.log('[API] Starting extraction pipeline...');
    const startTime = Date.now();
    
    const result = await runExtractionPipeline(readme);
    
    const totalDuration = Date.now() - startTime;
    console.log('[API] Pipeline completed:', {
      totalDuration: `${totalDuration}ms`,
      totalCost: `$${result.metadata.totalCost.toFixed(4)}`,
      steps: Object.keys(result.metadata.steps).join(', ')
    });

    // Prepare response
    const response: PipelineResponse = {
      success: true,
      data: {
        basics: result.basics,
        insights: result.insights
      },
      metadata: {
        ...result.metadata,
        cached: false
      }
    };

    // Save to database if enabled and extraction was successful
    let projectId: string | undefined;
    let versionNumber: number | undefined;

    if (enableCache && result.basics && result.insights) {
      try {
        const saved = await saveExtraction({
          readmeContent: readme,
          basics: result.basics,
          insights: result.insights,
          processingTimeMs: totalDuration,
          apiCostUsd: result.metadata.totalCost
        });
        projectId = saved.projectId;
        versionNumber = saved.versionNumber;
        console.log('[API] Extraction saved to database:', { projectId, versionNumber });
      } catch (saveError) {
        // Log save error but still return the result to user
        console.error('[API] Failed to save extraction to database:', saveError);
      }
    }

    return NextResponse.json<PipelineResponse>({
      ...response,
      projectId,
      versionNumber
    });

  } catch (error) {
    console.error('[API] Pipeline execution failed:', error);
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json<PipelineResponse>(
          {
            success: false,
            error: 'API key error',
          },
          { status: 401 }
        );
      }
      
      if (error.message.includes('rate limit')) {
        return NextResponse.json<PipelineResponse>(
          {
            success: false,
            error: 'Rate limit exceeded. Please try again later.',
          },
          { status: 429 }
        );
      }
      
      if (error.message.includes('timeout')) {
        return NextResponse.json<PipelineResponse>(
          {
            success: false,
            error: 'Pipeline execution timed out. Please try again.',
          },
          { status: 504 }
        );
      }
    }

    // Generic error response
    return NextResponse.json<PipelineResponse>(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Pipeline execution failed',
      },
      { status: 500 }
    );
  }
}

// OPTIONS method for CORS preflight
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}