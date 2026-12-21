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

export function ProjectCard({ project }: { project: ProjectSummary }) {
  const thumb = project.coverImage;

  return (
    <Link
      to={`/projects/${project.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand-500/40 hover:shadow-lg"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-950">
        {thumb ? (
          <img
            src={mediaUrl(thumb.thumbUrl)}
            width={thumb.thumbWidth}
            height={thumb.thumbHeight}
            alt={thumb.altText ?? project.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-900 to-brand-950 text-xs font-medium tracking-widest text-brand-300 uppercase">
            {CATEGORY_LABELS[project.category]}
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-brand-950/85 px-2.5 py-1 text-[11px] font-semibold text-brand-300 backdrop-blur-sm">
            {CATEGORY_LABELS[project.category]}
          </span>
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-stone-800 backdrop-blur-sm">
            {STATUS_LABELS[project.status]}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-semibold text-stone-900 transition group-hover:text-brand-800">
            {project.title}
          </h3>
          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-stone-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-700" />
        </div>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-stone-600">
          {project.summary}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-stone-100 pt-4 text-xs text-stone-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-brand-700" />
            {project.location}
          </span>
          {project.areaLabel && (
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="h-3.5 w-3.5 text-brand-700" />
              {project.areaLabel}
            </span>
          )}
          {project.completionYear && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-brand-700" />
              {project.completionYear}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
