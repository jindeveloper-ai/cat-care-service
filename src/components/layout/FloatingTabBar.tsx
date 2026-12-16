import { Icon, type IconName } from "../ui/Icon";
import { normalizePath } from "../../features/nav/nav.data";

interface FloatingTabBarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const TABS: ReadonlyArray<{ label: string; path: string; icon: IconName }> = [
  { label: "홈", path: "/", icon: "home" },
  { label: "기록", path: "/log", icon: "editNote" },
  { label: "알림", path: "/reminders", icon: "notifications" },
  { label: "리포트", path: "/report", icon: "barChart" },
];

export function FloatingTabBar({ currentPath, onNavigate }: FloatingTabBarProps) {
  const normalized = normalizePath(currentPath);

  return (
    <nav className="floating-tabbar" aria-label="하단 주요 탭">
      <div className="floating-tabbar__pill">
        {TABS.map((tab) => {
          const active = normalized === tab.path;
          return (
            <button
              key={tab.path}
              type="button"
              aria-current={active ? "page" : undefined}
              className={`floating-tabbar__item${active ? " floating-tabbar__item--active" : ""}`}
              onClick={() => onNavigate(tab.path)}
            >
              <Icon name={tab.icon} size={24} filled={active} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
