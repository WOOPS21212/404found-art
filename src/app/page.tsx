import Link from 'next/link';
import { Container } from '@/components/Container';
import { FadeIn, FadeInStagger } from '@/components/FadeIn';
import { Border } from '@/components/Border';
import { getServerClient } from '@/lib/supabase/client';

interface PublicProject {
  id: string;
  title: string;
  slug: string;
  oneLiner?: string;
  techStack: string[];
  updated_at: string;
}

async function getPublishedProjects(): Promise<PublicProject[]> {
  const supabase = getServerClient();

  const { data } = await supabase
    .from('projects')
    .select('id, data, created_at, updated_at')
    .eq('data->>status', 'published')
    .order('updated_at', { ascending: false })
    .limit(6); // Show top 6 projects on homepage

  if (!data) return [];

  // Get latest extraction for each project
  return Promise.all(
    data.map(async (project: any) => {
      const { data: latestExtraction } = await supabase
        .from('extraction_history')
        .select('data')
        .eq('project_id', project.id)
        .order('version_number', { ascending: false })
        .limit(1)
        .single();

      const projectData = project.data;
      const extractionData = (latestExtraction as any)?.data;

      return {
        id: project.id,
        title: projectData.title,
        slug: projectData.slug,
        oneLiner: extractionData?.extraction.basics.oneLiner,
        techStack: extractionData?.extraction.basics.techStack?.slice(0, 3) || [],
        updated_at: project.updated_at,
      };
    })
  );
}

export const metadata = {
  title: 'Portfolio',
  description: 'Showcasing my creative and development projects',
};

export default async function HomePage() {
  const projects = await getPublishedProjects();

  return (
    <Container className="mt-24 sm:mt-32 lg:mt-40">
      {/* Hero Section */}
      <FadeIn>
        <div className="max-w-3xl">
          <h1 className="font-display text-5xl font-bold tracking-tight text-neutral-950 sm:text-6xl">
            Creative & Development Projects
          </h1>
          <p className="mt-6 text-xl text-neutral-600">
            A curated collection of my work spanning visual effects, motion design,
            and software development. Each project represents a unique challenge and
            creative solution.
          </p>
        </div>
      </FadeIn>

      {/* Featured Projects */}
      {projects.length === 0 ? (
        <FadeIn>
          <div className="mt-24 text-center">
            <p className="text-lg text-neutral-600">
              New projects coming soon. Check back later!
            </p>
          </div>
        </FadeIn>
      ) : (
        <>
          <FadeIn>
            <div className="mt-16 flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-neutral-950">
                Featured Projects
              </h2>
              <Link
                href="/projects"
                className="text-sm font-semibold text-neutral-950 transition hover:text-neutral-700"
              >
                View all projects →
              </Link>
            </div>
          </FadeIn>

          <FadeInStagger className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {projects.map((project) => (
              <FadeIn key={project.id}>
                <Border className="group p-8 hover:bg-neutral-50 transition-colors">
                  <Link href={`/projects/${project.slug}`}>
                    <h3 className="font-display text-2xl font-semibold text-neutral-950 group-hover:text-neutral-700 transition-colors">
                      {project.title}
                    </h3>
                    {project.oneLiner && (
                      <p className="mt-4 text-base text-neutral-600 line-clamp-2">
                        {project.oneLiner}
                      </p>
                    )}
                    {project.techStack.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {project.techStack.map((tech: string) => (
                          <span
                            key={tech}
                            className="inline-flex items-center rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.techStack.length === 3 && (
                          <span className="text-xs text-neutral-500">+more</span>
                        )}
                      </div>
                    )}
                    <div className="mt-6 text-sm font-semibold text-neutral-950 group-hover:text-neutral-700">
                      View Project →
                    </div>
                  </Link>
                </Border>
              </FadeIn>
            ))}
          </FadeInStagger>
        </>
      )}

      {/* CTA Section */}
      {projects.length > 0 && (
        <FadeIn>
          <Border className="mt-24 p-12 text-center">
            <h2 className="font-display text-3xl font-semibold text-neutral-950">
              Want to see more?
            </h2>
            <p className="mt-4 text-lg text-neutral-600">
              Explore all my projects and see the full range of work.
            </p>
            <Link
              href="/projects"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              View All Projects
              <span aria-hidden="true">→</span>
            </Link>
          </Border>
        </FadeIn>
      )}
    </Container>
  );
}
