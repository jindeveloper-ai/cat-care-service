import { useCallback, useEffect, useState } from "react";
import { MAX_RECENT_SEARCHES } from "./nav.data";

const RECENT_STORAGE_KEY = "ddungnyangi.nav.recentSearches";

export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false,
  );

  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches);
    setMatches(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

function readRecentSearches(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string").slice(0, MAX_RECENT_SEARCHES)
      : [];
  } catch {
    return [];
  }
}

export function useRecentSearches() {
  const [items, setItems] = useState<string[]>(readRecentSearches);

  const persist = useCallback((next: string[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  }, []);

  const add = useCallback(
    (keyword: string) => {
      const trimmed = keyword.trim();
      if (!trimmed) return;
      persist([trimmed, ...items.filter((entry) => entry !== trimmed)].slice(0, MAX_RECENT_SEARCHES));
    },
    [items, persist],
  );

  const remove = useCallback(
    (keyword: string) => {
      persist(items.filter((entry) => entry !== keyword));
    },
    [items, persist],
  );

  const clear = useCallback(() => persist([]), [persist]);

  return { items, add, remove, clear };
}

export function useListKeyboardNav(count: number, resetKey: string | number) {
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    setActiveIndex(-1);
  }, [resetKey, count]);

  const move = useCallback(
    (direction: 1 | -1) => {
      if (count <= 0) return;
      setActiveIndex((prev) => {
        if (prev < 0) return direction === 1 ? 0 : count - 1;
        return (prev + direction + count) % count;
      });
    },
    [count],
  );

  return { activeIndex, setActiveIndex, move };
}
