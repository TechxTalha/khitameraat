/** Shared architectural monograph UI classes for the KHI Tameraat admin workspace. */
export const ADMIN_CARD_CLASS = 'rounded-sm border border-sand-border bg-white shadow-xs';

export const ADMIN_LIST_CLASS =
  'divide-y divide-sand-border overflow-hidden rounded-sm border border-sand-border bg-white shadow-xs';

export const ADMIN_INPUT_CLASS =
  'mt-1.5 w-full rounded-sm border border-sand-border bg-brand-50/75 px-3.5 py-2.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-brand-700 focus:bg-white';

export const ADMIN_SELECT_CLASS =
  'mt-1.5 w-full rounded-sm border border-sand-border bg-brand-50/75 px-3 py-2.5 text-sm text-stone-900 outline-none transition focus:border-brand-700 focus:bg-white';

export const ADMIN_LABEL_CLASS =
  'block text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500';

export const ADMIN_BTN_PRIMARY =
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-brand-950 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-brand-800 disabled:opacity-55 sm:px-5';

export const ADMIN_BTN_SECONDARY =
  'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-sand-border bg-white px-3 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-stone-700 transition-colors hover:border-brand-700 hover:text-brand-800 disabled:opacity-45 sm:px-4 sm:text-[11px] sm:tracking-[0.16em]';

export const ADMIN_BTN_DANGER =
  'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-red-200 bg-white px-3 py-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-red-700 transition-colors hover:bg-red-50 sm:px-3.5 sm:text-[11px] sm:tracking-[0.16em]';

export const ADMIN_MODAL_BACKDROP =
  'fixed inset-0 z-50 flex items-center justify-center bg-brand-950/65 p-2.5 backdrop-blur-[2px] sm:p-4';

export const ADMIN_MODAL_PANEL =
  'flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-sm border border-sand-border bg-white shadow-2xl sm:max-h-[92vh]';

export const ADMIN_MODAL_HEADER =
  'flex items-center justify-between gap-3 border-b border-sand-border bg-travertine/55 px-4 py-3.5 sm:px-6 sm:py-4';

export const ADMIN_ERROR_BANNER =
  'rounded-sm border border-red-200 bg-red-50/90 px-4 py-3 text-xs font-medium text-red-800';

export const ADMIN_SUCCESS_BANNER =
  'rounded-sm border border-brand-600/30 bg-brand-100/70 px-4 py-3 text-xs font-medium text-brand-900';

export const ADMIN_SKELETON_CLASS = 'animate-pulse rounded-sm border border-sand-border bg-travertine/80';

/** Converts backend enum constants (e.g. IN_PROGRESS) into clean Title Case labels for CMS UI. */
export function formatAdminLabel(value: string): string {
  return value
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}
