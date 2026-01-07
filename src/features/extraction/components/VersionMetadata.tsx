'use client';

import { motion } from 'framer-motion';
import type { VersionSummary } from '../types';

interface VersionMetadataProps {
  versionData: VersionSummary;
}

export function VersionMetadata({ versionData }: VersionMetadataProps) {
  const { version_number, created_at, data } = versionData;
  const metadata = data.metadata;

  // Format date nicely
  const formattedDate = new Date(created_at).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  // Format processing time
  const processingSeconds = (metadata.processing_time_ms / 1000).toFixed(1);

  // Format cost
  const costFormatted = metadata.cached
    ? '$0.00 (Cached)'
    : `$${metadata.api_cost_usd.toFixed(4)}`;

  // Status color
  const statusBg = metadata.cached
    ? 'bg-green-50 border-green-200'
    : 'bg-blue-50 border-blue-200';
  const statusText = metadata.cached
    ? 'text-green-900'
    : 'text-blue-900';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-lg border p-6 ${statusBg}`}
    >
      <h3 className={`text-lg font-medium mb-4 ${statusText}`}>
        Version {version_number} Metadata
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Extraction Date */}
        <div>
          <div className="flex items-center gap-2 text-sm text-neutral-600 mb-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Extracted</span>
          </div>
          <div className={`text-sm font-medium ${statusText}`}>
            {formattedDate}
          </div>
        </div>

        {/* Processing Time */}
        <div>
          <div className="flex items-center gap-2 text-sm text-neutral-600 mb-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Processing Time</span>
          </div>
          <div className={`text-sm font-medium ${statusText}`}>
            {processingSeconds}s
          </div>
        </div>

        {/* API Cost */}
        <div>
          <div className="flex items-center gap-2 text-sm text-neutral-600 mb-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>API Cost</span>
          </div>
          <div className={`text-sm font-medium ${statusText}`}>
            {costFormatted}
          </div>
        </div>

        {/* Models Used */}
        {metadata.model_versions && (
          <div>
            <div className="flex items-center gap-2 text-sm text-neutral-600 mb-1">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span>Models</span>
            </div>
            <div className={`text-sm font-medium ${statusText}`}>
              {metadata.model_versions.step1} → {metadata.model_versions.step2}
            </div>
          </div>
        )}

        {/* Status */}
        <div>
          <div className="flex items-center gap-2 text-sm text-neutral-600 mb-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Status</span>
          </div>
          <div className={`text-sm font-medium ${statusText}`}>
            {metadata.cached ? 'Cached Result' : 'Fresh Extraction'}
          </div>
        </div>

        {/* Average Confidence (if available) */}
        {metadata.confidence_average !== undefined && (
          <div>
            <div className="flex items-center gap-2 text-sm text-neutral-600 mb-1">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span>Avg Confidence</span>
            </div>
            <div className={`text-sm font-medium ${statusText}`}>
              {(metadata.confidence_average * 100).toFixed(0)}%
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
