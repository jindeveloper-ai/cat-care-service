export type SearchScope = "ALL" | "GUIDE" | "LOG" | "SCHEDULE";

export interface MenuItem {
  id: string;
  label: string;
  path: string;
  requiresAuth?: boolean;
  children?: MenuItem[];
}

export interface PrimaryCta {
  label: string;
  shortLabel: string;
  path: string;
}

export interface NavData {
  headerMenus: MenuItem[];
  primaryCta: PrimaryCta;
}

export interface SearchItem {
  id: string;
  title: string;
  category: string;
  scope: Exclude<SearchScope, "ALL">;
  path: string;
  snippet: string;
  keywords: string[];
  requiresAuth?: boolean;
}
