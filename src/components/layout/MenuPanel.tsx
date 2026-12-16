import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { OverlayDialog } from "../ui/OverlayDialog";
import { useListKeyboardNav, useMediaQuery } from "../../features/nav/nav.hooks";
import type { MenuItem, PrimaryCta } from "../../features/nav/nav.types";

interface MenuPanelProps {
  open: boolean;
  onClose: () => void;
  menus: MenuItem[];
  primaryCta: PrimaryCta;
  activeMenuId: string | null;
  initialExpandedId?: string | null;
  menuError?: boolean;
  onRetryMenus?: () => void;
  onSelectMenu: (item: MenuItem) => void;
  onSelectCta: (path: string) => void;
}

interface FlatMenuNode {
  item: MenuItem;
  isGroup: boolean;
}

export function MenuPanel({
  open,
  onClose,
  menus,
  primaryCta,
  activeMenuId,
  initialExpandedId,
  menuError = false,
  onRetryMenus,
  onSelectMenu,
  onSelectCta,
}: MenuPanelProps) {
  const isMobile = useMediaQuery("(max-width: 640px)");
  const listRef = useRef<HTMLUListElement>(null);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    const defaults = new Set<string>();
    if (initialExpandedId) defaults.add(initialExpandedId);
    for (const menu of menus) {
      if (menu.children?.some((child) => child.id === activeMenuId)) {
        defaults.add(menu.id);
      }
      if (!isMobile && menu.children?.length) {
        defaults.add(menu.id);
      }
    }
    setExpandedIds(Array.from(defaults));
  }, [open, menus, activeMenuId, initialExpandedId, isMobile]);

  const toggleGroup = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const visibleNodes = useMemo<FlatMenuNode[]>(() => {
    const nodes: FlatMenuNode[] = [];
    for (const menu of menus) {
      const hasChildren = Boolean(menu.children?.length);
      nodes.push({ item: menu, isGroup: hasChildren });
      if (hasChildren && expandedIds.includes(menu.id)) {
        for (const child of menu.children ?? []) {
          nodes.push({ item: child, isGroup: false });
        }
      }
    }
    return nodes;
  }, [menus, expandedIds]);

  const { activeIndex, setActiveIndex, move } = useListKeyboardNav(
    visibleNodes.length,
    `${open}:${expandedIds.join(",")}`,
  );

  const activateNode = (node: FlatMenuNode) => {
    if (node.isGroup) {
      toggleGroup(node.item.id);
      return;
    }
    onSelectMenu(node.item);
    onClose();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "Enter" && activeIndex >= 0 && visibleNodes[activeIndex]) {
      event.preventDefault();
      activateNode(visibleNodes[activeIndex]);
    }
  };

  let cursor = -1;

  return (
    <OverlayDialog
      open={open}
      onClose={onClose}
      label="전체 메뉴"
      variant={isMobile ? "drawer" : "dropdown"}
      initialFocusRef={listRef}
    >
      <div className="menu-panel__head">
        <span className="menu-panel__title">메뉴</span>
        <Button variant="icon" aria-label="메뉴 닫기" onClick={onClose}>
          <Icon name="x" size={20} />
        </Button>
      </div>

      <nav
        id="site-menu-panel"
        aria-label="전체 메뉴 탐색"
        className="menu-panel__body"
        onKeyDown={handleKeyDown}
      >
        {menuError && (
          <div className="notice notice--danger" role="alert">
            <span className="notice__body">
              <Icon name="alert" size={16} />
              메뉴를 불러오지 못했어요. 다시 시도해 주세요.
            </span>
            {onRetryMenus && (
              <Button variant="secondary" size="s" onClick={onRetryMenus}>
                <Icon name="refresh" size={16} />
                다시 시도
              </Button>
            )}
          </div>
        )}

        <ul ref={listRef} tabIndex={-1} className="menu-tree">
          {menus.map((menu) => {
            const hasChildren = Boolean(menu.children?.length);
            const isExpanded = expandedIds.includes(menu.id);
            const isActive =
              menu.id === activeMenuId ||
              Boolean(menu.children?.some((child) => child.id === activeMenuId));
            cursor += 1;
            const parentIndex = cursor;

            return (
              <li key={menu.id}>
                <button
                  type="button"
                  aria-expanded={hasChildren ? isExpanded : undefined}
                  aria-controls={hasChildren ? `submenu-${menu.id}` : undefined}
                  aria-current={!hasChildren && isActive ? "page" : undefined}
                  className={[
                    "menu-tree__row",
                    isActive ? "menu-tree__row--active" : "",
                    activeIndex === parentIndex ? "menu-tree__row--focused" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onFocus={() => setActiveIndex(parentIndex)}
                  onMouseEnter={() => setActiveIndex(parentIndex)}
                  onClick={() => activateNode({ item: menu, isGroup: hasChildren })}
                >
                  <span>{menu.label}</span>
                  {hasChildren && (
                    <Icon
                      name="chevronDown"
                      size={16}
                      className={`menu-tree__chevron${isExpanded ? " menu-tree__chevron--open" : ""}`}
                    />
                  )}
                </button>

                {hasChildren && isExpanded && (
                  <ul id={`submenu-${menu.id}`} className="menu-tree__sub">
                    {menu.children!.map((child) => {
                      cursor += 1;
                      const childIndex = cursor;
                      const childActive = child.id === activeMenuId;
                      return (
                        <li key={child.id}>
                          <button
                            type="button"
                            aria-current={childActive ? "page" : undefined}
                            className={[
                              "menu-tree__row",
                              childActive ? "menu-tree__row--active" : "",
                              activeIndex === childIndex ? "menu-tree__row--focused" : "",
                            ]
                              .filter(Boolean)
                              .join(" ")}
                            onFocus={() => setActiveIndex(childIndex)}
                            onMouseEnter={() => setActiveIndex(childIndex)}
                            onClick={() => activateNode({ item: child, isGroup: false })}
                          >
                            <span>{child.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="menu-panel__foot">
        <Button
          variant="primary"
          size="l"
          fullWidth
          onClick={() => {
            onSelectCta(primaryCta.path);
            onClose();
          }}
        >
          {primaryCta.label}
        </Button>
      </div>
    </OverlayDialog>
  );
}
