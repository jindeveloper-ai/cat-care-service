import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Icon } from "../ui/Icon";
import { OverlayDialog } from "../ui/OverlayDialog";
import {
  MAX_SEARCH_LENGTH,
  RECOMMENDED_KEYWORDS,
  SEARCH_SCOPES,
  searchNavItems,
} from "../../features/nav/nav.data";
import {
  useDebouncedValue,
  useListKeyboardNav,
  useRecentSearches,
} from "../../features/nav/nav.hooks";
import type { SearchItem, SearchScope } from "../../features/nav/nav.types";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (item: SearchItem) => void;
}

export function SearchModal({ open, onClose, onSelect }: SearchModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<SearchScope>("ALL");
  const [notice, setNotice] = useState<string | null>(null);
  const { items: recentSearches, add: addRecent, remove: removeRecent, clear: clearRecents } =
    useRecentSearches();

  const debouncedQuery = useDebouncedValue(query, 200);
  const trimmedQuery = debouncedQuery.trim();
  const hasQuery = trimmedQuery.length > 0;

  const results = useMemo(
    () => (hasQuery ? searchNavItems(trimmedQuery, scope) : []),
    [hasQuery, trimmedQuery, scope],
  );

  const { activeIndex, setActiveIndex, move } = useListKeyboardNav(
    results.length,
    `${trimmedQuery}:${scope}:${open}`,
  );

  useEffect(() => {
    if (!open) setNotice(null);
  }, [open]);

  const selectResult = (item: SearchItem) => {
    addRecent(query.trim() || item.title);
    onSelect(item);
    onClose();
  };

  const applyKeyword = (keyword: string) => {
    setQuery(keyword);
    setNotice(null);
    inputRef.current?.focus();
  };

  const handleInputChange = (raw: string) => {
    if (raw.length > MAX_SEARCH_LENGTH) {
      setQuery(raw.slice(0, MAX_SEARCH_LENGTH));
      setNotice("검색어는 50자 이내로 입력해 주세요.");
      return;
    }
    setQuery(raw);
    if (notice) setNotice(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (!query.trim()) {
        setNotice("찾고 싶은 메뉴나 키워드를 입력해 주세요.");
        inputRef.current?.focus();
        return;
      }
      const target = results[activeIndex >= 0 ? activeIndex : 0];
      if (target) {
        selectResult(target);
      } else {
        addRecent(query.trim());
      }
    }
  };

  return (
    <OverlayDialog
      open={open}
      onClose={onClose}
      label="통합 검색"
      variant="modal"
      initialFocusRef={inputRef}
    >
      <div className="search-modal__top">
        <div
          className={`search-modal__input-wrap${notice ? " search-modal__input-wrap--error" : ""}`}
        >
          <Icon name="search" size={20} />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-label="메뉴 또는 가이드 검색"
            aria-expanded={results.length > 0}
            aria-controls="nav-search-results"
            aria-activedescendant={
              activeIndex >= 0 && results[activeIndex]
                ? `search-option-${results[activeIndex].id}`
                : undefined
            }
            placeholder="체중, 권장 칼로리, 알림 등으로 찾아보세요"
            value={query}
            onChange={(event) => handleInputChange(event.target.value)}
            onKeyDown={handleKeyDown}
            className="search-modal__input"
          />
          {query && (
            <Button
              variant="icon"
              aria-label="검색어 지우기"
              onClick={() => applyKeyword("")}
            >
              <Icon name="x" size={16} />
            </Button>
          )}
        </div>
        <Button variant="ghost" size="s" onClick={onClose}>
          닫기
        </Button>
      </div>

      <div className="search-modal__body">
        <div className="chip-group" role="group" aria-label="검색 범위">
          {SEARCH_SCOPES.map((item) => (
            <Chip
              key={item.value}
              label={item.label}
              active={scope === item.value}
              onClick={() => setScope(item.value)}
            />
          ))}
        </div>

        {notice && (
          <div className="notice notice--warning" role="alert">
            <span className="notice__body">
              <Icon name="alert" size={16} />
              {notice}
            </span>
          </div>
        )}

        {!hasQuery ? (
          <>
            {recentSearches.length > 0 && (
              <section aria-label="최근 검색어">
                <div className="search-modal__section-head">
                  <span>최근 검색어</span>
                  <button
                    type="button"
                    className="search-modal__clear-btn"
                    onClick={clearRecents}
                  >
                    전체 삭제
                  </button>
                </div>
                <div className="chip-group">
                  {recentSearches.map((word) => (
                    <Chip
                      key={word}
                      label={word}
                      onClick={() => applyKeyword(word)}
                      onRemove={() => removeRecent(word)}
                      removeLabel={`최근 검색어 ${word} 삭제`}
                    />
                  ))}
                </div>
              </section>
            )}

            <section aria-label="인기 메뉴 키워드">
              <div className="search-modal__section-head">
                <span>인기 검색어</span>
              </div>
              <div className="chip-group">
                {RECOMMENDED_KEYWORDS.map((word) => (
                  <Chip
                    key={word}
                    label={word}
                    tone="brand"
                    onClick={() => applyKeyword(word)}
                  />
                ))}
              </div>
            </section>
          </>
        ) : results.length > 0 ? (
          <ul
            id="nav-search-results"
            role="listbox"
            aria-label="검색 결과"
            className="search-modal__list"
          >
            {results.map((item, index) => {
              const focused = index === activeIndex;
              return (
                <li
                  key={item.id}
                  id={`search-option-${item.id}`}
                  role="option"
                  aria-selected={focused}
                >
                  <button
                    type="button"
                    className={`search-modal__item${focused ? " search-modal__item--focused" : ""}`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectResult(item)}
                  >
                    <span className="search-modal__item-row">
                      <span className="search-modal__item-title">{item.title}</span>
                      <span className="search-modal__badge">{item.category}</span>
                    </span>
                    <p className="search-modal__item-snippet">{item.snippet}</p>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="search-modal__empty" role="status">
            <p>입력하신 키워드에 맞는 결과가 없어요. 다른 단어로 찾아볼까요?</p>
            <div className="chip-group">
              {RECOMMENDED_KEYWORDS.map((word) => (
                <Chip
                  key={word}
                  label={word}
                  tone="brand"
                  onClick={() => applyKeyword(word)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="search-modal__footer">
        <span>↑↓ 이동 · Enter 선택 · ESC 닫기</span>
        <span className="tabular-nums">
          {query.length}/{MAX_SEARCH_LENGTH}
        </span>
      </div>
    </OverlayDialog>
  );
}
