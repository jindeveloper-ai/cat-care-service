import type { MenuItem, NavData, SearchItem, SearchScope } from "./nav.types";

export const MAX_SEARCH_LENGTH = 50;
export const MAX_RECENT_SEARCHES = 5;

export const SEARCH_SCOPES: ReadonlyArray<{ value: SearchScope; label: string }> = [
  { value: "ALL", label: "전체" },
  { value: "GUIDE", label: "가이드" },
  { value: "LOG", label: "기록" },
  { value: "SCHEDULE", label: "알림" },
];

export const RECOMMENDED_KEYWORDS = ["체중", "권장 칼로리", "급여 알림", "리포트"] as const;

export const DEFAULT_NAV_DATA: NavData = {
  headerMenus: [
    { id: "menu_home", label: "홈", path: "/" },
    {
      id: "menu_guide",
      label: "케어 가이드",
      path: "/guide",
      children: [
        { id: "menu_guide_weight", label: "체중 관리 기본", path: "/guide/weight" },
        { id: "menu_guide_kcal", label: "권장 칼로리 계산", path: "/guide/kcal" },
        { id: "menu_guide_log", label: "빠른 기록", path: "/log?type=weight" },
      ],
    },
    { id: "menu_reminders", label: "알림", path: "/reminders" },
    { id: "menu_report", label: "리포트", path: "/report" },
  ],
  primaryCta: {
    label: "오늘 체중 기록하기",
    shortLabel: "기록하기",
    path: "/log",
  },
};

export const NAV_SEARCH_ITEMS: ReadonlyArray<SearchItem> = [
  {
    id: "nav_log_weight",
    title: "체중·식단 빠른 기록",
    category: "기록",
    scope: "LOG",
    path: "/log?type=weight",
    snippet: "오늘 체중과 직전 대비 변화를 3초 만에 기록해요.",
    keywords: ["체중", "몸무게", "식단", "간식", "기록"],
  },
  {
    id: "nav_rpt_weekly",
    title: "주간 체중·식단 리포트",
    category: "리포트",
    scope: "LOG",
    path: "/report?period=7d",
    snippet: "최근 7일 체중 추이와 목표 달성률을 확인해요.",
    keywords: ["체중", "리포트", "주간", "월간", "그래프", "통계"],
  },
  {
    id: "nav_guide_weight",
    title: "체중 관리 기본 가이드",
    category: "가이드",
    scope: "GUIDE",
    path: "/guide/weight",
    snippet: "우리 뚱냥이 체형별 감량 속도와 목표 체중 기준을 안내해요.",
    keywords: ["체중", "가이드", "다이어트", "체형", "비만"],
  },
  {
    id: "nav_guide_kcal",
    title: "일일 권장 칼로리 계산",
    category: "가이드",
    scope: "GUIDE",
    path: "/guide/kcal",
    snippet: "체중과 중성화 여부를 바탕으로 RER/DER 권장 칼로리를 계산해요.",
    keywords: ["칼로리", "권장 칼로리", "사료", "RER", "DER", "가이드"],
  },
  {
    id: "nav_sch_meal",
    title: "급여·체중 측정 반복 알림",
    category: "알림",
    scope: "SCHEDULE",
    path: "/reminders",
    snippet: "매일 밥 시간과 매주 체중 측정 알림을 놓치지 않게 챙겨요.",
    keywords: ["알림", "급여 알림", "반복", "스케줄", "밥", "투약"],
  },
  {
    id: "nav_mypage",
    title: "마이페이지 · 고양이 상태 기록",
    category: "마이페이지",
    scope: "LOG",
    path: "/mypage",
    snippet: "회원정보 수정, 고양이 상태 기록 조회·수정, 회원탈퇴를 관리해요.",
    keywords: ["마이페이지", "회원정보", "탈퇴", "배변", "음수량", "투약", "기록"],
    requiresAuth: true,
  },
  {
    id: "nav_login",
    title: "이메일 로그인",
    category: "계정",
    scope: "GUIDE",
    path: "/login",
    snippet: "이메일과 비밀번호로 로그인해 내 고양이 기록을 확인해요.",
    keywords: ["로그인", "계정", "이메일", "비밀번호"],
  },
];

export function normalizePath(path: string): string {
  return path.split("?")[0] || "/";
}

export function searchNavItems(query: string, scope: SearchScope): SearchItem[] {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return [];

  return NAV_SEARCH_ITEMS.filter((item) => {
    if (scope !== "ALL" && item.scope !== scope) return false;
    const haystack = [item.title, item.category, item.snippet, ...item.keywords]
      .join(" ")
      .toLowerCase();
    return haystack.includes(keyword);
  });
}

export function findActiveMenuId(menus: MenuItem[], currentPath: string): string | null {
  const clean = normalizePath(currentPath);
  for (const menu of menus) {
    if (menu.children) {
      const child = menu.children.find((item) => normalizePath(item.path) === clean);
      if (child) return child.id;
    }
    if (normalizePath(menu.path) === clean) return menu.id;
  }
  return null;
}
