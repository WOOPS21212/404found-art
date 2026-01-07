import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Container } from '@/components/Container';
import { FadeIn } from '@/components/FadeIn';
import { Step1Results } from '@/features/extraction/components/Step1Results';
import { Step2Insights } from '@/features/extraction/components/Step2Insights';
import { getProjectById } from '@/features/extraction/services/database';

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    notFound();
  }

  return (
    <Container className="mt-24 sm:mt-32 lg:mt-40">
      {/* Breadcrumbs */}
      <FadeIn>
        <nav className="mb-8 flex items-center gap-2 text-sm text-neutral-600">
          <Link
            href="/projects"
            className="transition hover:text-neutral-950"
          >
            All Projects
          </Link>
          <span>/</span>
          <span className="text-neutral-950">{project.title}</span>
        </nav>
      </FadeIn>

      {/* Project Header */}
      <FadeIn>
        <div className="max-w-3xl">
          <h1 className="font-display text-4xl font-bold tracking-tight text-neutral-950 sm:text-5xl">
            {project.title}
          </h1>
          {project.latestExtraction && (
            <p className="mt-4 text-lg text-neutral-600">
              {project.latestExtraction.basics.oneLiner}
            </p>
          )}
        </div>
      </FadeIn>

      {/* TODO: Add version history navigation */}

      {/* Extraction Results */}
      {project.latestExtraction ? (
        <div className="mt-12 space-y-12">
          <Step1Results data={project.latestExtraction.basics} />
          <Step2Insights data={project.latestExtraction.insights} />
        </div>
      ) : (
        <FadeIn>
          <div className="mt-12 rounded-2xl border border-neutral-200 bg-neutral-50 p-8 text-center">
            <p className="text-neutral-600">
              No extraction data available for this project.
            </p>
            <Link
              href="/"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              Process README
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </FadeIn>
      )}

      {/* Back to Projects */}
      <div className="mt-16 border-t border-neutral-200 pt-8">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm text-neutral-600 transition hover:text-neutral-950"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M15 19l-7-7 7-7" />
          </svg>
          Back to all projects
        </Link>
      </div>
    </Container>
  );
}
