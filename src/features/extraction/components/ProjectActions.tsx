'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface ProjectActionsProps {
  projectId: string;
  projectTitle?: string;
}

export function ProjectActions({ projectId, projectTitle }: ProjectActionsProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = async () => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete project');
      }

      // Refresh the page to show updated list
      router.refresh();
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('Failed to delete project. Please try again.');
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
      setIsOpen(false);
    }
  };

  const handleReprocess = async () => {
    try {
      // Get the README content and trigger reprocessing
      const response = await fetch(`/api/projects/${projectId}/reprocess`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to reprocess project');
      }

      // Redirect to the main page to show the reprocessing
      router.push('/');
    } catch (error) {
      console.error('Error reprocessing project:', error);
      alert('Failed to reprocess project. Please try again.');
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950"
        aria-label="Project actions"
      >
        <svg
          className="h-5 w-5"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
        </svg>
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => {
              setIsOpen(false);
              setShowDeleteConfirm(false);
            }}
          />

          {/* Dropdown menu */}
          <div className="absolute right-0 z-20 mt-2 w-56 origin-top-right rounded-xl border border-neutral-200 bg-white py-1 shadow-lg">
            <Link
              href={`/projects/${projectId}`}
              className="block px-4 py-2.5 text-sm text-neutral-700 transition hover:bg-neutral-50"
              onClick={() => setIsOpen(false)}
            >
              View Details
            </Link>
            <Link
              href={`/projects/${projectId}#versions`}
              className="block px-4 py-2.5 text-sm text-neutral-700 transition hover:bg-neutral-50"
              onClick={() => setIsOpen(false)}
            >
              Version History
            </Link>
            <button
              onClick={() => {
                handleReprocess();
                setIsOpen(false);
              }}
              className="block w-full px-4 py-2.5 text-left text-sm text-neutral-700 transition hover:bg-neutral-50"
            >
              Re-process README
            </button>
            <div className="my-1 border-t border-neutral-200" />
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className={`block w-full px-4 py-2.5 text-left text-sm transition ${
                showDeleteConfirm
                  ? 'bg-red-50 font-semibold text-red-700'
                  : 'text-red-600 hover:bg-red-50'
              } ${isDeleting ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              {isDeleting
                ? 'Deleting...'
                : showDeleteConfirm
                ? 'Click again to confirm'
                : 'Delete Project'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
