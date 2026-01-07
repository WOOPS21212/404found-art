'use client';

import { useState, useMemo } from 'react';
import { ProjectCard } from './ProjectCard';
import { ProjectSearchBar } from './ProjectSearchBar';
import { ProjectsEmptyState } from './ProjectsEmptyState';
import type { ProjectSummary } from '../types';

interface ProjectsGridProps {
  projects: ProjectSummary[];
}

type SortOption = 'newest' | 'oldest' | 'alpha';

export function ProjectsGrid({ projects }: ProjectsGridProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const filteredAndSortedProjects = useMemo(() => {
    // Filter by search query
    let filtered = projects;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = projects.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.oneLiner?.toLowerCase().includes(query) ||
          p.about?.toLowerCase().includes(query) ||
          p.techStack.some((tech) => tech.toLowerCase().includes(query))
      );
    }

    // Sort
    const sorted = [...filtered];
    switch (sortBy) {
      case 'newest':
        sorted.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
        break;
      case 'oldest':
        sorted.sort((a, b) => new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime());
        break;
      case 'alpha':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return sorted;
  }, [projects, searchQuery, sortBy]);

  // Show empty state if no projects at all
  if (projects.length === 0) {
    return <ProjectsEmptyState />;
  }

  return (
    <div>
      {/* Search and Sort Controls */}
      <div className="mb-8">
        <ProjectSearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          totalCount={projects.length}
          filteredCount={filteredAndSortedProjects.length}
        />

        {/* Sort Controls */}
        <div className="mt-4 flex items-center gap-2">
          <span className="text-sm text-neutral-600">Sort by:</span>
          <div className="flex gap-2">
            <button
              onClick={() => setSortBy('newest')}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                sortBy === 'newest'
                  ? 'bg-neutral-950 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              Newest
            </button>
            <button
              onClick={() => setSortBy('oldest')}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                sortBy === 'oldest'
                  ? 'bg-neutral-950 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              Oldest
            </button>
            <button
              onClick={() => setSortBy('alpha')}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                sortBy === 'alpha'
                  ? 'bg-neutral-950 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              Alphabetical
            </button>
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      {filteredAndSortedProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredAndSortedProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <ProjectsEmptyState searchQuery={searchQuery} />
      )}
    </div>
  );
}
