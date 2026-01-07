import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { Container } from '@/components/Container';
import { FadeIn } from '@/components/FadeIn';
import { Border } from '@/components/Border';
import { getServerClient } from '@/lib/supabase/client';

interface Project {
  id: string;
  title: string;
  slug: string;
  latestExtraction?: {
    basics: {
      title: string;
      oneLiner?: string;
      about?: string;
      techStack?: string[];
      features?: string[];
      status?: string;
    };
    insights: {
      uniqueValue?: string;
      targetAudience?: string;
      useCases?: string[];
    };
  };
}

async function getPublishedProject(slug: string): Promise<Project | null> {
  const supabase = getServerClient();

  // Get project by slug - only published projects
  const { data: projects } = await supabase
    .from('projects')
    .select('id, data')
    .eq('data->>slug', slug)
    .eq('data->>status', 'published')
    .limit(1);

  if (!projects || projects.length === 0) {
    return null;
  }

  const project = projects[0];

  // Get latest extraction
  const { data: latestExtraction } = await supabase
    .from('extraction_history')
    .select('data')
    .eq('project_id', (project as any).id)
    .order('version_number', { ascending: false })
    .limit(1)
    .single();

  const projectData = (project as any).data;
  const extractionData = (latestExtraction as any)?.data;

  return {
    id: (project as any).id,
    title: projectData.title,
    slug: projectData.slug,
    latestExtraction: extractionData
      ? {
          basics: extractionData.extraction.basics,
          insights: extractionData.extraction.insights,
        }
      : undefined,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProject(slug);

  if (!project) {
    return {
      title: 'Project Not Found',
    };
  }

  return {
    title: project.latestExtraction?.basics.title || project.title,
    description:
      project.latestExtraction?.basics.oneLiner ||
      project.latestExtraction?.basics.about,
  };
}

export default async function PublicProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublishedProject(slug);

  if (!project || !project.latestExtraction) {
    notFound();
  }

  const { basics, insights } = project.latestExtraction;

  return (
    <Container className="mt-24 sm:mt-32 lg:mt-40">
      <FadeIn>
        {/* Project Header */}
        <div className="max-w-3xl">
          <h1 className="font-display text-4xl font-bold tracking-tight text-neutral-950 sm:text-5xl">
            {basics.title}
          </h1>
          {basics.oneLiner && (
            <p className="mt-6 text-xl text-neutral-600">{basics.oneLiner}</p>
          )}
        </div>
      </FadeIn>

      {/* About Section */}
      {basics.about && (
        <FadeIn>
          <Border className="mt-16 pt-16">
            <h2 className="font-display text-2xl font-semibold text-neutral-950">
              About
            </h2>
            <div className="mt-6 text-base text-neutral-600 prose prose-neutral max-w-none">
              <p>{basics.about}</p>
            </div>
          </Border>
        </FadeIn>
      )}

      {/* Tech Stack */}
      {basics.techStack && basics.techStack.length > 0 && (
        <FadeIn>
          <Border className="mt-16 pt-16">
            <h2 className="font-display text-2xl font-semibold text-neutral-950">
              Tech Stack
            </h2>
            <div className="mt-6 flex flex-wrap gap-2">
              {basics.techStack.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center rounded-full bg-neutral-100 px-4 py-1.5 text-sm font-medium text-neutral-700"
                >
                  {tech}
                </span>
              ))}
            </div>
          </Border>
        </FadeIn>
      )}

      {/* Features */}
      {basics.features && basics.features.length > 0 && (
        <FadeIn>
          <Border className="mt-16 pt-16">
            <h2 className="font-display text-2xl font-semibold text-neutral-950">
              Features
            </h2>
            <ul className="mt-6 space-y-3 text-base text-neutral-600">
              {basics.features.map((feature, index) => (
                <li key={index} className="flex gap-3">
                  <span className="text-neutral-400">•</span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </Border>
        </FadeIn>
      )}

      {/* Unique Value */}
      {insights.uniqueValue && (
        <FadeIn>
          <Border className="mt-16 pt-16">
            <h2 className="font-display text-2xl font-semibold text-neutral-950">
              What Makes This Unique
            </h2>
            <p className="mt-6 text-base text-neutral-600">
              {insights.uniqueValue}
            </p>
          </Border>
        </FadeIn>
      )}

      {/* Use Cases */}
      {insights.useCases && insights.useCases.length > 0 && (
        <FadeIn>
          <Border className="mt-16 pt-16">
            <h2 className="font-display text-2xl font-semibold text-neutral-950">
              Use Cases
            </h2>
            <ul className="mt-6 space-y-3 text-base text-neutral-600">
              {insights.useCases.map((useCase, index) => (
                <li key={index} className="flex gap-3">
                  <span className="text-neutral-400">•</span>
                  <span>{useCase}</span>
                </li>
              ))}
            </ul>
          </Border>
        </FadeIn>
      )}

      {/* Status Badge (if exists) */}
      {basics.status && (
        <FadeIn>
          <div className="mt-16">
            <span className="inline-flex items-center rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-700">
              Status: {basics.status}
            </span>
          </div>
        </FadeIn>
      )}
    </Container>
  );
}
