import Link from 'next/link';
import { FadeIn } from '@/components/FadeIn';
import { ProjectActions } from './ProjectActions';
import { PublishToggle } from './PublishToggle';
import type { ProjectSummary } from '../types';

interface ProjectCardProps {
  project: ProjectSummary;
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'just now';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''} ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) {
    return `${diffInDays} day${diffInDays !== 1 ? 's' : ''} ago`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `${diffInMonths} month${diffInMonths !== 1 ? 's' : ''} ago`;
  }

  const diffInYears = Math.floor(diffInMonths / 12);
  return `${diffInYears} year${diffInYears !== 1 ? 's' : ''} ago`;
}

function StatusBadge({ cached }: { cached: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`h-2 w-2 rounded-full ${
          cached ? 'bg-green-500' : 'bg-orange-500'
        }`}
        title={cached ? 'Cached extraction' : 'Needs reprocessing'}
      />
    </div>
  );
}

function TechBadge({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-800">
      {name}
    </span>
  );
}

export function ProjectCard({ project }: ProjectCardProps) {
  const displayDescription = project.oneLiner || project.about || 'No description available';
  const displayTechStack = project.techStack.slice(0, 4);
  const remainingTech = project.techStack.length - 4;

  return (
    <FadeIn>
      <div className="group relative flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition-all hover:border-neutral-300 hover:shadow-md">
        {/* Status indicator */}
        <div className="absolute right-4 top-4">
          <StatusBadge cached={project.cached} />
        </div>

        {/* Content */}
        <Link href={`/admin/projects/${project.id}`} className="flex-1">
          <h3 className="font-display text-xl font-semibold text-neutral-950 transition group-hover:text-blue-600">
            {project.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm text-neutral-600">
            {displayDescription}
          </p>
        </Link>

        {/* Tech stack preview */}
        {displayTechStack.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {displayTechStack.map((tech) => (
              <TechBadge key={tech} name={tech} />
            ))}
            {remainingTech > 0 && (
              <span className="inline-flex items-center text-xs text-neutral-500">
                +{remainingTech} more
              </span>
            )}
          </div>
        )}

        {/* Footer with date, publish toggle, and actions */}
        <div className="mt-6 flex items-center justify-between border-t border-neutral-100 pt-4">
          <time className="text-xs text-neutral-500" dateTime={project.updated_at}>
            Updated {formatRelativeTime(project.updated_at)}
          </time>

          <div className="flex items-center gap-2">
            <div onClick={(e) => e.stopPropagation()}>
              <PublishToggle projectId={project.id} initialStatus={project.status} />
            </div>
            <div onClick={(e) => e.stopPropagation()}>
              <ProjectActions projectId={project.id} projectTitle={project.title} />
            </div>
          </div>
        </div>
      </div>
    </FadeIn>
  );
}
