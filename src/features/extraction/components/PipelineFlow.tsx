'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ReadmeUploader } from './ReadmeUploader';
import { Step1Results } from './Step1Results';
import { Step2Insights } from './Step2Insights';
import { VersionSelector } from './VersionSelector';
import { VersionMetadata } from './VersionMetadata';
import {
  UploadedFile,
  ExtractionState,
  BasicsExtraction,
  InsightsExtraction,
  PipelineResponse,
  VersionSummary
} from '../types';

export function PipelineFlow() {
  const [state, setState] = useState<ExtractionState>({
    status: 'idle'
  });
  const [projectId, setProjectId] = useState<string | null>(null);
  const [currentVersion, setCurrentVersion] = useState<number>(1);
  const [currentVersionData, setCurrentVersionData] = useState<VersionSummary | null>(null);

  const runPipeline = useCallback(async (file: UploadedFile) => {
    setState({
      status: 'processing',
      currentStep: 'basics',
      metadata: {
        fileName: file.name,
        fileSize: file.size
      }
    });

    const startTime = Date.now();

    try {
      // Call the pipeline API
      const response = await fetch('/api/pipeline/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          readme: file.content
        })
      });

      const result: PipelineResponse = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Pipeline execution failed');
      }

      // Update state with results
      setState({
        status: 'success',
        results: {
          basics: result.data?.basics,
          insights: result.data?.insights
        },
        metadata: {
          fileName: file.name,
          fileSize: file.size,
          processingTime: Date.now() - startTime,
          cost: result.metadata?.totalCost,
          cached: result.metadata?.cached || false
        }
      });

      // Set project ID and version number for version history
      if (result.projectId) {
        setProjectId(result.projectId);
        setCurrentVersion(result.versionNumber || 1);

        // Create version data for metadata display
        setCurrentVersionData({
          id: result.projectId,
          version_number: result.versionNumber || 1,
          created_at: new Date().toISOString(),
          data: {
            metadata: {
              processing_time_ms: Date.now() - startTime,
              api_cost_usd: result.metadata?.totalCost || 0,
              cached: result.metadata?.cached || false,
              model_versions: {
                step1: 'gpt-4o-mini',
                step2: 'gpt-4o'
              }
            }
          }
        });
      }
    } catch (error) {
      console.error('Pipeline error:', error);
      setState({
        status: 'error',
        error: error instanceof Error ? error.message : 'Failed to process README',
        metadata: {
          fileName: file.name,
          fileSize: file.size,
          processingTime: Date.now() - startTime
        }
      });
    }
  }, []);

  const handleReset = useCallback(() => {
    setState({ status: 'idle' });
    setProjectId(null);
    setCurrentVersion(1);
    setCurrentVersionData(null);
  }, []);

  const handleVersionChange = useCallback(async (versionNumber: number, versionData: VersionSummary) => {
    try {
      setCurrentVersion(versionNumber);
      setCurrentVersionData(versionData);

      // Fetch the full extraction data for this version
      const response = await fetch(`/api/versions/${projectId}?version=${versionNumber}`);
      const result = await response.json();

      if (result.success && result.data) {
        // Update displayed extraction with version data
        setState(prev => ({
          ...prev,
          results: {
            basics: result.data.extraction.basics,
            insights: result.data.extraction.insights
          }
        }));
      }
    } catch (error) {
      console.error('Failed to load version:', error);
    }
  }, [projectId]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 to-white">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-neutral-950 mb-4">
            README to Portfolio
          </h1>
          <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
            Transform your project README into beautifully formatted portfolio content using AI-powered extraction
          </p>
        </motion.div>

        {/* Status Indicator */}
        {state.status === 'processing' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-8"
          >
            <div className="max-w-2xl mx-auto">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <div className="flex items-center gap-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <div>
                    <p className="text-blue-900 font-medium">
                      Processing your README...
                    </p>
                    <p className="text-blue-700 text-sm">
                      {state.currentStep === 'basics'
                        ? 'Step 1: Extracting basic information'
                        : 'Step 2: Generating strategic insights'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Error State */}
        {state.status === 'error' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-8"
          >
            <div className="max-w-2xl mx-auto">
              <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                <div className="flex items-start gap-4">
                  <svg className="w-6 h-6 text-red-600 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-red-900 font-medium mb-1">
                      Processing Failed
                    </p>
                    <p className="text-red-700 text-sm">
                      {state.error}
                    </p>
                    <button
                      onClick={handleReset}
                      className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Main Content */}
        <AnimatePresence mode="wait">
          {state.status === 'idle' && (
            <motion.div
              key="uploader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ReadmeUploader 
                onFileUpload={runPipeline}
                isProcessing={false}
              />
            </motion.div>
          )}

          {state.status === 'success' && state.results && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* Summary Stats */}
              {state.metadata && (
                <div className="max-w-4xl mx-auto space-y-4">
                  {/* Cached Result Badge */}
                  {state.metadata.cached && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                      <div className="flex items-start gap-4">
                        <svg className="w-6 h-6 text-blue-600 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <div className="flex-1">
                          <h3 className="text-blue-900 font-medium mb-1">
                            Cached Result - No API Cost
                          </h3>
                          <p className="text-blue-700 text-sm">
                            This README was previously processed. Returned cached extraction instantly, saving ~$0.01 in API costs.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Success Stats */}
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      <div>
                        <p className="text-green-900 font-medium">
                          ✓ Successfully {state.metadata.cached ? 'Retrieved' : 'Processed'}
                        </p>
                        <p className="text-green-700 text-sm">
                          {state.metadata.fileName}
                        </p>
                      </div>
                      <div className="flex gap-6 text-sm text-green-700">
                        <span>⏱ {state.metadata.processingTime}ms</span>
                        {state.metadata.cost !== undefined && (
                          <span>💰 ${state.metadata.cost.toFixed(4)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Version History */}
              {projectId && currentVersionData && (
                <div className="max-w-4xl mx-auto space-y-4">
                  <VersionSelector
                    projectId={projectId}
                    currentVersion={currentVersion}
                    onVersionChange={handleVersionChange}
                  />
                  <VersionMetadata versionData={currentVersionData} />
                </div>
              )}

              {/* Results */}
              <div className="max-w-4xl mx-auto space-y-8">
                {state.results.basics && (
                  <Step1Results 
                    data={state.results.basics}
                    metadata={undefined} // Metadata is shown in summary above
                  />
                )}
                
                {state.results.insights && (
                  <Step2Insights 
                    data={state.results.insights}
                    metadata={undefined} // Metadata is shown in summary above
                  />
                )}
              </div>

              {/* Reset Button */}
              <div className="text-center mt-12">
                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-neutral-950 text-white rounded-lg font-medium hover:bg-neutral-800 transition-colors"
                >
                  Process Another README
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-16 text-center text-sm text-neutral-500"
        >
          <p>Powered by OpenRouter AI • Two-step extraction pipeline</p>
          <p className="mt-1">Step 1: GPT-4o-mini (~$0.002) • Step 2: GPT-4o (~$0.01)</p>
        </motion.div>
      </div>
    </div>
  );
}