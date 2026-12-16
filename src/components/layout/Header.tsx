import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "../ui/Button";
import { CatAvatar } from "../ui/CatAvatar";
import { Icon } from "../ui/Icon";
import { DEFAULT_NAV_DATA, findActiveMenuId, normalizePath } from "../../features/nav/nav.data";
import type { MenuItem, NavData, SearchItem } from "../../features/nav/nav.types";
import { MenuPanel } from "./MenuPanel";
import { SearchModal } from "./SearchModal";

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  navData?: NavData;
  isAuthenticated?: boolean;
  userNickname?: string;
  profileImageUrl?: string | null;
  menuError?: boolean;
  onRetryMenus?: () => void;
  onRequireAuth?: (path: string) => void;
}

export function Header({
  currentPath,
  onNavigate,
  navData = DEFAULT_NAV_DATA,
  isAuthenticated = false,
  userNickname,
  profileImageUrl,
  menuError = false,
  onRetryMenus,
  onRequireAuth,
}: HeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [expandedGroupId, setExpandedGroupId] = useState<string | null>(null);

  const menus = useMemo(() => navData.headerMenus.slice(0, 5), [navData.headerMenus]);
  const activeMenuId = useMemo(
    () => findActiveMenuId(menus, currentPath),
    [menus, currentPath],
  );
  const shortcutLabel = useMemo(
    () =>
      typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test(navigator.platform)
        ? "⌘K"
        : "Ctrl K",
    [],
  );

  const openSearch = useCallback(() => {
    setIsMenuOpen(false);
    setIsSearchOpen(true);
  }, []);

  const toggleMenu = useCallback(
    (groupId: string | null = null) => {
      setIsSearchOpen(false);
      setIsMenuOpen((prev) => {
        if (groupId) return !(prev && expandedGroupId === groupId);
        return !prev;
      });
      setExpandedGroupId(groupId);
    },
    [expandedGroupId],
  );

  useEffect(() => {
    const handleGlobalKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, [openSearch]);

  const navigateWithGuard = useCallback(
    (path: string, requiresAuth?: boolean) => {
      if (requiresAuth && !isAuthenticated) {
        onRequireAuth?.(path);
        return;
      }
      onNavigate(path);
    },
    [isAuthenticated, onNavigate, onRequireAuth],
  );

  const handleSelectMenu = (item: MenuItem) =>
    navigateWithGuard(item.path, item.requiresAuth);

  const handleSelectSearch = (item: SearchItem) =>
    navigateWithGuard(item.path, item.requiresAuth);

  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <div className="site-header__left">
            <a
              href="/"
              className="site-header__brand"
              aria-label="우리집 뚱냥이 홈으로 이동"
              onClick={(event) => {
                event.preventDefault();
                setIsMenuOpen(false);
                onNavigate("/");
              }}
            >
              <span className="site-header__brand-mark">
                <Icon name="cat" size={20} />
              </span>
              <span>우리집 뚱냥이</span>
            </a>

            <nav className="site-header__nav" aria-label="주요 메뉴">
              {menus.map((menu) => {
                const hasChildren = Boolean(menu.children?.length);
                const isActive =
                  menu.id === activeMenuId ||
                  Boolean(menu.children?.some((child) => child.id === activeMenuId));

                return (
                  <button
                    key={menu.id}
                    type="button"
                    aria-current={!hasChildren && isActive ? "page" : undefined}
                    aria-expanded={hasChildren ? isMenuOpen && expandedGroupId === menu.id : undefined}
                    className={`site-header__nav-link${isActive ? " site-header__nav-link--active" : ""}`}
                    onClick={() => {
                      if (hasChildren) {
                        toggleMenu(menu.id);
                      } else {
                        setIsMenuOpen(false);
                        handleSelectMenu(menu);
                      }
                    }}
                  >
                    <span>{menu.label}</span>
                    {hasChildren && (
                      <Icon
                        name="chevronDown"
                        size={16}
                        className={`menu-tree__chevron${isMenuOpen && expandedGroupId === menu.id ? " menu-tree__chevron--open" : ""}`}
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="site-header__actions">
            <button
              type="button"
              className="site-header__search-trigger"
              aria-label={`검색 창 열기 (${shortcutLabel})`}
              aria-haspopup="dialog"
              aria-expanded={isSearchOpen}
              onClick={openSearch}
            >
              <Icon name="search" size={20} />
              <span className="site-header__search-text">검색</span>
              <kbd className="site-header__kbd">{shortcutLabel}</kbd>
            </button>

            <Button
              variant="primary"
              size="s"
              onClick={() => {
                setIsMenuOpen(false);
                navigateWithGuard(navData.primaryCta.path);
              }}
            >
              <span className="site-header__cta-short">{navData.primaryCta.shortLabel}</span>
              <span className="site-header__cta-full">{navData.primaryCta.label}</span>
            </Button>

            {isAuthenticated ? (
              <button
                type="button"
                className={`site-header__avatar-btn${
                  normalizePath(currentPath) === "/mypage"
                    ? " site-header__avatar-btn--active"
                    : ""
                }`}
                aria-label={`${userNickname ?? "회원"} 마이페이지로 이동`}
                aria-current={normalizePath(currentPath) === "/mypage" ? "page" : undefined}
                title={userNickname ?? "마이페이지"}
                onClick={() => {
                  setIsMenuOpen(false);
                  onNavigate("/mypage");
                }}
              >
                <CatAvatar
                  src={profileImageUrl}
                  alt={`${userNickname ?? "고양이"} 프로필 사진`}
                  size="sm"
                />
              </button>
            ) : (
              <Button
                variant="ghost"
                size="s"
                className="site-header__login-btn"
                aria-current={normalizePath(currentPath) === "/login" ? "page" : undefined}
                onClick={() => {
                  setIsMenuOpen(false);
                  onNavigate("/login");
                }}
              >
                로그인
              </Button>
            )}

            <Button
              variant="icon"
              aria-label={isMenuOpen ? "메뉴 닫기" : "메뉴 열기"}
              aria-expanded={isMenuOpen}
              aria-controls="site-menu-panel"
              onClick={() => toggleMenu(null)}
            >
              <Icon name={isMenuOpen ? "x" : "menu"} size={20} />
            </Button>
          </div>
        </div>
      </header>

      <SearchModal
        open={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelect={handleSelectSearch}
      />

      <MenuPanel
        open={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        menus={menus}
        primaryCta={navData.primaryCta}
        activeMenuId={activeMenuId}
        initialExpandedId={expandedGroupId}
        menuError={menuError}
        onRetryMenus={onRetryMenus}
        onSelectMenu={handleSelectMenu}
        onSelectCta={(path) => navigateWithGuard(path)}
      />
    </>
  );
}
