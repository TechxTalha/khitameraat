import { Copy, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { deleteAdminMedia, listAdminMedia } from '../../lib/adminApi';
import { ApiError, mediaUrl } from '../../lib/api';
import { useAsyncQuery } from '../../lib/useAsyncQuery';
import { StatusNotice } from '../StatusNotice';
import {
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_ERROR_BANNER,
  ADMIN_SKELETON_CLASS,
  ADMIN_SUCCESS_BANNER,
} from './adminUi';
import { MediaUploadZone } from './MediaUploadZone';

function formatKb(bytes: number): string {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Storage cleanup utility for inspecting WebP assets and removing orphaned files. */
export function MediaManager() {
  const [page, setPage] = useState(0);
  const [unusedOnly, setUnusedOnly] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const { data, error, loading, retry } = useAsyncQuery(
    `admin:media:${unusedOnly ? 'unused' : 'all'}:${page}`,
    (signal) => listAdminMedia(page, 24, signal, unusedOnly)
  );

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this unused WebP media asset permanently from disk?')) return;
    setErrorBanner(null);
    setFeedback(null);
    try {
      await deleteAdminMedia(id);
      setFeedback('Unused media asset deleted from storage.');
      retry();
    } catch (err) {
      setErrorBanner(err instanceof ApiError ? err.message : 'Unable to delete media asset.');
    }
  };

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(mediaUrl(url));
      setFeedback('Copied URL to clipboard.');
    } catch {
      setFeedback(mediaUrl(url));
    }
  };

  const handleFilterChange = (nextUnusedOnly: boolean) => {
    setUnusedOnly(nextUnusedOnly);
    setPage(0);
    setErrorBanner(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sand-border pb-4">
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-700">
            Storage Maintenance
          </span>
          <h2 className="mt-1 font-display text-2xl font-semibold text-stone-900">
            Media Storage
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Inspect stored WebP files, filter orphaned assets not linked to any project or team
            member, and free disk space safely.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center justify-between gap-2.5 sm:w-auto sm:justify-end">
          <div className="inline-flex rounded-sm border border-sand-border bg-white p-0.5">
            <button
              type="button"
              onClick={() => handleFilterChange(false)}
              className={`rounded-sm px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                !unusedOnly
                  ? 'bg-brand-800 text-white'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              All Files
            </button>
            <button
              type="button"
              onClick={() => handleFilterChange(true)}
              className={`rounded-sm px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                unusedOnly
                  ? 'bg-brand-800 text-white'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Unused Only
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowUpload((open) => !open)}
            className={ADMIN_BTN_SECONDARY}
          >
            <Upload className="h-3.5 w-3.5 text-brand-700" />
            {showUpload ? 'Hide Uploader' : 'Upload WebP'}
          </button>
        </div>
      </div>

      {showUpload && (
        <MediaUploadZone
          multiple
          onUploaded={(assets) => {
            setErrorBanner(null);
            setFeedback(`Uploaded and converted ${assets.length} image(s) to WebP.`);
            setShowUpload(false);
            setPage(0);
            retry();
          }}
        />
      )}

      {feedback && <div className={ADMIN_SUCCESS_BANNER}>{feedback}</div>}
      {errorBanner && <div className={ADMIN_ERROR_BANNER}>{errorBanner}</div>}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className={`h-56 ${ADMIN_SKELETON_CLASS}`} />
          ))}
        </div>
      ) : error ? (
        <StatusNotice variant="error" title="Unable to Load Media" message={error} onRetry={retry} />
      ) : !data || data.content.length === 0 ? (
        <StatusNotice
          variant="empty"
          title={unusedOnly ? 'No Orphaned Media Files' : 'Media Storage Is Empty'}
          message={
            unusedOnly
              ? 'All stored WebP assets are currently referenced by active projects or team profiles.'
              : 'Images uploaded in Projects and Team will appear here for storage inspection and cleanup.'
          }
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {data.content.map((asset) => {
              const refCount = asset.referenceCount ?? 0;
              const inUse = refCount > 0;

              return (
                <div key={asset.id} className={`group overflow-hidden ${ADMIN_CARD_CLASS}`}>
                  <div className="relative overflow-hidden bg-brand-950">
                    <img
                      src={mediaUrl(asset.thumbUrl)}
                      width={asset.thumbWidth}
                      height={asset.thumbHeight}
                      alt={asset.altText ?? asset.originalFilename}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span
                      className={`absolute top-2.5 right-2.5 rounded-sm px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] shadow-xs ${
                        inUse
                          ? 'bg-brand-900/90 text-brand-100'
                          : 'border border-amber-300/70 bg-amber-50/95 text-amber-900'
                      }`}
                    >
                      {inUse ? `In Use (${refCount})` : 'Unused'}
                    </span>
                  </div>
                  <div className="p-3.5 text-xs">
                    <p
                      className="truncate font-semibold text-stone-800"
                      title={asset.originalFilename}
                    >
                      {asset.originalFilename}
                    </p>
                    <p className="mt-1 text-[11px] text-stone-500">
                      {asset.width}&times;{asset.height} WebP &middot; {formatKb(asset.sizeBytes)}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-sand-border pt-2.5">
                      <button
                        type="button"
                        onClick={() => void handleCopy(asset.url)}
                        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-800 hover:text-brand-700"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Copy URL
                      </button>
                      <button
                        type="button"
                        disabled={inUse}
                        title={
                          inUse
                            ? 'In use by a project or team profile — unlink it there before deleting'
                            : 'Delete unused file from storage'
                        }
                        onClick={() => void handleDelete(asset.id)}
                        aria-label={`Delete ${asset.originalFilename}`}
                        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.14em] text-red-700 hover:underline disabled:cursor-not-allowed disabled:text-stone-400 disabled:no-underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className={ADMIN_BTN_SECONDARY}
              >
                Previous
              </button>
              <span className="text-xs font-medium text-stone-600">
                Page {data.page + 1} of {data.totalPages}
              </span>
              <button
                type="button"
                disabled={data.last}
                onClick={() => setPage((p) => p + 1)}
                className={ADMIN_BTN_SECONDARY}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
