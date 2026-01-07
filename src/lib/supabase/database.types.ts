// TypeScript types for flexible JSONB schema
// Can be generated later with: npx supabase gen types typescript --project-id YOUR_PROJECT_ID

import type { BasicsExtraction, InsightsExtraction } from '@/features/extraction/schemas/extraction';

// Project data structure (stored in JSONB)
export interface ProjectData {
  title: string;
  slug: string;
  readme_content: string;
  content_hash: string;

  // Optional fields (future features)
  status?: 'active' | 'archived' | 'draft';
  visibility?: 'public' | 'private';
  featured?: boolean;
  description?: string;

  // Future: media management
  media?: Array<{
    id: string;
    type: 'image' | 'video' | 'file';
    url: string;
    caption?: string;
    order?: number;
  }>;

  // Future: tagging system
  tags?: string[];
  categories?: string[];

  // Future: SEO and metadata
  metadata?: {
    seo_title?: string;
    seo_description?: string;
    og_image?: string;
    canonical_url?: string;
    [key: string]: any;
  };

  // Future: analytics
  analytics?: {
    views?: number;
    likes?: number;
    shares?: number;
    [key: string]: any;
  };

  // Extensible for any future fields
  [key: string]: any;
}

// Extraction history data structure (stored in JSONB)
export interface ExtractionHistoryData {
  extraction: {
    basics: BasicsExtraction;
    insights: InsightsExtraction;
  };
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

  // Extensible for future extraction metadata
  [key: string]: any;
}

// Database schema types
export interface Database {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string;
          user_id: string | null;
          created_at: string;
          updated_at: string;
          data: ProjectData;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          created_at?: string;
          updated_at?: string;
          data: ProjectData;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          created_at?: string;
          updated_at?: string;
          data?: Partial<ProjectData>;
        };
      };
      extraction_history: {
        Row: {
          id: string;
          project_id: string;
          version_number: number;
          created_at: string;
          data: ExtractionHistoryData;
        };
        Insert: {
          id?: string;
          project_id: string;
          version_number: number;
          created_at?: string;
          data: ExtractionHistoryData;
        };
        Update: {
          id?: string;
          project_id?: string;
          version_number?: number;
          created_at?: string;
          data?: Partial<ExtractionHistoryData>;
        };
      };
    };
    Views: {
      projects_summary: {
        Row: {
          id: string;
          user_id: string | null;
          title: string | null;
          slug: string | null;
          status: string | null;
          content_hash: string | null;
          created_at: string;
          updated_at: string;
        };
      };
    };
  };
}

// Helper type for type-safe JSONB queries
export type ProjectRow = Database['public']['Tables']['projects']['Row'];
export type ProjectInsert = Database['public']['Tables']['projects']['Insert'];
export type ProjectUpdate = Database['public']['Tables']['projects']['Update'];

export type ExtractionHistoryRow = Database['public']['Tables']['extraction_history']['Row'];
export type ExtractionHistoryInsert = Database['public']['Tables']['extraction_history']['Insert'];
export type ExtractionHistoryUpdate = Database['public']['Tables']['extraction_history']['Update'];
