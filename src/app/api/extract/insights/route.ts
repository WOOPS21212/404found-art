import { NextRequest, NextResponse } from 'next/server';
import { generateInsights } from '@/features/extraction/lib/openrouter';
import { ExtractInsightsRequestSchema } from '@/features/extraction/schemas/extraction';
import { ExtractionResponse, InsightsExtraction } from '@/features/extraction/types';

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();
    
    // Validate request
    const validationResult = ExtractInsightsRequestSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json<ExtractionResponse<InsightsExtraction>>(
        {
          success: false,
          error: 'Invalid request data',
        },
        { status: 400 }
      );
    }

    const { readme, basics } = validationResult.data;

    // Check for API key
    if (!process.env.OPENROUTER_API_KEY) {
      return NextResponse.json<ExtractionResponse<InsightsExtraction>>(
        {
          success: false,
          error: 'OpenRouter API key not configured',
        },
        { status: 500 }
      );
    }

    // Generate insights
    console.log('[API] Starting insights generation...');
    const result = await generateInsights(readme, basics);
    
    console.log('[API] Insights generation completed:', {
      duration: `${result.metadata.duration}ms`,
      cost: `$${result.metadata.cost.toFixed(4)}`,
      model: result.metadata.model
    });

    // Return successful response
    return NextResponse.json<ExtractionResponse<InsightsExtraction>>({
      success: true,
      data: result.data,
      metadata: result.metadata
    });

  } catch (error) {
    console.error('[API] Insights generation failed:', error);
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json<ExtractionResponse<InsightsExtraction>>(
          {
            success: false,
            error: 'API key error',
          },
          { status: 401 }
        );
      }
      
      if (error.message.includes('rate limit')) {
        return NextResponse.json<ExtractionResponse<InsightsExtraction>>(
          {
            success: false,
            error: 'Rate limit exceeded. Please try again later.',
          },
          { status: 429 }
        );
      }
    }

    // Generic error response
    return NextResponse.json<ExtractionResponse<InsightsExtraction>>(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate insights',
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