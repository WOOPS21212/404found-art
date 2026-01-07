'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface PublishToggleProps {
  projectId: string;
  initialStatus?: string;
}

export function PublishToggle({ projectId, initialStatus = 'draft' }: PublishToggleProps) {
  const [status, setStatus] = useState(initialStatus);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const isPublished = status === 'published';

  async function togglePublish() {
    setIsLoading(true);
    const newStatus = isPublished ? 'draft' : 'published';

    try {
      const response = await fetch(`/api/projects/${projectId}/publish`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      setStatus(newStatus);
      router.refresh();
    } catch (error) {
      console.error('Error toggling publish status:', error);
      // Revert optimistic update on error
      setStatus(status);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <button
      onClick={togglePublish}
      disabled={isLoading}
      className={`
        px-3 py-1.5 rounded-full text-xs font-medium transition-all
        disabled:opacity-50 disabled:cursor-not-allowed
        ${
          isPublished
            ? 'bg-green-100 text-green-700 hover:bg-green-200'
            : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
        }
      `}
      title={isPublished ? 'Click to unpublish' : 'Click to publish'}
    >
      {isLoading ? '...' : isPublished ? '✓ Published' : 'Draft'}
    </button>
  );
}
