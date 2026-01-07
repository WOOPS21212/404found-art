// Re-export schema types
export type {
  BasicsExtraction,
  InsightsExtraction,
  PipelineConfig,
  ExtractionSession,
  ExtractBasicsRequest,
  ExtractInsightsRequest,
  PipelineExecuteRequest
} from '../schemas/extraction';

import type { BasicsExtraction, InsightsExtraction } from '../schemas/extraction';

// API Response types
export interface ExtractionResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: {
    duration: number;
    cost: number;
    model: string;
    cached?: boolean;
  };
}

export interface PipelineResponse {
  success: boolean;
  data?: {
    basics?: BasicsExtraction;
    insights?: InsightsExtraction;
  };
  error?: string;
  metadata?: {
    totalDuration: number;
    totalCost: number;
    cached?: boolean;
    steps: {
      basics?: {
        duration: number;
        cost: number;
        model: string;
        cached?: boolean;
        timestamp?: string;
      };
      insights?: {
        duration: number;
        cost: number;
        model: string;
        cached?: boolean;
        timestamp?: string;
      };
    };
  };
  projectId?: string;
  versionNumber?: number;
}

// Version summary for selector
export interface VersionSummary {
  id: string;
  version_number: number;
  created_at: string;
  data: {
    metadata: {
      processing_time_ms: number;
      api_cost_usd: number;
      cached?: boolean;
      model_versions?: {
        step1: string;
        step2: string;
      };
      confidence_average?: number;
    };
  };
}

// Project summary for list view
export interface ProjectSummary {
  id: string;
  title: string;
  slug: string;
  oneLiner?: string;
  about?: string;
  techStack: string[];
  status?: string;
  cached: boolean;
  created_at: string;
  updated_at: string;
}

// Full project with extraction data
export interface ProjectWithExtraction {
  id: string;
  title: string;
  slug: string;
  created_at: string;
  updated_at: string;
  latestExtraction?: {
    basics: BasicsExtraction;
    insights: InsightsExtraction;
    versionNumber: number;
    metadata: {
      processing_time_ms: number;
      api_cost_usd: number;
      cached?: boolean;
      model_versions?: {
        step1: string;
        step2: string;
      };
      confidence_average?: number;
    };
  };
}

// Error types
export class ExtractionError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: any
  ) {
    super(message);
    this.name = 'ExtractionError';
  }
}

// Model configuration
export interface ModelConfig {
  name: string;
  costPer1kTokens: {
    input: number;
    output: number;
  };
  maxTokens: number;
  temperature: number;
}

// Cache types
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
  key: string;
}

// File upload types
export interface UploadedFile {
  name: string;
  content: string;
  size: number;
  type: string;
  lastModified: number;
}

// UI State types
export interface ExtractionState {
  status: 'idle' | 'uploading' | 'processing' | 'success' | 'error';
  currentStep?: 'basics' | 'insights';
  progress?: number;
  results?: {
    basics?: BasicsExtraction;
    insights?: InsightsExtraction;
  };
  error?: string;
  metadata?: {
    fileName?: string;
    fileSize?: number;
    processingTime?: number;
    cost?: number;
    cached?: boolean;
  };
}

// Confidence level types
export type ConfidenceLevel = 'low' | 'medium' | 'high';

export const getConfidenceLevel = (score: number): ConfidenceLevel => {
  if (score < 0.5) return 'low';
  if (score < 0.8) return 'medium';
  return 'high';
};

// Model pricing constants (in dollars per 1k tokens)
export const MODEL_PRICING = {
  'gpt-4o-mini': {
    input: 0.00015,
    output: 0.0006
  },
  'gpt-4o': {
    input: 0.0025,
    output: 0.01
  },
  'gpt-3.5-turbo': {
    input: 0.0005,
    output: 0.0015
  }
} as const;

// Default model configurations
export const DEFAULT_MODELS: Record<string, ModelConfig> = {
  basics: {
    name: 'gpt-4o-mini',
    costPer1kTokens: MODEL_PRICING['gpt-4o-mini'],
    maxTokens: 2000,
    temperature: 0.3
  },
  insights: {
    name: 'gpt-4o',
    costPer1kTokens: MODEL_PRICING['gpt-4o'],
    maxTokens: 3000,
    temperature: 0.5
  }
};