import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  UserCheck,
} from 'lucide-react';
import { FEATURED_PROJECTS, getFeaturedProject } from '@/data/projects';
import { StatusBadge } from '@/components/ProjectCard';
import { ChallengeCallout } from '@/components/ChallengeCallout';
import { PcosMetricsTable } from '@/components/PcosMetricsTable';
import { DiagramViewer } from '@/components/DiagramViewer';
import { DealershipPlaceholderPanel } from '@/components/DealershipPlaceholderPanel';

export function generateStaticParams() {
  return FEATURED_PROJECTS.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getFeaturedProject(slug);
  if (!project) {
    return { title: 'Project Not Found' };
  }
  return {
    title: project.shortTitle,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const projectIndex = FEATURED_PROJECTS.findIndex((p) => p.slug === slug);

  if (projectIndex === -1) {
    notFound();
  }

  const project = FEATURED_PROJECTS[projectIndex];
  const prevProject =
    projectIndex > 0 ? FEATURED_PROJECTS[projectIndex - 1] : null;
  const nextProject =
    projectIndex < FEATURED_PROJECTS.length - 1
      ? FEATURED_PROJECTS[projectIndex + 1]
      : null;

  return (
    <article className="mx-auto max-w-5xl px-6 py-10 sm:py-14 space-y-12">
      {/* EDIT [Project Overview (/projects/[slug])]: Shared template for all featured projects. Per-project copy lives in FEATURED_PROJECTS inside src/data/projects.ts; static section labels live below. */}
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/projects"
          className="no-print inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-accent"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Projects</span>
        </Link>
      </div>

      {/* Header */}
      <header className="space-y-5 border-b border-border pb-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
            Project Overview - {project.contextTag}
          </span>
          <StatusBadge status={project.status} />
          <span className="text-xs font-medium text-muted">{project.period}</span>
        </div>

        <h1 className="neon-heading text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          {project.title}
        </h1>

        <p className="text-lg font-medium text-zinc-300">{project.subtitle}</p>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-lg bg-surface-elevated px-2.5 py-1 text-xs font-semibold text-zinc-200 ring-1 ring-border"
            >
              {tag}
            </span>
          ))}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/40 bg-accent-soft px-4 py-2 text-xs font-semibold text-accent transition-colors hover:bg-purple-500/25"
              >
                <span>{project.liveDemoLabel ?? 'Live Dashboard'}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {project.secondaryDemoUrl && (
              <a
                href={project.secondaryDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent-strong px-4 py-2 text-xs font-semibold text-white btn-neon hover:bg-purple-400"
              >
                <span>{project.secondaryDemoLabel ?? 'Live Demo'}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {project.relatedBlogSlug && (
              <Link
                href={`/blog/${project.relatedBlogSlug}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/40 bg-accent-soft px-4 py-2 text-xs font-semibold text-accent transition-colors hover:bg-purple-500/25"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>{project.relatedBlogTitle ?? 'Read Devlog'}</span>
              </Link>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent-strong px-4 py-2 text-xs font-semibold text-white btn-neon hover:bg-purple-400"
              >
                <span>View GitHub Repository</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Key Metrics Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {project.metrics.map((metric) => (
          <div
            key={metric.label}
            className="print-break-avoid rounded-2xl border border-border bg-surface p-4"
          >
            <div className="text-xs font-semibold uppercase tracking-wide text-muted">
              {metric.label}
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-accent">
              {metric.value}
            </div>
            {metric.detail && (
              <div className="mt-1 text-xs leading-snug text-zinc-400">
                {metric.detail}
              </div>
            )}
          </div>
        ))}
      </section>

      {/* EDIT [Project Overview (/projects/[slug]) — Section Headings]: Shared headings for Overview, Why It Matters, Technical Artifacts, Process, Challenges, & Contributions */}
      {/* Overview & Why It Matters */}
      <section className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 rounded-2xl border border-border bg-surface p-6">
          <h2 className="text-lg font-bold text-foreground">
            Overview &amp; Problem Context
          </h2>
          <p className="mt-3 text-base leading-relaxed text-zinc-300">
            {project.overview}
          </p>
        </div>

        <div className="rounded-2xl border border-purple-500/30 bg-accent-soft p-6">
          <h2 className="text-sm font-bold uppercase tracking-wide text-accent">
            Why It Matters
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-zinc-200">
            {project.audienceTakeaway}
          </p>
        </div>
      </section>

      {/* Project-Specific Interactive Visuals */}
      <section className="space-y-4">
        <h2 className="neon-heading text-2xl font-bold tracking-tight">
          Technical Artifacts &amp; Results
        </h2>
        {project.slug === 'pcos-diagnostic-dashboard' && <PcosMetricsTable />}
        {project.slug === 'sim-gpu' && <DiagramViewer />}
        {project.slug === 'dealership-workflow-automation' && (
          <DealershipPlaceholderPanel />
        )}
      </section>

      {/* Process & Technical Details */}
      <section className="space-y-5">
        <h2 className="neon-heading text-2xl font-bold tracking-tight">
          Process &amp; Technical Execution
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {project.processSteps.map((step) => (
            <div
              key={step.phase}
              className={`print-break-avoid rounded-2xl border p-5 ${
                step.isPlaceholder
                  ? 'border-dashed border-amber-500/50 bg-amber-950/15'
                  : 'border-border bg-surface'
              }`}
            >
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                {step.phase}
              </span>
              <h3 className="mt-1.5 text-base font-bold text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Implementation Challenges & Solutions */}
      <section className="space-y-5">
        <div>
          <h2 className="neon-heading text-2xl font-bold tracking-tight">
            Implementation Challenges &amp; Solutions
          </h2>
          <p className="mt-1 text-sm text-muted">
            Key technical trade-offs, debugging decisions, and constraints navigated while building.
          </p>
        </div>

        <div className="space-y-4">
          {project.challenges.map((item, idx) => (
            <ChallengeCallout key={idx} item={item} index={idx} />
          ))}
        </div>
      </section>

      {/* Personal Contributions & Skills Demonstrated */}
      <section className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 rounded-2xl border border-border bg-surface p-6">
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-accent" />
            <h2 className="text-lg font-bold text-foreground">
              My Contributions
            </h2>
          </div>

          <ul className="mt-4 space-y-3">
            {project.contributions.items.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-[15px] leading-relaxed text-zinc-300"
              >
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-accent" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {project.contributions.placeholderNote && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-dashed border-amber-500/50 bg-amber-950/20 p-3.5 text-xs leading-relaxed text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p>{project.contributions.placeholderNote}</p>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6">
          <h2 className="text-lg font-bold text-foreground">
            Competencies Demonstrated
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {project.skillsDemonstrated.map((skill) => (
              <span
                key={skill}
                className="rounded-lg bg-accent-soft px-3 py-1.5 text-xs font-semibold text-purple-200 ring-1 ring-purple-400/25"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Project Navigation Footer */}
      <nav className="no-print flex flex-col gap-3 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
        {prevProject ? (
          <Link
            href={`/projects/${prevProject.slug}`}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-purple-400/50 hover:bg-surface-elevated"
          >
            <ArrowLeft className="h-4 w-4 text-muted" />
            <span>Prev: {prevProject.shortTitle}</span>
          </Link>
        ) : (
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-purple-400/50 hover:bg-surface-elevated"
          >
            <ArrowLeft className="h-4 w-4 text-muted" />
            <span>All Projects</span>
          </Link>
        )}

        {nextProject ? (
          <Link
            href={`/projects/${nextProject.slug}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-strong px-5 py-3 text-sm font-semibold text-white btn-neon hover:bg-purple-400"
          >
            <span>Next: {nextProject.shortTitle}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <Link
            href="/projects"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-strong px-5 py-3 text-sm font-semibold text-white btn-neon hover:bg-purple-400"
          >
            <span>Back to All Projects</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </nav>
    </article>
  );
}
