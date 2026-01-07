import OpenAI from 'openai';
import { BasicsExtraction, InsightsExtraction, DEFAULT_MODELS, ExtractionError } from '../types';
import { BasicsSchema, InsightsSchema } from '../schemas/extraction';
import { getBasicsPrompt, getInsightsPrompt } from './prompts';

// Initialize OpenRouter client
const openrouter = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY || '',
  defaultHeaders: {
    'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    'X-Title': 'Portfolio Blog Platform',
  }
});

// Token estimation (rough approximation)
function estimateTokens(text: string): number {
  // Rough estimate: 1 token per 4 characters
  return Math.ceil(text.length / 4);
}

// Calculate cost based on token usage
function calculateCost(
  inputTokens: number,
  outputTokens: number,
  model: string
): number {
  const pricing = DEFAULT_MODELS[model === 'gpt-4o-mini' ? 'basics' : 'insights'].costPer1kTokens;
  const inputCost = (inputTokens / 1000) * pricing.input;
  const outputCost = (outputTokens / 1000) * pricing.output;
  return inputCost + outputCost;
}

// Extract basics from README (Step 1)
export async function extractBasics(readme: string): Promise<{
  data: BasicsExtraction;
  metadata: {
    duration: number;
    cost: number;
    model: string;
  };
}> {
  const startTime = Date.now();
  const model = DEFAULT_MODELS.basics.name;
  
  try {
    // Validate input
    if (!readme || readme.length === 0) {
      throw new ExtractionError('README content is empty', 'EMPTY_README');
    }
    
    if (readme.length > 1048576) { // 1MB limit
      throw new ExtractionError('README exceeds size limit', 'README_TOO_LARGE');
    }

    // Get the prompt
    const systemPrompt = getBasicsPrompt();
    
    // Call OpenRouter API
    const completion = await openrouter.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: readme }
      ],
      temperature: DEFAULT_MODELS.basics.temperature,
      max_tokens: DEFAULT_MODELS.basics.maxTokens,
      response_format: { type: 'json_object' }
    });

    const responseContent = completion.choices[0]?.message?.content;
    if (!responseContent) {
      throw new ExtractionError('No response from AI model', 'NO_RESPONSE');
    }

    // Parse and validate response
    const parsed = JSON.parse(responseContent);
    const validated = BasicsSchema.parse(parsed);

    // Calculate metrics
    const duration = Date.now() - startTime;
    const inputTokens = estimateTokens(readme + systemPrompt);
    const outputTokens = estimateTokens(responseContent);
    const cost = calculateCost(inputTokens, outputTokens, model);

    return {
      data: validated,
      metadata: {
        duration,
        cost,
        model
      }
    };
  } catch (error) {
    if (error instanceof ExtractionError) {
      throw error;
    }
    
    if (error instanceof Error) {
      throw new ExtractionError(
        `Failed to extract basics: ${error.message}`,
        'EXTRACTION_FAILED',
        error
      );
    }
    
    throw new ExtractionError(
      'Unknown error during extraction',
      'UNKNOWN_ERROR',
      error
    );
  }
}

// Generate insights from README and basics (Step 2)
export async function generateInsights(
  readme: string,
  basics: BasicsExtraction
): Promise<{
  data: InsightsExtraction;
  metadata: {
    duration: number;
    cost: number;
    model: string;
  };
}> {
  const startTime = Date.now();
  const model = DEFAULT_MODELS.insights.name;
  
  try {
    // Validate inputs
    if (!readme || readme.length === 0) {
      throw new ExtractionError('README content is empty', 'EMPTY_README');
    }
    
    if (!basics) {
      throw new ExtractionError('Basics extraction is required', 'MISSING_BASICS');
    }

    // Get the prompt
    const systemPrompt = getInsightsPrompt();
    
    // Prepare context with basics
    const userContent = `
README CONTENT:
${readme}

EXTRACTED BASICS:
${JSON.stringify(basics, null, 2)}
`;

    // Call OpenRouter API
    const completion = await openrouter.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent }
      ],
      temperature: DEFAULT_MODELS.insights.temperature,
      max_tokens: DEFAULT_MODELS.insights.maxTokens,
      response_format: { type: 'json_object' }
    });

    const responseContent = completion.choices[0]?.message?.content;
    if (!responseContent) {
      throw new ExtractionError('No response from AI model', 'NO_RESPONSE');
    }

    // Parse and validate response
    const parsed = JSON.parse(responseContent);
    const validated = InsightsSchema.parse(parsed);

    // Calculate metrics
    const duration = Date.now() - startTime;
    const inputTokens = estimateTokens(userContent + systemPrompt);
    const outputTokens = estimateTokens(responseContent);
    const cost = calculateCost(inputTokens, outputTokens, model);

    return {
      data: validated,
      metadata: {
        duration,
        cost,
        model
      }
    };
  } catch (error) {
    if (error instanceof ExtractionError) {
      throw error;
    }
    
    if (error instanceof Error) {
      throw new ExtractionError(
        `Failed to generate insights: ${error.message}`,
        'INSIGHTS_FAILED',
        error
      );
    }
    
    throw new ExtractionError(
      'Unknown error during insights generation',
      'UNKNOWN_ERROR',
      error
    );
  }
}

// Run full extraction pipeline
export async function runExtractionPipeline(readme: string): Promise<{
  basics?: BasicsExtraction;
  insights?: InsightsExtraction;
  metadata: {
    totalDuration: number;
    totalCost: number;
    steps: {
      basics?: { duration: number; cost: number; model: string };
      insights?: { duration: number; cost: number; model: string };
    };
  };
}> {
  const startTime = Date.now();
  let totalCost = 0;
  const results: {
    basics?: BasicsExtraction;
    insights?: InsightsExtraction;
  } = {};
  const stepMetadata: any = {};

  try {
    // Step 1: Extract basics
    console.log('Running Step 1: Extracting basics...');
    const basicsResult = await extractBasics(readme);
    results.basics = basicsResult.data;
    stepMetadata.basics = basicsResult.metadata;
    totalCost += basicsResult.metadata.cost;

    // Step 2: Generate insights (only if basics succeeded)
    if (results.basics) {
      console.log('Running Step 2: Generating insights...');
      const insightsResult = await generateInsights(readme, results.basics);
      results.insights = insightsResult.data;
      stepMetadata.insights = insightsResult.metadata;
      totalCost += insightsResult.metadata.cost;
    }

    return {
      ...results,
      metadata: {
        totalDuration: Date.now() - startTime,
        totalCost,
        steps: stepMetadata
      }
    };
  } catch (error) {
    // Return partial results if available
    return {
      ...results,
      metadata: {
        totalDuration: Date.now() - startTime,
        totalCost,
        steps: stepMetadata
      }
    };
  }
}