import { Loader2, UploadCloud } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { uploadMediaFile } from '../../lib/adminApi';
import type { MediaAsset } from '../../lib/types';
import { ADMIN_BTN_PRIMARY, ADMIN_ERROR_BANNER } from './adminUi';

interface MediaUploadZoneProps {
  multiple?: boolean;
  label?: string;
  onUploaded: (assets: MediaAsset[]) => void;
}

/** Architectural WebP drag-and-drop upload surface. */
export function MediaUploadZone({
  multiple = true,
  label = 'Drop JPEG, PNG, or WebP images here (auto-converted to optimized WebP)',
  onUploaded,
}: MediaUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setError(null);
    setUploadingCount(files.length);

    const uploaded: MediaAsset[] = [];
    const failedNames: string[] = [];

    for (const file of files) {
      try {
        const asset = await uploadMediaFile(file);
        uploaded.push(asset);
      } catch (err) {
        failedNames.push(
          `${file.name} (${err instanceof Error ? err.message : 'upload failed'})`
        );
      }
    }

    setUploadingCount(0);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    if (failedNames.length > 0) {
      setError(`Failed: ${failedNames.join('; ')}`);
    }
    if (uploaded.length > 0) {
      onUploaded(uploaded);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    void processFiles(e.dataTransfer.files);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    void processFiles(e.target.files);
  };

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center rounded-sm border border-dashed p-5 text-center transition-colors sm:p-7 ${
          dragging
            ? 'border-brand-700 bg-brand-100/60'
            : 'border-stone-400/70 bg-travertine/60 hover:border-brand-700 hover:bg-travertine'
        }`}
      >
        {uploadingCount > 0 ? (
          <div className="flex items-center gap-2 text-sm font-medium text-brand-900">
            <Loader2 className="h-5 w-5 animate-spin text-brand-700" />
            <span>Processing &amp; converting {uploadingCount} image(s) to WebP...</span>
          </div>
        ) : (
          <>
            <UploadCloud className="h-7 w-7 text-brand-700" />
            <p className="mt-2.5 text-sm font-medium text-stone-800">{label}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-stone-500">
              Max 15 MB per file &middot; Resized to 1600px + 600px thumbnails
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className={`mt-4 ${ADMIN_BTN_PRIMARY}`}
            >
              Browse Images
            </button>
          </>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
          onChange={handleChange}
          className="hidden"
        />
      </div>

      {error && <p className={`mt-2 ${ADMIN_ERROR_BANNER}`}>{error}</p>}
    </div>
  );
}
