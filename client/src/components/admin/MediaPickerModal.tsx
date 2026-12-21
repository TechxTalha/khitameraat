import { Check, X } from 'lucide-react';
import { useState } from 'react';
import { listAdminMedia } from '../../lib/adminApi';
import { mediaUrl } from '../../lib/api';
import type { MediaAsset } from '../../lib/types';
import { useAsyncQuery } from '../../lib/useAsyncQuery';
import { StatusNotice } from '../StatusNotice';
import { MediaUploadZone } from './MediaUploadZone';

interface MediaPickerModalProps {
  multiple?: boolean;
  onSelect: (assets: MediaAsset[]) => void;
  onClose: () => void;
}

export function MediaPickerModal({ multiple = false, onSelect, onClose }: MediaPickerModalProps) {
  const [page, setPage] = useState(0);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const { data, error, loading, retry } = useAsyncQuery(`admin:media-picker:${page}`, (signal) =>
    listAdminMedia(page, 18, signal)
  );

  const assets = data?.content ?? [];

  const toggleAsset = (asset: MediaAsset) => {
    if (!multiple) {
      onSelect([asset]);
      onClose();
      return;
    }
    setSelectedIds((prev) =>
      prev.includes(asset.id) ? prev.filter((id) => id !== asset.id) : [...prev, asset.id]
    );
  };

  const confirmMultiple = () => {
    const picked = assets.filter((a) => selectedIds.includes(a.id));
    if (picked.length > 0) {
      onSelect(picked);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Select media from library"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <h2 className="font-display text-lg font-bold text-stone-900">
            Select or Upload WebP Media
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <MediaUploadZone
            multiple={multiple}
            onUploaded={(uploaded) => {
              onSelect(uploaded);
              onClose();
            }}
          />

          <div>
            <h3 className="font-display text-sm font-semibold text-stone-800">
              Existing Media Library
            </h3>
            <div className="mt-3">
              {loading ? (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="aspect-square animate-pulse rounded-xl bg-stone-200" />
                  ))}
                </div>
              ) : error ? (
                <StatusNotice
                  variant="error"
                  title="Unable to Load Media"
                  message={error}
                  onRetry={retry}
                />
              ) : assets.length === 0 ? (
                <p className="text-sm text-stone-500">No media uploaded yet.</p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
                  {assets.map((asset) => {
                    const selected = selectedIds.includes(asset.id);
                    return (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => toggleAsset(asset)}
                        className={`group relative overflow-hidden rounded-xl border-2 text-left transition ${
                          selected
                            ? 'border-brand-700 ring-2 ring-brand-700/30'
                            : 'border-stone-200 hover:border-brand-500'
                        }`}
                      >
                        <img
                          src={mediaUrl(asset.thumbUrl)}
                          width={asset.thumbWidth}
                          height={asset.thumbHeight}
                          alt={asset.altText ?? asset.originalFilename}
                          loading="lazy"
                          className="aspect-square w-full object-cover"
                        />
                        {selected && (
                          <span className="absolute top-1.5 right-1.5 rounded-full bg-brand-700 p-1 text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {data && data.totalPages > 1 && (
              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="rounded-full border border-stone-300 px-4 py-1.5 text-xs font-medium disabled:opacity-40"
                >
                  Prev
                </button>
                <span className="text-xs text-stone-500">
                  {data.page + 1} / {data.totalPages}
                </span>
                <button
                  type="button"
                  disabled={data.last}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-full border border-stone-300 px-4 py-1.5 text-xs font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>

        {multiple && (
          <div className="flex items-center justify-end gap-3 border-t border-stone-200 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-stone-300 px-5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={confirmMultiple}
              className="rounded-full bg-brand-800 px-5 py-2 text-xs font-semibold text-white hover:bg-brand-900 disabled:opacity-45"
            >
              Add {selectedIds.length} Selected
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
