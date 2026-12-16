import { QuickLogSection, type QuickLogType } from "./QuickLogSection";
import type { HeroCatSnapshot } from "./HeroSection";
import type { ActionResult, CatHealthLogInput } from "../../features/mypage/mypage.types";

interface LogBodySectionProps {
  currentPath: string;
  isAuthenticated: boolean;
  cat: HeroCatSnapshot;
  onNavigate: (path: string) => void;
  onSaveLog: (input: CatHealthLogInput) => Promise<ActionResult>;
}

function getInitialTab(currentPath: string): QuickLogType {
  const type = new URLSearchParams(currentPath.split("?")[1] ?? "").get("type");
  if (type === "meal") return "MEAL";
  if (type === "treat") return "TREAT";
  return "WEIGHT";
}

export function LogBodySection({
  currentPath,
  isAuthenticated,
  cat,
  onNavigate,
  onSaveLog,
}: LogBodySectionProps) {
  return (
    <QuickLogSection
      isAuthenticated={isAuthenticated}
      cat={cat}
      onNavigate={onNavigate}
      onSaveLog={onSaveLog}
      initialTab={getInitialTab(currentPath)}
      headingId="log-form-heading"
      title="3초 빠른 기록"
      description="체중·식사·간식 중 하나만 골라도 바로 저장돼요."
    />
  );
}
