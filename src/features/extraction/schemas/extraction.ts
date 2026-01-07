import { z } from 'zod';

// Step 1: Basic extraction schema
export const BasicsSchema = z.object({
  title: z.string().describe('Clear project name extracted from README'),
  oneLiner: z.string().describe('Concise one-line project summary'),
  about: z.string().describe('Project description and overview'),
  techStack: z.array(z.string()).describe('Technologies and frameworks used'),
  features: z.array(z.string()).describe('Key capabilities and features'),
  status: z.enum(['prototype', 'mvp', 'production', 'archived']).describe('Current project status'),
  integrationPoints: z.array(z.string()).describe('APIs and external services integrated'),
  mediaHints: z.array(z.object({
    url: z.string().optional(),
    caption: z.string().optional(),
    type: z.enum(['image', 'video', 'gif']).optional()
  })).describe('Media references found in README'),
  confidence: z.record(z.string(), z.number().min(0).max(1)).describe('Per-field confidence scores')
});

// Step 2: Insights schema
export const InsightsSchema = z.object({
  problemSolved: z.string().describe('What problem or need this project addresses'),
  potentialValue: z.string().describe('Who benefits and how from this project'),
  potentialCosts: z.string().describe('Estimated hosting, API, and infrastructure costs'),
  subscriptionViable: z.boolean().describe('Whether this could work as a subscription service'),
  subscriptionRationale: z.string().describe('Reasoning for subscription viability assessment'),
  monetizationIdeas: z.array(z.string()).describe('Alternative revenue model suggestions'),
  assumptions: z.array(z.string()).describe('Key assumptions made during analysis'),
  confidence: z.record(z.string(), z.number().min(0).max(1)).describe('Per-insight confidence scores')
});

// Pipeline configuration schema
export const PipelineConfigSchema = z.object({
  enableStep1: z.boolean().default(true),
  enableStep2: z.boolean().default(true),
  cacheResults: z.boolean().default(true),
  cacheTTL: z.number().default(86400), // 24 hours in seconds
  maxReadmeSize: z.number().default(1048576), // 1MB in bytes
  timeout: z.number().default(7000), // 7 seconds
  models: z.object({
    step1: z.string().default('gpt-4o-mini'),
    step2: z.string().default('gpt-4o')
  })
});

// Extraction session schema for tracking
export const ExtractionSessionSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid().optional(),
  pipelineVersion: z.string().default('1.0.0'),
  readmeContent: z.string(),
  stepResults: z.object({
    basics: z.object({
      result: BasicsSchema.optional(),
      confidence: z.number().min(0).max(1),
      timestamp: z.string().datetime(),
      model: z.string(),
      cost: z.number(),
      duration: z.number() // in milliseconds
    }).optional(),
    insights: z.object({
      result: InsightsSchema.optional(),
      confidence: z.number().min(0).max(1),
      timestamp: z.string().datetime(),
      model: z.string(),
      cost: z.number(),
      duration: z.number()
    }).optional()
  }),
  totalCost: z.number(),
  totalDuration: z.number(),
  createdAt: z.string().datetime()
});

// Request/Response schemas for API routes
export const ExtractBasicsRequestSchema = z.object({
  readme: z.string().min(1).max(1048576), // 1MB max
  options: z.object({
    model: z.string().optional(),
    temperature: z.number().min(0).max(1).optional(),
    includeConfidence: z.boolean().default(true)
  }).optional()
});

export const ExtractInsightsRequestSchema = z.object({
  readme: z.string().min(1).max(1048576),
  basics: BasicsSchema,
  options: z.object({
    model: z.string().optional(),
    temperature: z.number().min(0).max(1).optional(),
    includeConfidence: z.boolean().default(true)
  }).optional()
});

export const PipelineExecuteRequestSchema = z.object({
  readme: z.string().min(1).max(1048576),
  config: PipelineConfigSchema.optional()
});

// Type exports
export type BasicsExtraction = z.infer<typeof BasicsSchema>;
export type InsightsExtraction = z.infer<typeof InsightsSchema>;
export type PipelineConfig = z.infer<typeof PipelineConfigSchema>;
export type ExtractionSession = z.infer<typeof ExtractionSessionSchema>;
export type ExtractBasicsRequest = z.infer<typeof ExtractBasicsRequestSchema>;
export type ExtractInsightsRequest = z.infer<typeof ExtractInsightsRequestSchema>;
export type PipelineExecuteRequest = z.infer<typeof PipelineExecuteRequestSchema>;