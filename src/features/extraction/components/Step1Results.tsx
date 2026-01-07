'use client';

import { motion } from 'framer-motion';
import { BasicsExtraction, getConfidenceLevel } from '../types';
import { ConfidenceIndicator } from './ConfidenceIndicator';

interface Step1ResultsProps {
  data: BasicsExtraction;
  metadata?: {
    duration: number;
    cost: number;
    model: string;
  };
}

export function Step1Results({ data, metadata }: Step1ResultsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="bg-white rounded-lg border border-neutral-200 p-6">
        <h2 className="text-2xl font-bold text-neutral-950 mb-4">
          Step 1: Basic Information
        </h2>

        {metadata && (
          <div className="mb-6 flex flex-wrap gap-4 text-sm text-neutral-600">
            <span>⚡ {metadata.duration}ms</span>
            <span>💰 ${metadata.cost.toFixed(4)}</span>
            <span>🤖 {metadata.model}</span>
          </div>
        )}

        <div className="space-y-6">
          {/* Title */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-neutral-700">
                Project Title
              </label>
              <ConfidenceIndicator score={data.confidence?.title || 0} />
            </div>
            <p className="text-lg font-semibold text-neutral-950">
              {data.title || 'Not specified'}
            </p>
          </div>

          {/* One-liner */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-neutral-700">
                One-liner
              </label>
              <ConfidenceIndicator score={data.confidence?.oneLiner || 0} />
            </div>
            <p className="text-neutral-700">
              {data.oneLiner || 'Not specified'}
            </p>
          </div>

          {/* About */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-neutral-700">
                About
              </label>
              <ConfidenceIndicator score={data.confidence?.about || 0} />
            </div>
            <p className="text-neutral-700 whitespace-pre-wrap">
              {data.about || 'Not specified'}
            </p>
          </div>

          {/* Status */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-neutral-700">
                Status
              </label>
              <ConfidenceIndicator score={data.confidence?.status || 0} />
            </div>
            <span className={`
              inline-flex px-3 py-1 rounded-full text-sm font-medium
              ${data.status === 'production' ? 'bg-green-100 text-green-800' : ''}
              ${data.status === 'mvp' ? 'bg-blue-100 text-blue-800' : ''}
              ${data.status === 'prototype' ? 'bg-yellow-100 text-yellow-800' : ''}
              ${data.status === 'archived' ? 'bg-neutral-100 text-neutral-800' : ''}
            `}>
              {data.status || 'Unknown'}
            </span>
          </div>

          {/* Tech Stack */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-neutral-700">
                Tech Stack
              </label>
              <ConfidenceIndicator score={data.confidence?.techStack || 0} />
            </div>
            {data.techStack && data.techStack.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {data.techStack.map((tech, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-neutral-100 text-neutral-700 rounded-lg text-sm"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-neutral-500 italic">No technologies specified</p>
            )}
          </div>

          {/* Features */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-neutral-700">
                Features
              </label>
              <ConfidenceIndicator score={data.confidence?.features || 0} />
            </div>
            {data.features && data.features.length > 0 ? (
              <ul className="space-y-1">
                {data.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-neutral-400 mr-2">•</span>
                    <span className="text-neutral-700">{feature}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-neutral-500 italic">No features specified</p>
            )}
          </div>

          {/* Integration Points */}
          {data.integrationPoints && data.integrationPoints.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-neutral-700">
                  Integration Points
                </label>
                <ConfidenceIndicator score={data.confidence?.integrationPoints || 0} />
              </div>
              <div className="flex flex-wrap gap-2">
                {data.integrationPoints.map((integration, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm"
                  >
                    {integration}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Media Hints */}
          {data.mediaHints && data.mediaHints.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-neutral-700">
                  Media References
                </label>
                <ConfidenceIndicator score={data.confidence?.mediaHints || 0} />
              </div>
              <div className="space-y-2">
                {data.mediaHints.map((media, index) => (
                  <div key={index} className="text-sm text-neutral-600">
                    {media.type && (
                      <span className="inline-block px-2 py-1 bg-neutral-100 rounded mr-2">
                        {media.type}
                      </span>
                    )}
                    {media.caption && <span>{media.caption}</span>}
                    {media.url && (
                      <span className="block mt-1 text-xs text-neutral-500 truncate">
                        {media.url}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}