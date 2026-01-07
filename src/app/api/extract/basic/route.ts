import { NextRequest, NextResponse } from 'next/server';
import { extractBasics } from '@/features/extraction/lib/openrouter';
import { ExtractBasicsRequestSchema } from '@/features/extraction/schemas/extraction';
import { ExtractionResponse, BasicsExtraction } from '@/features/extraction/types';

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();
    
    // Validate request
    const validationResult = ExtractBasicsRequestSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json<ExtractionResponse<BasicsExtraction>>(
        {
          success: false,
          error: 'Invalid request data',
        },
        { status: 400 }
      );
    }

    const { readme } = validationResult.data;

    // Check for API key
    if (!process.env.OPENROUTER_API_KEY) {
      return NextResponse.json<ExtractionResponse<BasicsExtraction>>(
        {
          success: false,
          error: 'OpenRouter API key not configured',
        },
        { status: 500 }
      );
    }

    // Extract basics
    console.log('[API] Starting basics extraction...');
    const result = await extractBasics(readme);
    
    console.log('[API] Basics extraction completed:', {
      duration: `${result.metadata.duration}ms`,
      cost: `$${result.metadata.cost.toFixed(4)}`,
      model: result.metadata.model
    });

    // Return successful response
    return NextResponse.json<ExtractionResponse<BasicsExtraction>>({
      success: true,
      data: result.data,
      metadata: result.metadata
    });

  } catch (error) {
    console.error('[API] Basics extraction failed:', error);
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json<ExtractionResponse<BasicsExtraction>>(
          {
            success: false,
            error: 'API key error',
          },
          { status: 401 }
        );
      }
      
      if (error.message.includes('rate limit')) {
        return NextResponse.json<ExtractionResponse<BasicsExtraction>>(
          {
            success: false,
            error: 'Rate limit exceeded. Please try again later.',
          },
          { status: 429 }
        );
      }
    }

    // Generic error response
    return NextResponse.json<ExtractionResponse<BasicsExtraction>>(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to extract basics',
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