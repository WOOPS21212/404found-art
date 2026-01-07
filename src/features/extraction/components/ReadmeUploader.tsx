'use client';

import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { UploadedFile } from '../types';

interface ReadmeUploaderProps {
  onFileUpload: (file: UploadedFile) => void;
  isProcessing?: boolean;
}

export function ReadmeUploader({ onFileUpload, isProcessing = false }: ReadmeUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File): string | null => {
    // Check file type
    if (!file.name.match(/\.(md|txt|markdown)$/i)) {
      return 'Please upload a README file (.md, .txt, or .markdown)';
    }

    // Check file size (1MB limit)
    if (file.size > 1048576) {
      return 'File size must be less than 1MB';
    }

    return null;
  };

  const handleFile = useCallback(async (file: File) => {
    setError(null);

    // Validate file
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    // Read file content
    try {
      const content = await file.text();
      onFileUpload({
        name: file.name,
        content,
        size: file.size,
        type: file.type || 'text/plain',
        lastModified: file.lastModified
      });
    } catch (err) {
      setError('Failed to read file');
      console.error('File read error:', err);
    }
  }, [onFileUpload]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`
            relative border-2 border-dashed rounded-lg p-12 text-center
            transition-all duration-200 cursor-pointer
            ${isDragging
              ? 'border-blue-500 bg-blue-50'
              : 'border-neutral-300 hover:border-neutral-400'
            }
            ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <input
            type="file"
            accept=".md,.txt,.markdown"
            onChange={handleFileInput}
            disabled={isProcessing}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />

          <div className="pointer-events-none">
            <svg
              className="mx-auto h-12 w-12 text-neutral-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M24 14v16m-8-8h16m12 8A20 20 0 114 24a20 20 0 0140 0z"
              />
            </svg>

            <p className="mt-4 text-lg font-medium text-neutral-950">
              {isProcessing ? 'Processing...' : 'Drop your README file here'}
            </p>
            <p className="mt-2 text-sm text-neutral-600">
              or click to browse
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              Supports .md, .txt, .markdown (max 1MB)
            </p>
          </div>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg"
          >
            <p className="text-sm text-red-600">{error}</p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}