import { useCallback, useEffect, useState } from "react";
import { Header } from "./components/layout/Header";
import { HeroSection } from "./components/sections/HeroSection";
import { Badge } from "./components/ui/Badge";
import { Button } from "./components/ui/Button";
import { Icon } from "./components/ui/Icon";
import { normalizePath } from "./features/nav/nav.data";

interface RouteMeta {
  eyebrow: string;
  title: string;
  description: string;
}

const ROUTE_META: Record<string, RouteMeta> = {
  "/log": {
    eyebrow: "UI-002 빠른 기록",
    title: "체중·식단 3초 기록",
    description: "체중, 식사량, 간식 중 한 가지만 입력해도 바로 기록할 수 있어요.",
  },
  "/guide": {
    eyebrow: "케어 가이드",
    title: "반려묘 체중·식단 가이드",
    description: "우리집 뚱냥이의 적정 체중과 권장 칼로리 기준을 확인해 보세요.",
  },
  "/guide/weight": {
    eyebrow: "케어 가이드",
    title: "체중 관리 기본",
    description: "무리하지 않고 안전하게 목표 체중에 도달하는 주간 감량 기준을 안내해요.",
  },
  "/guide/kcal": {
    eyebrow: "케어 가이드",
    title: "일일 권장 칼로리 계산",
    description: "현재 체중과 중성화 여부를 기준으로 하루 권장 칼로리(RER/DER)를 계산해요.",
  },
  "/reminders": {
    eyebrow: "UI-003 반복 알림",
    title: "급여·체중 알림 관리",
    description: "매일 밥 시간과 매주 체중 측정 알림을 놓치지 않게 챙겨드려요.",
  },
  "/report": {
    eyebrow: "UI-004 리포트",
    title: "주간·월간 체중 리포트",
    description: "최근 7일 체중 추이와 목표 달성률을 한눈에 확인할 수 있어요.",
  },
};

function getCurrentUrl(): string {
  return `${window.location.pathname}${window.location.search}`;
}

function App() {
  const [currentPath, setCurrentPath] = useState(getCurrentUrl);
  const [authNotice, setAuthNotice] = useState(false);

  const navigate = useCallback((nextPath: string) => {
    setAuthNotice(false);
    if (nextPath !== getCurrentUrl()) {
      window.history.pushState(null, "", nextPath);
    }
    setCurrentPath(nextPath);
  }, []);

  useEffect(() => {
    const onPopState = () => setCurrentPath(getCurrentUrl());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const normalized = normalizePath(currentPath);
  const isHome = normalized === "/";
  const route = ROUTE_META[normalized];

  return (
    <div className="app-shell">
      <Header
        currentPath={currentPath}
        onNavigate={navigate}
        onRequireAuth={() => setAuthNotice(true)}
      />

      <main className={`app-main${isHome ? " app-main--wide" : ""}`}>
        {authNotice && (
          <div className="notice notice--warning" role="alert" style={{ marginBottom: 16 }}>
            <span className="notice__body">
              <Icon name="lock" size={16} />
              로그인이 필요한 메뉴예요. 로그인 후 이용해 주세요.
            </span>
            <Button variant="secondary" size="s" onClick={() => setAuthNotice(false)}>
              확인
            </Button>
          </div>
        )}

        {isHome ? (
          <HeroSection onNavigate={navigate} />
        ) : (
          <section className="route-card" aria-live="polite">
            <Badge tone="green">{route?.eyebrow ?? "안내"}</Badge>
            <h1>{route?.title ?? "페이지를 찾고 있어요"}</h1>
            <p>
              {route?.description ??
                "상단 헤더의 메뉴나 검색(Ctrl/Cmd+K)에서 원하는 화면으로 이동해 보세요."}
            </p>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
