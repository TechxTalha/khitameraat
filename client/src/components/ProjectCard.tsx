import { ArrowUpRight, Calendar, MapPin, Maximize2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { mediaUrl } from '../lib/api';
import type { ProjectSummary } from '../lib/types';

const STATUS_LABELS: Record<ProjectSummary['status'], string> = {
  COMPLETED: 'Completed',
  IN_PROGRESS: 'In Progress',
  UPCOMING: 'Upcoming',
};

const CATEGORY_LABELS: Record<ProjectSummary['category'], string> = {
  RESIDENTIAL: 'Residential',
  COMMERCIAL: 'Commercial',
  RENOVATION: 'Renovation',
  DESIGN: 'Design',
};

interface ProjectCardProps {
  project: ProjectSummary;
  featuredLayout?: boolean;
}

export function ProjectCard({ project, featuredLayout = false }: ProjectCardProps) {
  const thumb = project.coverImage;

  return (
    <Link
      to={`/projects/${project.slug}`}
      className={`group flex flex-col overflow-hidden rounded-3xl border border-sand-border bg-white transition duration-500 hover:-translate-y-1 hover:border-brand-700/40 hover:shadow-xl ${
        featuredLayout ? 'lg:grid lg:grid-cols-12' : ''
      }`}
    >
      <div
        className={`relative w-full overflow-hidden bg-travertine ${
          featuredLayout
            ? 'aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[420px]'
            : 'aspect-[16/11]'
        }`}
      >
        {thumb ? (
          <img
            src={mediaUrl(thumb.thumbUrl)}
            width={thumb.thumbWidth}
            height={thumb.thumbHeight}
            alt={thumb.altText ?? project.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-travertine text-xs font-semibold tracking-widest text-stone-500 uppercase">
            {CATEGORY_LABELS[project.category]}
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        <div className="absolute top-5 left-5 flex flex-wrap gap-2">
          <span className="rounded-full bg-brand-50/95 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-stone-800 uppercase shadow-sm backdrop-blur-sm">
            {CATEGORY_LABELS[project.category]}
          </span>
          <span
            className={`rounded-full px-3.5 py-1 text-[11px] font-semibold tracking-wider uppercase shadow-sm backdrop-blur-sm ${
              project.status === 'COMPLETED'
                ? 'bg-brand-700 text-white'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            {STATUS_LABELS[project.status]}
          </span>
        </div>

        <div className="absolute right-5 bottom-5 inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-50/95 text-stone-900 shadow-md transition duration-300 group-hover:scale-105 group-hover:bg-brand-700 group-hover:text-white">
          <ArrowUpRight className="h-4 w-4 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>

      <div
        className={`flex flex-1 flex-col justify-between p-7 sm:p-8 ${
          featuredLayout ? 'lg:col-span-5 lg:p-11' : ''
        }`}
      >
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-brand-700 uppercase">
            {CATEGORY_LABELS[project.category]} Commission
          </p>
          <h3
            className={`mt-2.5 font-display font-semibold tracking-tight text-stone-900 transition group-hover:text-brand-800 ${
              featuredLayout ? 'text-3xl leading-[1.12] sm:text-4xl' : 'text-2xl leading-snug'
            }`}
          >
            {project.title}
          </h3>
          <p
            className={`mt-4 text-sm leading-relaxed text-stone-600 ${
              featuredLayout ? 'line-clamp-4 sm:text-[15px]' : 'line-clamp-2'
            }`}
          >
            {project.summary}
          </p>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-stone-200/80 pt-5 text-xs font-medium text-stone-600">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-brand-700" />
            {project.location}
          </span>
          {project.areaLabel && (
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="h-3.5 w-3.5 text-brand-700" />
              {project.areaLabel}
            </span>
          )}
          {project.completionYear && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-brand-700" />
              {project.completionYear}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
