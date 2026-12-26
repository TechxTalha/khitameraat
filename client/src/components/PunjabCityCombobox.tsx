import { Check, ChevronDown, MapPin, X } from 'lucide-react';
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import {
  findExactPunjabCity,
  searchPunjabCities,
  type PunjabCityOption,
} from '../lib/punjabCities';

interface PunjabCityComboboxProps {
  id: string;
  value: string;
  onChange: (canonicalCity: string) => void;
  onInteraction?: () => void;
  hasError?: boolean;
  inputRef?: RefObject<HTMLInputElement | null>;
  placeholder?: string;
}

/**
 * Searchable single-select dropdown restricted to canonical Punjab cities & towns
 * (plus twin-city Islamabad) so spelling variants never fragment consultation analytics.
 */
export function PunjabCityCombobox({
  id,
  value,
  onChange,
  onInteraction,
  hasError = false,
  inputRef,
  placeholder = 'Search city in Punjab...',
}: PunjabCityComboboxProps) {
  const listboxId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState(value);
  const [prevValue, setPrevValue] = useState(value);
  const [isFiltering, setIsFiltering] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [touched, setTouched] = useState(false);

  if (value !== prevValue) {
    setPrevValue(value);
    if (value) {
      setInputText(value);
      setIsFiltering(false);
    } else if (!isFiltering && !isOpen) {
      setInputText('');
    }
  }

  const containerRef = useRef<HTMLDivElement>(null);
  const internalInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const setMergedInputRef = (node: HTMLInputElement | null) => {
    internalInputRef.current = node;
    if (inputRef) {
      inputRef.current = node;
    }
  };

  const searchQuery = isFiltering ? inputText : '';
  const searchResult = useMemo(() => searchPunjabCities(searchQuery), [searchQuery]);
  const options = searchResult.cities;

  const safeActiveIndex =
    options.length > 0 ? Math.min(activeIndex, options.length - 1) : -1;

  const commitCity = (city: PunjabCityOption) => {
    onChange(city.name);
    setInputText(city.name);
    setIsFiltering(false);
    setIsOpen(false);
    setTouched(false);
    onInteraction?.();
  };

  const closeWithoutSelecting = () => {
    const exact = findExactPunjabCity(inputText);
    if (exact) {
      onChange(exact.name);
      setInputText(exact.name);
    } else if (inputText.trim() !== '') {
      onChange('');
      setTouched(true);
    }
    setIsFiltering(false);
    setIsOpen(false);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsidePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        const exact = findExactPunjabCity(inputText);
        if (exact) {
          onChange(exact.name);
          setInputText(exact.name);
        } else if (inputText.trim() !== '') {
          onChange('');
          setTouched(true);
        }
        setIsFiltering(false);
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsidePointerDown);
    document.addEventListener('touchstart', handleOutsidePointerDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsidePointerDown);
      document.removeEventListener('touchstart', handleOutsidePointerDown);
    };
  }, [isOpen, inputText, onChange]);

  useEffect(() => {
    if (!isOpen || safeActiveIndex < 0 || !listRef.current) return;
    const activeOption = listRef.current.children[safeActiveIndex] as HTMLElement | undefined;
    activeOption?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, safeActiveIndex]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const nextText = e.target.value;
    setInputText(nextText);
    setIsOpen(true);
    setIsFiltering(true);
    setActiveIndex(0);
    onInteraction?.();

    const exact = findExactPunjabCity(nextText);
    if (exact) {
      onChange(exact.name);
    } else {
      onChange('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(0);
        return;
      }
      if (options.length > 0) {
        setActiveIndex((prev) => (prev + 1) % options.length);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(Math.max(0, options.length - 1));
        return;
      }
      if (options.length > 0) {
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      }
      return;
    }

    if (e.key === 'Enter' && isOpen) {
      e.preventDefault();
      if (safeActiveIndex >= 0 && options[safeActiveIndex]) {
        commitCity(options[safeActiveIndex]);
      } else {
        setTouched(true);
      }
      return;
    }

    if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      e.stopPropagation();
      e.nativeEvent.stopImmediatePropagation();
      closeWithoutSelecting();
      return;
    }

    if (e.key === 'Tab' && isOpen) {
      closeWithoutSelecting();
    }
  };

  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    const nextTarget = e.relatedTarget as Node | null;
    if (isOpen && containerRef.current && (!nextTarget || !containerRef.current.contains(nextTarget))) {
      closeWithoutSelecting();
    }
  };

  const handleClear = () => {
    setInputText('');
    onChange('');
    setIsFiltering(true);
    setIsOpen(true);
    setActiveIndex(0);
    setTouched(false);
    onInteraction?.();
    internalInputRef.current?.focus();
  };

  const handleToggleButton = () => {
    if (isOpen) {
      closeWithoutSelecting();
      return;
    }
    setIsFiltering(false);
    setIsOpen(true);
    setActiveIndex(0);
    internalInputRef.current?.focus();
  };

  const showInvalidSelection =
    !isOpen && !value && (hasError || (touched && inputText.trim().length > 0));

  const activeDescendantId =
    isOpen && safeActiveIndex >= 0 && options[safeActiveIndex]
      ? `${listboxId}-opt-${safeActiveIndex}`
      : undefined;

  return (
    <div ref={containerRef} onBlur={handleBlur} className="relative mt-1.5">
      <div
        className={`flex items-center border bg-white transition-colors ${
          showInvalidSelection
            ? 'border-red-400 focus-within:border-red-600'
            : isOpen
              ? 'border-brand-700'
              : 'border-sand-border focus-within:border-brand-700'
        }`}
      >
        <input
          ref={setMergedInputRef}
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={activeDescendantId}
          aria-invalid={showInvalidSelection ? 'true' : undefined}
          value={inputText}
          onFocus={() => {
            setIsOpen(true);
            setIsFiltering(false);
            setActiveIndex(0);
          }}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full min-w-0 bg-transparent py-2.5 pr-1.5 pl-3.5 text-sm text-stone-900 outline-none placeholder:text-stone-400"
        />

        {inputText && (
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleClear}
            aria-label="Clear selected city"
            className="inline-flex h-8 w-7 shrink-0 cursor-pointer items-center justify-center text-stone-400 transition-colors hover:text-stone-700"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          tabIndex={-1}
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleToggleButton}
          aria-label="Toggle Punjab cities list"
          className="inline-flex h-9 w-8 shrink-0 cursor-pointer items-center justify-center border-l border-sand-border/70 text-stone-500 transition-colors hover:bg-brand-50 hover:text-brand-800"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {showInvalidSelection && (
        <p className="mt-1 text-[11px] text-red-700">
          Select a city from the Punjab dropdown list.
        </p>
      )}

      {isOpen && (
        <div className="absolute top-full right-0 left-0 z-40 mt-1 border border-sand-border bg-white shadow-[0_18px_40px_-14px_rgba(24,32,25,0.24)]">
          <div className="flex items-center justify-between border-b border-sand-border bg-travertine/75 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-stone-500 uppercase">
            <span>
              {searchResult.isFuzzySuggestion
                ? 'Did you mean'
                : searchQuery
                  ? `${options.length} ${options.length === 1 ? 'Match' : 'Matches'}`
                  : `Punjab Cities · ${options.length}`}
            </span>
            <span className="text-brand-700">Select one</span>
          </div>

          {options.length === 0 ? (
            <div className="px-3.5 py-4 text-center text-xs text-stone-500">
              No Punjab city matched <span className="font-medium text-stone-800">&ldquo;{inputText}&rdquo;</span>.
              Try typing another city or district name.
            </div>
          ) : (
            <ul
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label="Punjab cities"
              className="max-h-52 overflow-y-auto py-1 sm:max-h-56"
            >
              {options.map((city, idx) => {
                const isActive = idx === safeActiveIndex;
                const isSelected = value === city.name;
                const districtLabel = city.district === city.name ? 'Punjab' : city.district;
                return (
                  <li
                    key={city.name}
                    id={`${listboxId}-opt-${idx}`}
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      commitCity(city);
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? 'border-l-2 border-l-brand-700 bg-brand-50 text-brand-950'
                        : 'border-l-2 border-l-transparent text-stone-800 hover:bg-brand-50/60'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2 truncate">
                      {isSelected ? (
                        <Check className="h-3.5 w-3.5 shrink-0 text-brand-700" aria-hidden="true" />
                      ) : (
                        <MapPin className="h-3 w-3 shrink-0 text-stone-400" aria-hidden="true" />
                      )}
                      <span className={`truncate ${isSelected ? 'font-semibold text-brand-900' : 'font-medium'}`}>
                        {city.name}
                      </span>
                    </span>

                    <span className="shrink-0 text-[10px] font-medium tracking-[0.08em] text-stone-400 uppercase">
                      {districtLabel}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
