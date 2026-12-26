import { Check, X } from 'lucide-react';
import { useState } from 'react';
import { listAdminMedia } from '../../lib/adminApi';
import { mediaUrl } from '../../lib/api';
import type { MediaAsset } from '../../lib/types';
import { useAsyncQuery } from '../../lib/useAsyncQuery';
import { StatusNotice } from '../StatusNotice';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_MODAL_BACKDROP,
  ADMIN_MODAL_HEADER,
  ADMIN_MODAL_PANEL,
  ADMIN_SKELETON_CLASS,
} from './adminUi';
import { MediaUploadZone } from './MediaUploadZone';

interface MediaPickerModalProps {
  multiple?: boolean;
  onSelect: (assets: MediaAsset[]) => void;
  onClose: () => void;
}

/** Modal asset selector backed by the WebP media library and inline upload zone. */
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
      className={ADMIN_MODAL_BACKDROP}
    >
      <div className={`${ADMIN_MODAL_PANEL} max-w-4xl`}>
        <div className={ADMIN_MODAL_HEADER}>
          <div>
            <span className="block text-[9.5px] font-semibold uppercase tracking-[0.22em] text-brand-700">
              Asset Selection
            </span>
            <h2 className="mt-0.5 font-display text-xl font-semibold text-stone-900">
              Select or Upload WebP Media
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="rounded-sm p-1.5 text-stone-500 transition-colors hover:bg-travertine hover:text-stone-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:space-y-6 sm:p-6">
          <MediaUploadZone
            multiple={multiple}
            onUploaded={(uploaded) => {
              onSelect(uploaded);
              onClose();
            }}
          />

          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-stone-500">
              Existing Media Library
            </h3>
            <div className="mt-3">
              {loading ? (
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className={`aspect-square ${ADMIN_SKELETON_CLASS}`} />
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
                <div className="grid grid-cols-2 gap-3 min-[420px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-6">
                  {assets.map((asset) => {
                    const selected = selectedIds.includes(asset.id);
                    return (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => toggleAsset(asset)}
                        className={`group relative overflow-hidden rounded-sm border text-left transition ${
                          selected
                            ? 'border-brand-700 ring-2 ring-brand-700/30'
                            : 'border-sand-border hover:border-brand-600'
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
                          <span className="absolute top-1.5 right-1.5 rounded-sm bg-brand-700 p-1 text-white">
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
                  className={ADMIN_BTN_SECONDARY}
                >
                  Prev
                </button>
                <span className="text-xs font-medium text-stone-500">
                  {data.page + 1} / {data.totalPages}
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
          </div>
        </div>

        {multiple && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-sand-border bg-brand-50/60 px-4 py-3.5 sm:px-6 sm:py-4">
            <button type="button" onClick={onClose} className={ADMIN_BTN_SECONDARY}>
              Cancel
            </button>
            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={confirmMultiple}
              className={ADMIN_BTN_PRIMARY}
            >
              Add {selectedIds.length} Selected
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
