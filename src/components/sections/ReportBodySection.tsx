import { useMemo, useState } from "react";
import { buildReportPageSummary, type ReportPeriod } from "../../lib/report";
import { getTodayKst } from "../../features/mypage/mypage.validation";
import type { HeroCatSnapshot } from "./HeroSection";
import type { CatHealthLog } from "../../features/mypage/mypage.types";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { WeightTrendChart } from "./WeightTrendChart";

interface ReportBodySectionProps {
  isAuthenticated: boolean;
  cat: HeroCatSnapshot;
  logs: CatHealthLog[];
  onNavigate: (path: string) => void;
}

function formatWeightChange(value: number | null): string {
  if (value == null) return "-";
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}kg`;
}

function formatDate(date: string): string {
  return `${Number(date.slice(5, 7))}/${Number(date.slice(8, 10))}`;
}

export function ReportBodySection({
  isAuthenticated,
  cat,
  logs,
  onNavigate,
}: ReportBodySectionProps) {
  const [period, setPeriod] = useState<ReportPeriod>("WEEKLY");
  const [selectedMonth, setSelectedMonth] = useState(() => getTodayKst().slice(0, 7));
  const [monthError, setMonthError] = useState<string | null>(null);
  const currentMonth = getTodayKst().slice(0, 7);
  const targetWeightKg = cat.targetWeightSet ? cat.targetWeightKg : null;
  const report = useMemo(
    () => buildReportPageSummary(logs, period, targetWeightKg, selectedMonth),
    [logs, period, selectedMonth, targetWeightKg],
  );
  const monthLabel = `${Number(selectedMonth.slice(0, 4))}년 ${Number(selectedMonth.slice(5, 7))}월`;
  const periodLabel =
    period === "WEEKLY"
      ? `${formatDate(report.startDate)} ~ ${formatDate(report.endDate)}`
      : monthLabel;
  const recordButtonLabel = isAuthenticated
    ? report.weightRecordCount === 0
      ? "오늘 체중 기록하기"
      : "체중 한 번 더 기록하기"
    : "로그인하고 기록 확인하기";

  return (
    <section className="body-card report-page-card" aria-labelledby="report-summary-heading">
      <div className="section-head report-page-card__head">
        <div>
          <Badge tone="green">리포트 기간</Badge>
          <h2 id="report-summary-heading">체중과 식단을 돌아봐요</h2>
          <p className="section-head__sub">
            {isAuthenticated
              ? "저장된 기록을 기준으로 실시간 집계해요."
              : "로그인하면 내 고양이의 기록을 확인할 수 있어요."}
          </p>
        </div>
        <div className="report-controls">
          <div className="segmented segmented--compact" role="tablist" aria-label="리포트 기간">
            <button
              type="button"
              role="tab"
              aria-selected={period === "WEEKLY"}
              className={`segmented__btn${period === "WEEKLY" ? " segmented__btn--active" : ""}`}
              onClick={() => {
                setPeriod("WEEKLY");
                setMonthError(null);
              }}
            >
              최근 7일
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={period === "MONTHLY"}
              className={`segmented__btn${period === "MONTHLY" ? " segmented__btn--active" : ""}`}
              onClick={() => setPeriod("MONTHLY")}
            >
              월간
            </button>
          </div>
          {period === "MONTHLY" && (
            <label className="report-month-picker">
              <span>조회 월</span>
              <input
                type="month"
                className="input"
                max={currentMonth}
                value={selectedMonth}
                aria-describedby={monthError ? "report-month-error" : undefined}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  if (!value) {
                    setMonthError("조회할 월을 선택해 주세요.");
                    return;
                  }
                  if (value > currentMonth) {
                    setMonthError("아직 오지 않은 달은 조회할 수 없어요.");
                    return;
                  }
                  setSelectedMonth(value);
                  setMonthError(null);
                }}
              />
            </label>
          )}
        </div>
      </div>

      {monthError && (
        <p id="report-month-error" className="report-filter-error" role="alert">
          {monthError}
        </p>
      )}

      <p className="report-period-label tabular-nums">
        {periodLabel}
        {period === "WEEKLY" ? " · 최근 7일" : ""}
      </p>

      <div className="report-grid">
        <div className="report-chart-column">
          <div className="report-chart-box">
            {report.weightPoints.length > 0 ? (
              <WeightTrendChart
                points={report.weightPoints}
                targetWeightKg={targetWeightKg}
                unitLabel="체중 기록"
              />
            ) : (
              <div className="report-empty-state">
                <Icon name="barChart" size={24} />
                <p>
                  {isAuthenticated
                    ? "아직 체중 기록이 없어요. 오늘 체중이나 밥부터 가볍게 남겨볼까요?"
                    : "로그인하면 저장된 체중 추이를 확인할 수 있어요."}
                </p>
                <Button
                  size="s"
                  onClick={() =>
                    onNavigate(isAuthenticated ? "/log?type=weight" : "/login")
                  }
                >
                  {recordButtonLabel}
                  <Icon name="arrowRight" size={16} />
                </Button>
              </div>
            )}
          </div>
          {report.weightRecordCount === 1 && (
            <div className="report-single-weight" role="status">
              <Icon name="barChart" size={16} />
              <span>한 번 더 재면 그래프가 그려져요.</span>
              <Button
                variant="ghost"
                size="s"
                onClick={() =>
                  onNavigate(isAuthenticated ? "/log?type=weight" : "/login")
                }
              >
                {recordButtonLabel}
              </Button>
            </div>
          )}
        </div>

        <div className="report-side" aria-live="polite">
          <div className="report-metric-grid">
            <div className="report-metric">
              <span className="hero-card__label">체중 변화</span>
              <strong className="tabular-nums">{formatWeightChange(report.changeKg)}</strong>
            </div>
            <div className="report-metric">
              <span className="hero-card__label">변화율</span>
              <strong className="tabular-nums">
                {report.changePercent == null
                  ? "-"
                  : `${report.changePercent > 0 ? "+" : ""}${report.changePercent.toFixed(1)}%`}
              </strong>
            </div>
            <div className="report-metric">
              <span className="hero-card__label">목표 달성률</span>
              <strong className="tabular-nums">
                {report.goalProgressPercent == null
                  ? "-"
                  : `${report.goalProgressPercent.toFixed(1)}%`}
              </strong>
              {targetWeightKg == null && (
                <span className="report-metric__hint">목표 체중을 설정하면 확인할 수 있어요.</span>
              )}
            </div>
            <div className="report-metric">
              <span className="hero-card__label">정량 급여율</span>
              <strong className="tabular-nums">
                {report.mealNormalRate == null ? "-" : `${report.mealNormalRate.toFixed(1)}%`}
              </strong>
            </div>
            <div className="report-metric">
              <span className="hero-card__label">간식 횟수</span>
              <strong className="tabular-nums">{report.treatCount}회</strong>
            </div>
          </div>

          {report.careGuide && (
            <div className="notice notice--warning" role="status">
              <span className="notice__body">
                <Icon name="alert" size={16} />
                {report.careGuide}
              </span>
            </div>
          )}

          {report.insights.length > 0 && (
            <ul className="insight-list">
              {report.insights.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
