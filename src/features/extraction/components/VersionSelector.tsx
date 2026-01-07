'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { VersionSummary } from '../types';

interface VersionSelectorProps {
  projectId: string;
  currentVersion: number;
  onVersionChange: (versionNumber: number, versionData: VersionSummary) => void;
}

export function VersionSelector({
  projectId,
  currentVersion,
  onVersionChange
}: VersionSelectorProps) {
  const [versions, setVersions] = useState<VersionSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  // Fetch versions on mount or when projectId changes
  useEffect(() => {
    async function fetchVersions() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/versions/${projectId}`);
        const data = await response.json();

        if (!data.success) {
          throw new Error(data.error || 'Failed to fetch versions');
        }

        setVersions(data.versions || []);
      } catch (err) {
        console.error('[VersionSelector] Error fetching versions:', err);
        setError(err instanceof Error ? err.message : 'Failed to load versions');
      } finally {
        setIsLoading(false);
      }
    }

    if (projectId) {
      fetchVersions();
    }
  }, [projectId]);

  // Handle version selection
  const handleSelect = (version: VersionSummary) => {
    setIsOpen(false);
    onVersionChange(version.version_number, version);
  };

  // Get current version data
  const currentVersionData = versions.find(v => v.version_number === currentVersion);

  // Loading state
  if (isLoading) {
    return (
      <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
        <div className="animate-pulse flex items-center gap-3">
          <div className="h-5 w-5 bg-neutral-300 rounded"></div>
          <div className="h-5 flex-1 bg-neutral-300 rounded"></div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4">
        <p className="text-sm text-red-900">
          {error}
        </p>
      </div>
    );
  }

  // No versions state
  if (versions.length === 0) {
    return null;
  }

  // Single version state (disabled dropdown)
  if (versions.length === 1) {
    return (
      <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
        <div className="flex items-center gap-3 text-sm text-neutral-600">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Only 1 version available</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Dropdown Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full rounded-lg border border-neutral-300 bg-white p-4 flex items-center justify-between hover:border-neutral-400 transition-colors"
      >
        <div className="flex items-center gap-3">
          <svg className="w-5 h-5 text-neutral-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="text-left">
            <div className="text-sm font-medium text-neutral-950">
              Version {currentVersion}
            </div>
            {currentVersionData && (
              <div className="text-xs text-neutral-500">
                {new Date(currentVersionData.created_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })} • {currentVersionData.data.metadata.cached ? '$0.00' : `$${currentVersionData.data.metadata.api_cost_usd.toFixed(4)}`}
              </div>
            )}
          </div>
        </div>
        <svg
          className={`w-5 h-5 text-neutral-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
            />

            {/* Dropdown List */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full left-0 right-0 mt-2 z-20 rounded-lg border border-neutral-300 bg-white shadow-lg overflow-hidden"
            >
              <div className="max-h-80 overflow-y-auto">
                {versions.map((version) => {
                  const isSelected = version.version_number === currentVersion;
                  const versionDate = new Date(version.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit'
                  });
                  const versionCost = version.data.metadata.cached
                    ? 'Cached'
                    : `$${version.data.metadata.api_cost_usd.toFixed(4)}`;

                  return (
                    <button
                      key={version.id}
                      onClick={() => handleSelect(version)}
                      className={`w-full px-4 py-3 flex items-center justify-between hover:bg-neutral-50 transition-colors ${
                        isSelected ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex-1 text-left">
                        <div className={`text-sm font-medium ${
                          isSelected ? 'text-blue-900' : 'text-neutral-950'
                        }`}>
                          Version {version.version_number}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {versionDate} • {versionCost}
                        </div>
                      </div>
                      {isSelected && (
                        <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
