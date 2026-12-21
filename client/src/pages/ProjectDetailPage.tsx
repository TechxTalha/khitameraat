import { ArrowLeft, Calendar, ChevronLeft, ChevronRight, MapPin, Maximize2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageMeta } from '../components/PageMeta';
import { StatusNotice } from '../components/StatusNotice';
import { fetchProjectBySlug, mediaUrl } from '../lib/api';
import { useAsyncQuery } from '../lib/useAsyncQuery';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const { data: project, error, loading } = useAsyncQuery(
    `project:${slug ?? ''}`,
    (signal) => fetchProjectBySlug(slug ?? '', signal),
    Boolean(slug)
  );

  const gallery = project?.gallery ?? [];

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (lightboxIndex === null || gallery.length === 0) return;
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((idx) => (idx === null ? null : (idx + 1) % gallery.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((idx) => (idx === null ? null : (idx - 1 + gallery.length) % gallery.length));
      }
    },
    [lightboxIndex, gallery.length]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-3xl bg-stone-200" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <StatusNotice
          variant="error"
          title="Project Not Found"
          message={error ?? 'This project may have been unpublished or moved.'}
        />
        <div className="mt-6 text-center">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-800 hover:text-brand-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  const activeLightboxItem = lightboxIndex !== null ? gallery[lightboxIndex] : null;

  return (
    <div>
      <PageMeta
        title={project.title}
        description={project.summary}
        canonicalPath={`/projects/${project.slug}`}
      />

      <section className="bg-brand-950 py-14 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-brand-300 uppercase hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Projects
          </Link>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">{project.title}</h1>
          <p className="mt-4 max-w-3xl text-base text-stone-300">{project.summary}</p>

          <div className="mt-6 flex flex-wrap gap-4 text-sm text-stone-200">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-900 px-3.5 py-1.5">
              <MapPin className="h-4 w-4 text-brand-300" />
              {project.location}
            </span>
            {project.areaLabel && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-900 px-3.5 py-1.5">
                <Maximize2 className="h-4 w-4 text-brand-300" />
                {project.areaLabel}
              </span>
            )}
            {project.completionYear && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-900 px-3.5 py-1.5">
                <Calendar className="h-4 w-4 text-brand-300" />
                {project.completionYear}
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {project.coverImage && (
          <div className="overflow-hidden rounded-3xl border border-stone-200 bg-stone-100 shadow-sm">
            <img
              src={mediaUrl(project.coverImage.url)}
              width={project.coverImage.width}
              height={project.coverImage.height}
              alt={project.coverImage.altText ?? project.title}
              className="max-h-[540px] w-full object-cover"
            />
          </div>
        )}

        {project.description && (
          <div className="mt-10 rounded-2xl border border-stone-200 bg-white p-7 shadow-sm sm:p-9">
            <h2 className="font-display text-xl font-semibold text-stone-900">Project Overview</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-stone-700 sm:text-base">
              {project.description}
            </p>
          </div>
        )}

        {gallery.length > 0 && (
          <div className="mt-12">
            <h2 className="font-display text-2xl font-bold text-stone-900">Project Gallery</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 text-left focus:outline-none focus:ring-2 focus:ring-brand-700"
                >
                  <img
                    src={mediaUrl(item.media.thumbUrl)}
                    width={item.media.thumbWidth}
                    height={item.media.thumbHeight}
                    alt={item.caption ?? item.media.altText ?? `${project.title} photo ${idx + 1}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  {item.caption && (
                    <span className="block bg-white px-4 py-2.5 text-xs font-medium text-stone-700">
                      {item.caption}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image viewer"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close image viewer"
            className="absolute top-4 right-4 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>

          {gallery.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((idx) =>
                  idx === null ? null : (idx - 1 + gallery.length) % gallery.length
                )
              }
              aria-label="Previous image"
              className="absolute left-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          <div className="max-h-[85vh] max-w-5xl text-center">
            <img
              src={mediaUrl(activeLightboxItem.media.url)}
              width={activeLightboxItem.media.width}
              height={activeLightboxItem.media.height}
              alt={activeLightboxItem.caption ?? activeLightboxItem.media.altText ?? project.title}
              className="mx-auto max-h-[78vh] w-auto rounded-xl object-contain"
            />
            {activeLightboxItem.caption && (
              <p className="mt-3 text-sm text-stone-200">{activeLightboxItem.caption}</p>
            )}
          </div>

          {gallery.length > 1 && (
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((idx) => (idx === null ? null : (idx + 1) % gallery.length))
              }
              aria-label="Next image"
              className="absolute right-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
