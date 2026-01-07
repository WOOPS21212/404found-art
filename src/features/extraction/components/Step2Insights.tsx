'use client';

import { motion } from 'framer-motion';
import { InsightsExtraction } from '../types';
import { ConfidenceIndicator } from './ConfidenceIndicator';

interface Step2InsightsProps {
  data: InsightsExtraction;
  metadata?: {
    duration: number;
    cost: number;
    model: string;
  };
}

export function Step2Insights({ data, metadata }: Step2InsightsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="space-y-6"
    >
      <div className="bg-white rounded-lg border border-neutral-200 p-6">
        <h2 className="text-2xl font-bold text-neutral-950 mb-4">
          Step 2: Strategic Insights
        </h2>

        {metadata && (
          <div className="mb-6 flex flex-wrap gap-4 text-sm text-neutral-600">
            <span>⚡ {metadata.duration}ms</span>
            <span>💰 ${metadata.cost.toFixed(4)}</span>
            <span>🤖 {metadata.model}</span>
          </div>
        )}

        <div className="space-y-6">
          {/* Problem Solved */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-neutral-700">
                Problem Solved
              </label>
              <ConfidenceIndicator score={data.confidence?.problemSolved || 0} />
            </div>
            <p className="text-neutral-700">
              {data.problemSolved || 'Not identified'}
            </p>
          </div>

          {/* Potential Value */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-neutral-700">
                Potential Value
              </label>
              <ConfidenceIndicator score={data.confidence?.potentialValue || 0} />
            </div>
            <p className="text-neutral-700">
              {data.potentialValue || 'Not identified'}
            </p>
          </div>

          {/* Potential Costs */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-neutral-700">
                Estimated Costs
              </label>
              <ConfidenceIndicator score={data.confidence?.potentialCosts || 0} />
            </div>
            <div className="p-4 bg-neutral-50 rounded-lg">
              <p className="text-neutral-700">
                {data.potentialCosts || 'Not estimated'}
              </p>
            </div>
          </div>

          {/* Subscription Viability */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-neutral-700">
                Subscription Viability
              </label>
              <ConfidenceIndicator score={data.confidence?.subscriptionViable || 0} />
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className={`
                  inline-flex px-3 py-1 rounded-full text-sm font-medium
                  ${data.subscriptionViable
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                  }
                `}>
                  {data.subscriptionViable ? '✓ Viable' : '✗ Not Viable'}
                </span>
              </div>
              <p className="text-neutral-700">
                {data.subscriptionRationale || 'No rationale provided'}
              </p>
            </div>
          </div>

          {/* Monetization Ideas */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-neutral-700">
                Monetization Ideas
              </label>
              <ConfidenceIndicator score={data.confidence?.monetizationIdeas || 0} />
            </div>
            {data.monetizationIdeas && data.monetizationIdeas.length > 0 ? (
              <div className="space-y-2">
                {data.monetizationIdeas.map((idea, index) => (
                  <div
                    key={index}
                    className="p-3 bg-blue-50 border border-blue-200 rounded-lg"
                  >
                    <p className="text-neutral-700">{idea}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-neutral-500 italic">No monetization ideas generated</p>
            )}
          </div>

          {/* Assumptions */}
          {data.assumptions && data.assumptions.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-neutral-700">
                  Key Assumptions
                </label>
                <ConfidenceIndicator score={data.confidence?.assumptions || 0} />
              </div>
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <ul className="space-y-1">
                  {data.assumptions.map((assumption, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-yellow-600 mr-2">⚠</span>
                      <span className="text-neutral-700">{assumption}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}