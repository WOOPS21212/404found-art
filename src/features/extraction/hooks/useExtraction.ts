'use client';

import { useState, useCallback } from 'react';
import { 
  ExtractionState, 
  UploadedFile,
  PipelineResponse,
  ExtractionError 
} from '../types';

export function useExtraction() {
  const [state, setState] = useState<ExtractionState>({
    status: 'idle'
  });

  const processReadme = useCallback(async (file: UploadedFile) => {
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
      // Update state to show we're processing step 1
      setState(prev => ({
        ...prev,
        currentStep: 'basics'
      }));

      // Call the pipeline API
      const response = await fetch('/api/pipeline/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          readme: file.content,
          config: {
            enableStep1: true,
            enableStep2: true,
            cacheResults: true
          }
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new ExtractionError(
          errorData.error || `HTTP ${response.status}`,
          'API_ERROR',
          errorData
        );
      }

      const result: PipelineResponse = await response.json();

      if (!result.success) {
        throw new ExtractionError(
          result.error || 'Pipeline execution failed',
          'PIPELINE_FAILED'
        );
      }

      // Update state to show we're processing step 2
      if (result.data?.basics && !result.data?.insights) {
        setState(prev => ({
          ...prev,
          currentStep: 'insights'
        }));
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
          cost: result.metadata?.totalCost
        }
      });

      return result;
    } catch (error) {
      console.error('Extraction error:', error);
      
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to process README';

      setState({
        status: 'error',
        error: errorMessage,
        metadata: {
          fileName: file.name,
          fileSize: file.size,
          processingTime: Date.now() - startTime
        }
      });

      throw error;
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: 'idle' });
  }, []);

  return {
    state,
    processReadme,
    reset,
    isIdle: state.status === 'idle',
    isProcessing: state.status === 'processing',
    isSuccess: state.status === 'success',
    isError: state.status === 'error'
  };
}