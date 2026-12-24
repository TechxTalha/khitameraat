import { Copy, Trash2 } from 'lucide-react';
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

/** Media asset library with WebP ingestion, URL copy, pagination, and asset deletion. */
export function MediaManager() {
  const [page, setPage] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const { data, error, loading, retry } = useAsyncQuery(`admin:media:${page}`, (signal) =>
    listAdminMedia(page, 24, signal)
  );

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this WebP media asset from storage?')) return;
    setErrorBanner(null);
    setFeedback(null);
    try {
      await deleteAdminMedia(id);
      setFeedback('Media asset deleted.');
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

  return (
    <div className="space-y-6">
      <div className="border-b border-sand-border pb-4">
        <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-700">
          WebP Digital Plates
        </span>
        <h2 className="mt-1 font-display text-2xl font-semibold text-stone-900">Media Library</h2>
        <p className="mt-1 text-xs text-stone-500">
          Images uploaded here are automatically resized and converted into optimized WebP assets.
        </p>
      </div>

      <MediaUploadZone
        multiple
        onUploaded={(assets) => {
          setErrorBanner(null);
          setFeedback(`Uploaded and converted ${assets.length} image(s) to WebP.`);
          setPage(0);
          retry();
        }}
      />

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
          title="Media Library Is Empty"
          message="Upload images above to automatically resize and convert them into fast WebP assets."
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {data.content.map((asset) => (
              <div key={asset.id} className={`group overflow-hidden ${ADMIN_CARD_CLASS}`}>
                <div className="overflow-hidden bg-brand-950">
                  <img
                    src={mediaUrl(asset.thumbUrl)}
                    width={asset.thumbWidth}
                    height={asset.thumbHeight}
                    alt={asset.altText ?? asset.originalFilename}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-3.5 text-xs">
                  <p className="truncate font-semibold text-stone-800" title={asset.originalFilename}>
                    {asset.originalFilename}
                  </p>
                  <p className="mt-1 text-[11px] text-stone-500">
                    {asset.width}&times;{asset.height} WebP &middot; {formatKb(asset.sizeBytes)}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-sand-border pt-2.5">
                    <button
                      type="button"
                      onClick={() => void handleCopy(asset.url)}
                      className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-800 hover:text-brand-700"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy URL
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(asset.id)}
                      aria-label={`Delete ${asset.originalFilename}`}
                      className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-red-700 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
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
