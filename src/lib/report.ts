import type { CatHealthLog } from "../features/mypage/mypage.types";
import { getTodayKst } from "../features/mypage/mypage.validation";

export type ReportPeriod = "WEEKLY" | "MONTHLY";

export interface WeightPoint {
  key: string;
  label: string;
  tooltipLabel?: string;
  weightKg: number;
  sampleCount: number;
}

export interface ReportSummary {
  period: ReportPeriod;
  unitLabel: "일평균" | "월평균";
  recordedDays: number;
  weightPoints: WeightPoint[];
  changeKg: number | null;
  changePercent: number | null;
  mealNormalRate: number | null;
  treatCount: number;
  insights: string[];
  careGuide: string | null;
}

export interface ReportPageSummary {
  period: ReportPeriod;
  startDate: string;
  endDate: string;
  recordedDays: number;
  weightRecordCount: number;
  weightPoints: WeightPoint[];
  firstWeightKg: number | null;
  lastWeightKg: number | null;
  changeKg: number | null;
  changePercent: number | null;
  goalProgressPercent: number | null;
  mealNormalRate: number | null;
  treatCount: number;
  insights: string[];
  careGuide: string | null;
}

function daysAgoKst(days: number): string {
  const base = new Date(`${getTodayKst()}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() - days);
  return base.toISOString().slice(0, 10);
}

function monthsAgoFirstDayKst(monthsBack: number): string {
  const today = getTodayKst();
  const year = Number(today.slice(0, 4));
  const monthIndex = Number(today.slice(5, 7)) - 1;
  const start = new Date(Date.UTC(year, monthIndex - monthsBack, 1));
  return start.toISOString().slice(0, 10);
}

export function buildReportSummary(
  logs: CatHealthLog[],
  period: ReportPeriod,
): ReportSummary {
  const today = getTodayKst();
  const startDate = period === "WEEKLY" ? daysAgoKst(6) : monthsAgoFirstDayKst(5);
  const unitLabel = period === "WEEKLY" ? "일평균" : "월평균";

  const scoped = logs.filter((item) => item.logDate >= startDate && item.logDate <= today);
  const recordedDays = new Set(scoped.map((item) => item.logDate)).size;

  // WEEKLY -> 1-day average per date; MONTHLY -> 1-month average per YYYY-MM (up to recent 6 months)
  const buckets = new Map<string, { label: string; sum: number; count: number }>();
  for (const item of scoped) {
    if (item.weightKg == null) continue;
    const key = period === "WEEKLY" ? item.logDate : item.logDate.slice(0, 7);
    const label =
      period === "WEEKLY"
        ? item.logDate.slice(5)
        : `${Number(item.logDate.slice(5, 7))}월`;
    const prev = buckets.get(key) ?? { label, sum: 0, count: 0 };
    buckets.set(key, {
      label: prev.label,
      sum: prev.sum + item.weightKg,
      count: prev.count + 1,
    });
  }

  const weightPoints: WeightPoint[] = Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, { label, sum, count }]) => ({
      key,
      label,
      weightKg: Number((sum / count).toFixed(2)),
      sampleCount: count,
    }));

  let changeKg: number | null = null;
  let changePercent: number | null = null;
  if (weightPoints.length >= 2) {
    const first = weightPoints[0].weightKg;
    const last = weightPoints[weightPoints.length - 1].weightKg;
    changeKg = Number((last - first).toFixed(2));
    changePercent = Number((((last - first) / first) * 100).toFixed(1));
  }

  const mealLogs = scoped.filter((item) => item.mealPortion != null);
  const normalMeals = mealLogs.filter((item) => item.mealPortion === "NORMAL").length;
  const mealNormalRate =
    mealLogs.length > 0 ? Math.round((normalMeals / mealLogs.length) * 100) : null;

  const treatCount = scoped.filter(
    (item) => item.logType === "TREAT" || Boolean(item.treatTag),
  ).length;

  const insights: string[] = [];
  if (recordedDays > 0) {
    const label = period === "WEEKLY" ? "최근 7일" : "최근 6개월";
    insights.push(`${label} 중 ${recordedDays}일 기록했어요. 꾸준히 잘하고 있어요!`);
  }
  if (weightPoints.length === 1) {
    const only = weightPoints[0];
    const nextHint =
      period === "WEEKLY"
        ? "다른 날짜를 기록하면 일별 추이선이 연결돼요."
        : "다른 월 기록이 쌓이면 월별 추이선이 연결돼요.";
    insights.push(
      `${only.label} ${unitLabel} 체중은 ${only.weightKg.toFixed(2)}kg(${only.sampleCount}회 평균)이에요. ${nextHint}`,
    );
  } else if (changeKg != null) {
    if (changeKg < 0) {
      insights.push(
        `${unitLabel} 체중이 ${Math.abs(changeKg).toFixed(2)}kg 줄어 목표에 한 걸음 가까워졌어요.`,
      );
    } else if (changeKg > 0) {
      insights.push(
        `${unitLabel} 체중이 ${changeKg.toFixed(2)}kg 늘었어요. 간식과 정량 급여를 함께 챙겨볼까요?`,
      );
    } else {
      insights.push(`${unitLabel} 체중이 안정적으로 유지되고 있어요.`);
    }
  }
  if (treatCount > 0) {
    insights.push(`이 기간에 간식은 총 ${treatCount}번 기록했어요.`);
  }

  const rapidLossThreshold = period === "WEEKLY" ? -2 : -5;
  const careGuide =
    changePercent != null && changePercent < rapidLossThreshold
      ? "체중이 빠르게 줄고 있어요. 안전한 감량을 위해 수의사 선생님과 상담해 보세요."
      : null;

  return {
    period,
    unitLabel,
    recordedDays,
    weightPoints,
    changeKg,
    changePercent,
    mealNormalRate,
    treatCount,
    insights,
    careGuide,
  };
}

export function buildReportPageSummary(
  logs: CatHealthLog[],
  period: ReportPeriod,
  targetWeightKg: number | null,
  selectedMonth: string,
): ReportPageSummary {
  const today = getTodayKst();
  let startDate = daysAgoKst(6);
  let endDate = today;

  if (period === "MONTHLY") {
    const match = /^(\d{4})-(\d{2})$/.exec(selectedMonth);
    const monthNumber = match ? Number(match[2]) : 0;
    if (!match || monthNumber < 1 || monthNumber > 12 || selectedMonth > today.slice(0, 7)) {
      throw new RangeError("Choose a valid month that is not in the future.");
    }

    startDate = `${selectedMonth}-01`;
    const year = Number(match[1]);
    const lastDay = new Date(Date.UTC(year, monthNumber, 0)).toISOString().slice(0, 10);
    endDate = selectedMonth === today.slice(0, 7) ? today : lastDay;
  }

  const scoped = logs.filter((item) => item.logDate >= startDate && item.logDate <= endDate);
  const recordedDays = new Set(scoped.map((item) => item.logDate)).size;
  const weightLogs = scoped
    .filter(
      (item): item is CatHealthLog & { weightKg: number } =>
        item.logType === "WEIGHT" && item.weightKg != null,
    )
    .sort(
      (a, b) =>
        a.logDate.localeCompare(b.logDate) ||
        (a.createdAt ?? "").localeCompare(b.createdAt ?? "") ||
        a.logId.localeCompare(b.logId),
    );

  const dateCounts = new Map<string, number>();
  for (const item of weightLogs) {
    dateCounts.set(item.logDate, (dateCounts.get(item.logDate) ?? 0) + 1);
  }

  const weightPoints: WeightPoint[] = weightLogs.map((item) => {
    const time = item.createdAt ? new Date(item.createdAt) : null;
    const hasSameDayRecord = (dateCounts.get(item.logDate) ?? 0) > 1;
    const timeLabel =
      hasSameDayRecord && time && !Number.isNaN(time.getTime())
        ? ` ${new Intl.DateTimeFormat("ko-KR", {
            timeZone: "Asia/Seoul",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          }).format(time)}`
        : "";
    return {
      key: item.logId,
      label: `${Number(item.logDate.slice(5, 7))}/${Number(item.logDate.slice(8, 10))}`,
      tooltipLabel: `${Number(item.logDate.slice(5, 7))}/${Number(item.logDate.slice(8, 10))}${timeLabel}`,
      weightKg: item.weightKg,
      sampleCount: 1,
    };
  });
  const firstWeightKg = weightLogs[0]?.weightKg ?? null;
  const lastWeightKg = weightLogs[weightLogs.length - 1]?.weightKg ?? null;
  const hasWeightChange = weightLogs.length >= 2 && firstWeightKg != null && lastWeightKg != null;
  const changeKg = hasWeightChange
    ? Number((lastWeightKg - firstWeightKg).toFixed(2))
    : null;
  const changePercent =
    hasWeightChange && firstWeightKg !== 0
      ? Number((((lastWeightKg - firstWeightKg) / firstWeightKg) * 100).toFixed(1))
      : null;
  const goalRange =
    firstWeightKg != null && targetWeightKg != null
      ? firstWeightKg - targetWeightKg
      : 0;
  const goalProgressPercent =
    firstWeightKg != null &&
    lastWeightKg != null &&
    targetWeightKg != null &&
    goalRange !== 0
      ? Number(
          Math.min(100, Math.max(0, ((firstWeightKg - lastWeightKg) / goalRange) * 100)).toFixed(1),
        )
      : null;

  const mealLogs = scoped.filter((item) => item.mealPortion != null);
  const normalMeals = mealLogs.filter((item) => item.mealPortion === "NORMAL").length;
  const mealNormalRate =
    mealLogs.length > 0 ? Number(((normalMeals / mealLogs.length) * 100).toFixed(1)) : null;
  const treatCount = scoped.filter((item) => item.logType === "TREAT").length;

  const insights: string[] = [];
  if (recordedDays > 0) {
    const label =
      period === "WEEKLY"
        ? "최근 7일"
        : `${Number(selectedMonth.slice(0, 4))}년 ${Number(selectedMonth.slice(5, 7))}월`;
    insights.push(`${label} 중 ${recordedDays}일 기록했어요. 꾸준히 잘하고 있어요!`);
  }
  if (weightLogs.length === 1) {
    insights.push("한 번 더 재면 그래프가 그려져요.");
  } else if (changeKg != null) {
    if (changeKg < 0) {
      insights.push(`체중이 ${Math.abs(changeKg).toFixed(2)}kg 줄어 목표에 한 걸음 가까워졌어요.`);
    } else if (changeKg > 0) {
      insights.push(`체중이 ${changeKg.toFixed(2)}kg 늘었어요. 정량 급여를 함께 챙겨볼까요?`);
    } else {
      insights.push("체중이 안정적으로 유지되고 있어요.");
    }
  }
  if (treatCount > 0) {
    insights.push(`이 기간에 간식은 총 ${treatCount}번 기록했어요.`);
  }

  const rapidLossThreshold = period === "WEEKLY" ? -2 : -5;
  const careGuide =
    changePercent != null && changePercent < rapidLossThreshold
      ? "체중이 빠르게 줄고 있어요. 안전한 감량을 위해 수의사 선생님과 상담해 보세요."
      : null;

  return {
    period,
    startDate,
    endDate,
    recordedDays,
    weightRecordCount: weightLogs.length,
    weightPoints,
    firstWeightKg,
    lastWeightKg,
    changeKg,
    changePercent,
    goalProgressPercent,
    mealNormalRate,
    treatCount,
    insights,
    careGuide,
  };
}
