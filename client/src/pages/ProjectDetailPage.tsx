import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
  Maximize2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeaderBackdrop } from '../components/PageHeaderBackdrop';
import { PageMeta } from '../components/PageMeta';
import { StatusNotice } from '../components/StatusNotice';
import { fetchProjectBySlug, mediaUrl } from '../lib/api';
import { ORGANIZATION_ID, SITE_ORIGIN, buildBreadcrumbJsonLd, toAbsoluteSeoUrl } from '../lib/seo';
import { useAsyncQuery } from '../lib/useAsyncQuery';

const STATUS_LABEL: Record<string, string> = {
  COMPLETED: 'Completed',
  IN_PROGRESS: 'In Progress',
  UPCOMING: 'Upcoming',
};

export function ProjectDetailPage() {
  const { slug = '' } = useParams();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const query = useAsyncQuery(
    `project-detail:${slug}`,
    (signal) => fetchProjectBySlug(slug, signal),
    Boolean(slug)
  );

  const project = query.data;
  const gallery = project?.gallery ?? [];

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % Math.max(1, gallery.length)));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + Math.max(1, gallery.length)) % Math.max(1, gallery.length)
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, gallery.length]);

  if (query.loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-[460px] animate-pulse rounded-3xl border border-sand-border bg-white" />
      </div>
    );
  }

  if (query.error || !project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <PageMeta
          title="Project Not Found"
          description="This architectural project dossier could not be found on khitameraat.com."
          canonicalPath={slug ? `/projects/${slug}` : '/projects'}
          noindex
        />
        <StatusNotice
          variant="error"
          title="Project not found"
          message={query.error ?? 'This architectural dossier could not be retrieved.'}
          onRetry={query.retry}
        />
        <div className="mt-6 text-center">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Portfolio
          </Link>
        </div>
      </div>
    );
  }

  const activePhoto = lightboxIdx !== null ? gallery[lightboxIdx] : null;
  const projectCoverUrl = project.coverImage
    ? mediaUrl(project.coverImage.url)
    : gallery[0]?.media
      ? mediaUrl(gallery[0].media.url)
      : undefined;

  return (
    <div className="bg-brand-50">
      <PageMeta
        title={project.title}
        description={project.summary}
        canonicalPath={`/projects/${project.slug}`}
        ogImage={projectCoverUrl}
        ogImageAlt={`${project.title}${project.location ? ` in ${project.location}` : ''} — KHI Tameraat`}
        ogType="article"
        jsonLd={[
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Projects', path: '/projects' },
            { name: project.title, path: `/projects/${project.slug}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'CreativeWork',
            name: project.title,
            description: project.summary,
            url: `${SITE_ORIGIN}/projects/${project.slug}`,
            ...(projectCoverUrl ? { image: toAbsoluteSeoUrl(projectCoverUrl) } : {}),
            ...(project.location
              ? { contentLocation: { '@type': 'Place', name: project.location } }
              : {}),
            ...(project.completionYear ? { dateCreated: String(project.completionYear) } : {}),
            creator: { '@id': ORGANIZATION_ID },
          },
        ]}
      />

      {/* Panoramic Hero Masthead */}
      <section className="relative overflow-hidden border-b border-sand-border bg-travertine py-14 sm:py-20">
        <PageHeaderBackdrop variant="project-detail" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase transition hover:text-brand-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Built Portfolio
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-brand-700 px-4 py-1 text-xs font-semibold tracking-wider text-white uppercase">
              {project.category}
            </span>
            <span className="rounded-full border border-stone-300 bg-white px-4 py-1 text-xs font-semibold tracking-wider text-stone-700 uppercase">
              {STATUS_LABEL[project.status] ?? project.status}
            </span>
          </div>

          <h1 className="mt-5 max-w-4xl font-display text-3xl leading-[1.08] font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.25rem]">
            {project.title}
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-stone-600 sm:text-lg">
            {project.summary}
          </p>
        </div>
      </section>

      {/* Main Content + Sticky Architectural Dossier */}
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-12 lg:col-span-8">
          {project.coverImage && (
            <button
              type="button"
              onClick={() => gallery.length > 0 && setLightboxIdx(0)}
              className="group relative block w-full overflow-hidden rounded-3xl border border-sand-border bg-white p-2.5 text-left shadow-xl"
            >
              <div className="overflow-hidden rounded-2xl">
                <img
                  src={mediaUrl(project.coverImage.url)}
                  width={project.coverImage.width}
                  height={project.coverImage.height}
                  alt={project.coverImage.altText ?? project.title}
                  className="max-h-[560px] w-full object-cover transition duration-700 group-hover:scale-[1.02]"
                />
              </div>
              {gallery.length > 0 && (
                <span className="absolute right-6 bottom-6 inline-flex items-center gap-2 rounded-full bg-brand-50/95 px-4 py-2 text-xs font-semibold text-stone-800 shadow-md backdrop-blur-sm">
                  <Expand className="h-3.5 w-3.5 text-brand-700" />
                  Inspect Fullscreen ({gallery.length} Photos)
                </span>
              )}
            </button>
          )}

          {project.description && (
            <div className="rounded-3xl border border-sand-border bg-white p-8 sm:p-10">
              <p className="text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase">
                Architectural Brief
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-stone-900">
                Design Concept &amp; Execution Scope
              </h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-stone-600 sm:text-base">
                {project.description}
              </p>
            </div>
          )}

          {gallery.length > 0 && (
            <div>
              <div className="mb-6 flex items-baseline justify-between border-b border-sand-border pb-4">
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase">
                    Visual Archive
                  </p>
                  <h2 className="mt-1 font-display text-3xl font-semibold text-stone-900">
                    Project Photographs ({gallery.length})
                  </h2>
                </div>
                <span className="text-xs font-medium text-stone-500">Select plate to enlarge</span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {gallery.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className={`group relative overflow-hidden rounded-2xl border border-sand-border bg-travertine text-left shadow-sm transition hover:border-brand-700/50 ${
                      idx % 5 === 0 ? 'aspect-[16/10] sm:col-span-2' : 'aspect-[16/11]'
                    }`}
                  >
                    <img
                      src={mediaUrl(item.media.thumbUrl)}
                      width={item.media.thumbWidth}
                      height={item.media.thumbHeight}
                      alt={item.caption ?? item.media.altText ?? `${project.title} photo ${idx + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/20" />
                    <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full bg-brand-50/95 px-3.5 py-1.5 text-xs font-semibold text-stone-800 opacity-0 shadow-sm transition group-hover:opacity-100">
                      <Expand className="h-3.5 w-3.5 text-brand-700" />
                      Plate {idx + 1}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Specification Sheet */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 space-y-6">
            <div className="rounded-3xl border border-sand-border bg-white p-8 shadow-sm">
              <p className="text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase">
                Commission Dossier
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-stone-900">
                Project Facts
              </h2>

              <dl className="mt-6 space-y-5 border-t border-stone-200/80 pt-6 text-sm">
                <div className="flex items-start justify-between gap-4">
                  <dt className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-stone-500">
                    <MapPin className="h-4 w-4 text-brand-700" />
                    Location
                  </dt>
                  <dd className="text-right font-semibold text-stone-900">{project.location}</dd>
                </div>

                {project.areaLabel && (
                  <div className="flex items-start justify-between gap-4 border-t border-stone-100 pt-4">
                    <dt className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-stone-500">
                      <Maximize2 className="h-4 w-4 text-brand-700" />
                      Plot Size
                    </dt>
                    <dd className="font-semibold text-stone-900">{project.areaLabel}</dd>
                  </div>
                )}

                {project.completionYear && (
                  <div className="flex items-start justify-between gap-4 border-t border-stone-100 pt-4">
                    <dt className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-stone-500">
                      <Calendar className="h-4 w-4 text-brand-700" />
                      Delivered
                    </dt>
                    <dd className="font-semibold text-stone-900">{project.completionYear}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="rounded-3xl bg-brand-950 p-8 text-white shadow-xl">
              <p className="text-xs font-semibold tracking-[0.2em] text-brand-400 uppercase">
                Build Similar
              </p>
              <h3 className="mt-2 font-display text-3xl font-semibold">
                Commission a comparable plot?
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-stone-300">
                Discuss structural engineering, grey-structure pricing, or full turnkey finishes
                directly with our Rawalpindi studio.
              </p>
              <Link
                to="/consultation"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3.5 text-xs font-semibold tracking-widest text-brand-950 uppercase transition hover:bg-brand-100"
              >
                Request Custom Proposal
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </aside>
      </section>

      {/* Lightbox Overlay */}
      {activePhoto && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close gallery"
            className="absolute top-5 right-5 rounded-full bg-white/15 p-3 text-white transition hover:bg-white hover:text-stone-900"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx - 1 + gallery.length) % gallery.length);
            }}
            aria-label="Previous photo"
            className="absolute left-4 rounded-full bg-white/15 p-3 text-white transition hover:bg-white hover:text-stone-900"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div
            className="flex max-h-[88vh] max-w-5xl flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={mediaUrl(activePhoto.media.url)}
              alt={activePhoto.caption ?? project.title}
              className="max-h-[80vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
            <p className="text-xs font-medium tracking-wider text-stone-300 uppercase">
              Plate {lightboxIdx + 1} of {gallery.length}
              {activePhoto.caption ? ` · ${activePhoto.caption}` : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx + 1) % gallery.length);
            }}
            aria-label="Next photo"
            className="absolute right-4 rounded-full bg-white/15 p-3 text-white transition hover:bg-white hover:text-stone-900"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
}
