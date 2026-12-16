import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { FloatingTabBar } from "./components/layout/FloatingTabBar";
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { Badge } from "./components/ui/Badge";
import { useMypageStore } from "./features/mypage/useMypageStore";
import { normalizePath } from "./features/nav/nav.data";

const HeroSection = lazy(() =>
  import("./components/sections/HeroSection").then((module) => ({ default: module.HeroSection })),
);
const HomeBodySection = lazy(() =>
  import("./components/sections/HomeBodySection").then((module) => ({
    default: module.HomeBodySection,
  })),
);
const LoginPage = lazy(() =>
  import("./pages/LoginPage").then((module) => ({ default: module.LoginPage })),
);
const MyPage = lazy(() =>
  import("./pages/MyPage").then((module) => ({ default: module.MyPage })),
);
const WeightGuideHero = lazy(() =>
  import("./components/sections/WeightGuideHero").then((module) => ({
    default: module.WeightGuideHero,
  })),
);
const CatBodyCompareSection = lazy(() =>
  import("./components/sections/CatBodyCompareSection").then((module) => ({
    default: module.CatBodyCompareSection,
  })),
);
const WeightGuideBodySection = lazy(() =>
  import("./components/sections/WeightGuideBodySection").then((module) => ({
    default: module.WeightGuideBodySection,
  })),
);
const KcalGuideHero = lazy(() =>
  import("./components/sections/KcalGuideHero").then((module) => ({
    default: module.KcalGuideHero,
  })),
);
const KcalGuideBodySection = lazy(() =>
  import("./components/sections/KcalGuideBodySection").then((module) => ({
    default: module.KcalGuideBodySection,
  })),
);
const LogHeroSection = lazy(() =>
  import("./components/sections/LogHeroSection").then((module) => ({
    default: module.LogHeroSection,
  })),
);
const LogBodySection = lazy(() =>
  import("./components/sections/LogBodySection").then((module) => ({
    default: module.LogBodySection,
  })),
);
const RemindersHeroSection = lazy(() =>
  import("./components/sections/RemindersHeroSection").then((module) => ({
    default: module.RemindersHeroSection,
  })),
);
const RemindersBodySection = lazy(() =>
  import("./components/sections/RemindersBodySection").then((module) => ({
    default: module.RemindersBodySection,
  })),
);
const ReportHeroSection = lazy(() =>
  import("./components/sections/ReportHeroSection").then((module) => ({
    default: module.ReportHeroSection,
  })),
);
const ReportBodySection = lazy(() =>
  import("./components/sections/ReportBodySection").then((module) => ({
    default: module.ReportBodySection,
  })),
);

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
    description: "급여·체중·투약 일정을 등록하고 반복 주기에 맞춰 관리해요.",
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
  const [returnPath, setReturnPath] = useState<string>("/");
  const [loginBanner, setLoginBanner] = useState<{
    tone: "warning" | "danger" | "success";
    text: string;
  } | null>(null);

  const store = useMypageStore();

  const navigate = useCallback((nextPath: string) => {
    if (nextPath !== getCurrentUrl()) {
      window.history.pushState(null, "", nextPath);
    }
    setCurrentPath(nextPath);
  }, []);

  const redirectToLogin = useCallback(
    (targetPath: string, message = "로그인이 필요해요. 다시 로그인해 주세요.") => {
      setReturnPath(targetPath);
      setLoginBanner({ tone: "warning", text: message });
      navigate("/login");
    },
    [navigate],
  );

  useEffect(() => {
    const onPopState = () => setCurrentPath(getCurrentUrl());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const normalized = normalizePath(currentPath);

  useEffect(() => {
    if (store.authReady && normalized === "/mypage" && !store.isAuthenticated) {
      redirectToLogin("/mypage");
    }
  }, [store.authReady, normalized, store.isAuthenticated, redirectToLogin]);

  useEffect(() => {
    if (store.authReady && normalized === "/login" && store.isAuthenticated) {
      const dest = returnPath && returnPath !== "/login" ? returnPath : "/mypage";
      setLoginBanner(null);
      setReturnPath("/");
      navigate(dest);
    }
  }, [store.authReady, normalized, store.isAuthenticated, returnPath, navigate]);

  const isWide =
    normalized === "/" ||
    normalized === "/mypage" ||
    normalized === "/guide" ||
    normalized === "/guide/weight" ||
    normalized === "/guide/kcal" ||
    normalized === "/reminders" ||
    normalized === "/report";
  const route = ROUTE_META[normalized];

  return (
    <div className="app-shell">
      <Header
        currentPath={currentPath}
        onNavigate={(path) => {
          if (path !== "/login") setLoginBanner(null);
          navigate(path);
        }}
        isAuthenticated={store.isAuthenticated}
        userNickname={store.session?.nickname}
        profileImageUrl={store.catSnapshot.profileImageUrl}
        onRequireAuth={(target) => redirectToLogin(target)}
      />

      <main className={`app-main${isWide ? " app-main--wide" : ""}`}>
        <Suspense
          fallback={
            <div className="route-loading" role="status">
              화면을 불러오고 있어요.
            </div>
          }
        >
          {normalized === "/" ? (
            <div className="home-stack">
              <HeroSection onNavigate={navigate} cat={store.catSnapshot} />
              <HomeBodySection
                isAuthenticated={store.isAuthenticated}
                cat={store.catSnapshot}
                logs={store.logs}
                reminders={store.reminders}
                onNavigate={navigate}
                onSaveLog={store.saveLog}
                onAddReminder={store.addReminder}
                onSeedReminders={store.seedDefaultReminders}
                onCompleteReminder={store.completeReminder}
              />
            </div>
          ) : normalized === "/login" ? (
            <LoginPage
              onLogin={store.login}
              onSignUp={store.signUp}
              onVerifyOtp={store.verifySignupOtp}
              onResendEmail={store.resendSignupEmail}
              onSuccess={() => {
                const dest = returnPath && returnPath !== "/login" ? returnPath : "/";
                setLoginBanner(null);
                setReturnPath("/");
                navigate(dest);
              }}
              banner={loginBanner}
              onClearBanner={() => setLoginBanner(null)}
            />
          ) : normalized === "/mypage" && store.session ? (
            <MyPage
              session={store.session}
              cat={store.catSnapshot}
              logs={store.logs}
              onLogout={async () => {
                await store.logout();
                setLoginBanner({ tone: "success", text: "안전하게 로그아웃했어요." });
                navigate("/login");
              }}
              onUpdateAccount={store.updateAccount}
              onDeleteAccount={async (password, confirmDelete) => {
                const res = await store.deleteAccount(password, confirmDelete);
                if (res.ok) {
                  setLoginBanner({
                    tone: "danger",
                    text: res.message ?? "계정과 모든 고양이 기록이 영구 삭제되었어요.",
                  });
                  navigate("/login");
                }
                return res;
              }}
              onUpdateCatPhoto={store.updateCatPhoto}
              onSaveLog={store.saveLog}
              onDeleteLog={store.deleteLog}
            />
          ) : normalized === "/guide" || normalized === "/guide/weight" ? (
            <div className="home-stack">
              <WeightGuideHero cat={store.catSnapshot} onNavigate={navigate} />
              <CatBodyCompareSection cat={store.catSnapshot} onNavigate={navigate} />
              <WeightGuideBodySection
                isAuthenticated={store.isAuthenticated}
                cat={store.catSnapshot}
                onNavigate={navigate}
                onUpdateCatProfile={store.updateCatProfile}
              />
            </div>
          ) : normalized === "/guide/kcal" ? (
            <div className="home-stack">
              <KcalGuideHero cat={store.catSnapshot} onNavigate={navigate} />
              <KcalGuideBodySection cat={store.catSnapshot} onNavigate={navigate} />
            </div>
          ) : normalized === "/log" ? (
            <div className="page-stack">
              <LogHeroSection {...ROUTE_META["/log"]} />
              <LogBodySection
                currentPath={currentPath}
                isAuthenticated={store.isAuthenticated}
                cat={store.catSnapshot}
                onNavigate={navigate}
                onSaveLog={store.saveLog}
              />
            </div>
          ) : normalized === "/reminders" ? (
            <div className="page-stack">
              <RemindersHeroSection {...ROUTE_META["/reminders"]} />
              <RemindersBodySection
                isAuthenticated={store.isAuthenticated}
                reminders={store.reminders}
                onNavigate={navigate}
                onAddReminder={store.addReminder}
                onUpdateReminder={store.updateReminder}
                onSetReminderEnabled={store.setReminderEnabled}
                onDeleteReminder={store.deleteReminder}
                onCompleteReminder={store.completeReminder}
                onSeedReminders={store.seedDefaultReminders}
              />
            </div>
          ) : normalized === "/report" ? (
            <div className="page-stack">
              <ReportHeroSection {...ROUTE_META["/report"]} />
              <ReportBodySection
                isAuthenticated={store.isAuthenticated}
                cat={store.catSnapshot}
                logs={store.logs}
                onNavigate={navigate}
              />
            </div>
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
        </Suspense>
      </main>

      <Footer isAuthenticated={store.isAuthenticated} onNavigate={navigate} />
      <FloatingTabBar currentPath={currentPath} onNavigate={navigate} />
    </div>
  );
}

export default App;
