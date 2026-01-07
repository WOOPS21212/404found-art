import Link from 'next/link';
import { FadeIn } from '@/components/FadeIn';

interface ProjectsEmptyStateProps {
  searchQuery?: string;
}

export function ProjectsEmptyState({ searchQuery }: ProjectsEmptyStateProps) {
  if (searchQuery) {
    return (
      <FadeIn>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 text-6xl">🔍</div>
          <h3 className="mt-4 text-xl font-semibold text-neutral-950">
            No projects found
          </h3>
          <p className="mt-2 text-sm text-neutral-600">
            No projects match &quot;{searchQuery}&quot;. Try a different search term.
          </p>
        </div>
      </FadeIn>
    );
  }

  return (
    <FadeIn>
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 text-6xl">📂</div>
        <h3 className="mt-4 text-xl font-semibold text-neutral-950">
          No projects yet
        </h3>
        <p className="mt-2 max-w-md text-sm text-neutral-600">
          Upload your first README to get started with AI-powered extraction and
          insights
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
        >
          Upload README
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </FadeIn>
  );
}
