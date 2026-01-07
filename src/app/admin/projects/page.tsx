import { Container } from '@/components/Container';
import { FadeIn } from '@/components/FadeIn';
import { ProjectsGrid } from '@/features/extraction/components/ProjectsGrid';
import { ProjectsEmptyState } from '@/features/extraction/components/ProjectsEmptyState';
import { getAllProjects } from '@/features/extraction/services/database';

export const metadata = {
  title: 'Projects - Admin',
  description: 'Manage your portfolio projects',
};

export default async function AdminProjectsPage() {
  const projects = await getAllProjects();

  return (
    <Container className="mt-24 sm:mt-32 lg:mt-40">
      <FadeIn>
        <div className="max-w-7xl">
          <h1 className="font-display text-4xl font-bold tracking-tight text-neutral-950 sm:text-5xl">
            Projects
          </h1>
          <p className="mt-6 text-xl text-neutral-600">
            Manage your portfolio projects, toggle publishing status, and view details.
          </p>
        </div>
      </FadeIn>

      <div className="mt-16">
        {projects.length === 0 ? (
          <ProjectsEmptyState />
        ) : (
          <ProjectsGrid projects={projects} />
        )}
      </div>
    </Container>
  );
}
