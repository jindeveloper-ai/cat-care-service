import { useMemo, useState, type FormEvent } from "react";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Field } from "../ui/Field";
import { Icon, type IconName } from "../ui/Icon";
import type { HeroCatSnapshot } from "./HeroSection";
import type {
  ActionResult,
  CatHealthLog,
  CatHealthLogInput,
  CatReminder,
  CatReminderInput,
  MealPortion,
  ReminderCategory,
  RepeatRule,
} from "../../features/mypage/mypage.types";
import { ReminderModal } from "../../features/reminders/ReminderModal";
import { MEAL_PORTION_LABELS, getTodayKst } from "../../features/mypage/mypage.validation";
import { buildReportSummary, type ReportPeriod, type WeightPoint } from "../../lib/report";

interface HomeBodySectionProps {
  isAuthenticated: boolean;
  cat: HeroCatSnapshot;
  logs: CatHealthLog[];
  reminders: CatReminder[];
  onNavigate: (path: string) => void;
  onSaveLog: (input: CatHealthLogInput) => Promise<ActionResult>;
  onAddReminder: (input: CatReminderInput) => Promise<ActionResult>;
  onSeedReminders: () => Promise<ActionResult>;
  onCompleteReminder: (reminder: CatReminder) => Promise<ActionResult>;
}

type QuickTab = "WEIGHT" | "MEAL" | "TREAT";

const TREAT_PRESETS = ["츄르", "동결건조", "습식캔", "트릿"] as const;

const REPEAT_LABELS: Record<RepeatRule, string> = {
  NONE: "한 번만",
  DAILY: "매일",
  WEEKLY: "매주",
  MONTHLY: "매월",
};

const CATEGORY_ICON: Record<ReminderCategory, IconName> = {
  MEAL: "restaurant",
  WEIGH_IN: "scale",
  CARE: "medication",
};

const PREVIEW_LOGS: CatHealthLog[] = [
  { logId: "p1", logDate: getTodayKst(), logType: "WEIGHT", weightKg: 6.35, mealPortion: "NORMAL" },
  {
    logId: "p2",
    logDate: offsetDate(-2),
    logType: "WEIGHT",
    weightKg: 6.4,
    mealPortion: "NORMAL",
  },
  {
    logId: "p3",
    logDate: offsetDate(-5),
    logType: "WEIGHT",
    weightKg: 6.45,
    mealPortion: "HIGH",
  },
  { logId: "p4", logDate: offsetDate(-1), logType: "TREAT", treatTag: "동결건조" },
];

const PREVIEW_REMINDERS: CatReminder[] = [
  {
    reminderId: "pre_1",
    category: "MEAL",
    title: "저녁 사료 정량 급여",
    scheduledAt: `${getTodayKst()}T19:00:00+09:00`,
    repeatRule: "DAILY",
    isEnabled: true,
    memo: "권장 칼로리에 맞춰 정량 급여",
  },
  {
    reminderId: "pre_2",
    category: "WEIGH_IN",
    title: "매주 일요일 체중 재기",
    scheduledAt: `${offsetDate(3)}T09:00:00+09:00`,
    repeatRule: "WEEKLY",
    isEnabled: true,
    memo: "아침 밥 먹기 전 공복 측정",
  },
];

function offsetDate(deltaDays: number): string {
  const base = new Date(`${getTodayKst()}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() + deltaDays);
  return base.toISOString().slice(0, 10);
}

function isCompletedTodayKst(iso?: string | null): boolean {
  if (!iso) return false;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  const completedDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  return completedDate === getTodayKst();
}

function formatReminderTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function WeightSparkChart({
  points,
  targetWeightKg,
  unitLabel,
}: {
  points: WeightPoint[];
  targetWeightKg: number;
  unitLabel: "일평균" | "월평균";
}) {
  const width = 320;
  const height = 132;
  const padX = 24;
  const padY = 18;

  const values = [...points.map((p) => p.weightKg), targetWeightKg];
  const minVal = Math.min(...values) - 0.15;
  const maxVal = Math.max(...values) + 0.15;
  const span = Math.max(0.2, maxVal - minVal);

  const toX = (idx: number) =>
    points.length === 1
      ? width / 2
      : padX + (idx / (points.length - 1)) * (width - padX * 2);
  const toY = (val: number) => padY + ((maxVal - val) / span) * (height - padY * 2 - 14);

  const targetY = toY(targetWeightKg);
  const polyline = points.map((p, i) => `${toX(i).toFixed(1)},${toY(p.weightKg).toFixed(1)}`).join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="report-chart"
      role="img"
      aria-label={`체중 추이 그래프, 최근 ${points[points.length - 1]?.weightKg.toFixed(2)}kg, 목표 ${targetWeightKg.toFixed(2)}kg`}
    >
      <line
        x1={padX}
        y1={targetY}
        x2={width - padX}
        y2={targetY}
        stroke="#12B886"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <text x={width - padX} y={Math.max(12, targetY - 5)} textAnchor="end" className="report-chart__target">
        목표 {targetWeightKg.toFixed(2)}kg
      </text>

      {points.length >= 2 && (
        <polyline
          fill="none"
          stroke="#E86A17"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />
      )}

      {points.map((p, i) => {
        const cx = toX(i);
        const cy = toY(p.weightKg);
        return (
          <g key={p.key}>
            <circle cx={cx} cy={cy} r="4" fill="#FFFFFF" stroke="#E86A17" strokeWidth="2.5">
              <title>{`${p.label}: ${unitLabel} ${p.weightKg.toFixed(2)}kg (${p.sampleCount}회)`}</title>
            </circle>
            <text x={cx} y={Math.max(12, cy - 8)} textAnchor="middle" className="report-chart__axis">
              {p.weightKg.toFixed(2)}kg
            </text>
            <text x={cx} y={height - 4} textAnchor="middle" className="report-chart__axis">
              {p.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function HomeBodySection({
  isAuthenticated,
  cat,
  logs,
  reminders,
  onNavigate,
  onSaveLog,
  onAddReminder,
  onSeedReminders,
  onCompleteReminder,
}: HomeBodySectionProps) {
  // 1. Quick Log state
  const today = getTodayKst();
  const [quickTab, setQuickTab] = useState<QuickTab>("WEIGHT");
  const [logDate, setLogDate] = useState(today);
  const [weightInput, setWeightInput] = useState("");
  const [mealPortion, setMealPortion] = useState<MealPortion>("NORMAL");
  const [treatTag, setTreatTag] = useState<string>("츄르");
  const [savingLog, setSavingLog] = useState(false);
  const [logFeedback, setLogFeedback] = useState<{
    tone: "green" | "warning" | "danger";
    text: string;
  } | null>(null);

  // 2. Reminders state
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [busyReminderId, setBusyReminderId] = useState<string | null>(null);
  const [seedingReminders, setSeedingReminders] = useState(false);
  const [reminderNotice, setReminderNotice] = useState<string | null>(null);

  // 3. Report state
  const [reportPeriod, setReportPeriod] = useState<ReportPeriod>("WEEKLY");

  const effectiveLogs = isAuthenticated ? logs : PREVIEW_LOGS;
  const activeReminders = useMemo(() => {
    const source = isAuthenticated ? reminders : PREVIEW_REMINDERS;
    return source
      .filter((item) => item.isEnabled && !isCompletedTodayKst(item.lastCompletedAt))
      .slice(0, 5);
  }, [isAuthenticated, reminders]);

  const hasDailyScheduledForTomorrow = useMemo(
    () =>
      isAuthenticated &&
      reminders.some(
        (item) =>
          item.isEnabled &&
          item.repeatRule === "DAILY" &&
          isCompletedTodayKst(item.lastCompletedAt),
      ),
    [isAuthenticated, reminders],
  );

  const report = useMemo(
    () => buildReportSummary(effectiveLogs, reportPeriod),
    [effectiveLogs, reportPeriod],
  );

  const parsedWeight = weightInput.trim() ? Number(weightInput) : null;
  const weightDeltaPreview =
    parsedWeight != null && !Number.isNaN(parsedWeight) && parsedWeight >= 0.5 && parsedWeight <= 25
      ? Number((parsedWeight - cat.currentWeightKg).toFixed(2))
      : null;

  const handleQuickLogSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLogFeedback(null);

    if (!isAuthenticated) {
      setLogFeedback({
        tone: "warning",
        text: "로그인하면 3초 기록이 내 계정에 안전하게 저장돼요.",
      });
      return;
    }

    if (!logDate || logDate > today) {
      setLogFeedback({
        tone: "danger",
        text: "오늘 또는 이전 날짜만 기록할 수 있어요.",
      });
      return;
    }

    const input: CatHealthLogInput = {
      logDate,
      logType: quickTab,
    };

    if (quickTab === "WEIGHT") {
      if (parsedWeight == null || Number.isNaN(parsedWeight) || parsedWeight < 0.5 || parsedWeight > 25) {
        setLogFeedback({
          tone: "danger",
          text: "체중은 0.5kg에서 25kg 사이 숫자로 입력해 주세요.",
        });
        return;
      }
      input.weightKg = Number(parsedWeight.toFixed(2));
    } else if (quickTab === "MEAL") {
      input.mealPortion = mealPortion;
    } else {
      if (!treatTag.trim()) {
        setLogFeedback({ tone: "danger", text: "간식 종류를 선택해 주세요." });
        return;
      }
      input.treatTag = treatTag.trim();
    }

    setSavingLog(true);
    const res = await onSaveLog(input);
    setSavingLog(false);

    if (!res.ok) {
      setLogFeedback({
        tone: "danger",
        text: res.error ?? "기록을 저장하지 못했어요. 다시 눌러 주세요.",
      });
      return;
    }

    if (quickTab === "WEIGHT" && input.weightKg != null) {
      const remaining = Math.max(0, input.weightKg - cat.targetWeightKg);
      const diff = Number((input.weightKg - cat.currentWeightKg).toFixed(2));
      const diffText =
        diff < 0
          ? `지난번보다 ${Math.abs(diff).toFixed(2)}kg 줄었어요!`
          : diff > 0
            ? `지난번보다 ${diff.toFixed(2)}kg 늘었어요.`
            : "지난번 체중을 유지했어요.";
      setLogFeedback({
        tone: "green",
        text: `${diffText} 목표까지 ${remaining.toFixed(2)}kg 남았어요.`,
      });
      setWeightInput("");
    } else {
      setLogFeedback({ tone: "green", text: "오늘 기록을 3초 만에 저장했어요!" });
    }
  };

  const handleComplete = async (reminder: CatReminder) => {
    setReminderNotice(null);
    if (!isAuthenticated) {
      onNavigate("/login");
      return;
    }
    setBusyReminderId(reminder.reminderId);
    const res = await onCompleteReminder(reminder);
    setBusyReminderId(null);
    setReminderNotice(res.ok ? (res.message ?? "완료했어요.") : (res.error ?? "처리하지 못했어요."));
  };

  return (
    <div className="home-body">
      {/* 1. 3-second Quick Log (FR-LOG-001) */}
      <section className="body-card" aria-labelledby="quick-log-heading">
        <div className="section-head">
          <div>
            <h2 id="quick-log-heading">3초 빠른 기록</h2>
            <p className="section-head__sub">체중·식사·간식 중 하나만 골라도 바로 저장돼요.</p>
          </div>
          <Button variant="ghost" size="s" onClick={() => onNavigate("/log")}>
            상세 기록
          </Button>
        </div>

        <div className="chip-group" role="tablist" aria-label="빠른 기록 유형">
          <Chip
            label="체중"
            active={quickTab === "WEIGHT"}
            onClick={() => {
              setQuickTab("WEIGHT");
              setLogFeedback(null);
            }}
          />
          <Chip
            label="식사"
            active={quickTab === "MEAL"}
            onClick={() => {
              setQuickTab("MEAL");
              setLogFeedback(null);
            }}
          />
          <Chip
            label="간식"
            active={quickTab === "TREAT"}
            onClick={() => {
              setQuickTab("TREAT");
              setLogFeedback(null);
            }}
          />
        </div>

        <form className="form-stack" onSubmit={handleQuickLogSubmit}>
          <Field id="quick-date" label="기록 날짜" hint="기본 오늘 · 과거 날짜 소급 기록 가능">
            <input
              id="quick-date"
              type="date"
              max={today}
              value={logDate}
              className="input tabular-nums"
              onChange={(event) => {
                setLogDate(event.target.value);
                if (logFeedback) setLogFeedback(null);
              }}
            />
          </Field>

          {quickTab === "WEIGHT" ? (
            <Field
              id="quick-weight"
              label="오늘 체중 (kg)"
              hint={
                weightDeltaPreview != null
                  ? `직전(${cat.currentWeightKg.toFixed(2)}kg) 대비 ${
                      weightDeltaPreview > 0
                        ? `+${weightDeltaPreview.toFixed(2)}`
                        : weightDeltaPreview.toFixed(2)
                    }kg`
                  : `현재 기록된 체중은 ${cat.currentWeightKg.toFixed(2)}kg예요.`
              }
            >
              <input
                id="quick-weight"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.5"
                max="25"
                placeholder={`예: ${(cat.currentWeightKg - 0.05).toFixed(2)}`}
                value={weightInput}
                className="input tabular-nums"
                onChange={(event) => setWeightInput(event.target.value)}
              />
            </Field>
          ) : quickTab === "MEAL" ? (
            <div className="field">
              <span className="field__label">오늘 식사량</span>
              <div className="chip-group">
                {(Object.keys(MEAL_PORTION_LABELS) as MealPortion[]).map((key) => (
                  <Chip
                    key={key}
                    label={MEAL_PORTION_LABELS[key]}
                    active={mealPortion === key}
                    onClick={() => setMealPortion(key)}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="field">
              <span className="field__label">오늘 준 간식</span>
              <div className="chip-group">
                {TREAT_PRESETS.map((tag) => (
                  <Chip
                    key={tag}
                    label={tag}
                    active={treatTag === tag}
                    onClick={() => setTreatTag(tag)}
                  />
                ))}
              </div>
            </div>
          )}

          {logFeedback && (
            <div className={`notice notice--${logFeedback.tone}`} role="status">
              <span className="notice__body">
                <Icon name={logFeedback.tone === "green" ? "check" : "alert"} size={16} />
                {logFeedback.text}
              </span>
              {!isAuthenticated && (
                <Button variant="secondary" size="s" onClick={() => onNavigate("/login")}>
                  로그인
                </Button>
              )}
            </div>
          )}

          <Button type="submit" variant="primary" size="l" fullWidth loading={savingLog}>
            3초 만에 기록하기
          </Button>
        </form>
      </section>

      {/* 2. Upcoming Recurring Reminders (FR-SCH-001) */}
      <section className="body-card" aria-labelledby="reminders-heading">
        <div className="section-head">
          <div>
            <h2 id="reminders-heading">다가오는 알림</h2>
            <p className="section-head__sub">완료하면 목록에서 사라지고, 매일 알림은 내일 자동 추가돼요.</p>
          </div>
          <Button
            variant="secondary"
            size="s"
            onClick={() => {
              if (!isAuthenticated) {
                onNavigate("/login");
                return;
              }
              setIsReminderModalOpen(true);
            }}
          >
            <Icon name="add" size={16} />
            알림 추가
          </Button>
        </div>

        {reminderNotice && (
          <div className="notice notice--green" role="status">
            <span className="notice__body">
              <Icon name="check" size={16} />
              {reminderNotice}
            </span>
          </div>
        )}

        {activeReminders.length === 0 ? (
          <div className="empty-card">
            <p>
              {hasDailyScheduledForTomorrow
                ? "오늘 알림을 모두 완료했어요! 매일 알림은 내일 자동으로 다시 떠요."
                : "다가오는 알림이 없어요. 새 알림을 추가하거나 기본 루틴을 켜볼까요?"}
            </p>
            <div className="chip-group">
              <Button
                variant="primary"
                size="s"
                onClick={() => {
                  if (!isAuthenticated) {
                    onNavigate("/login");
                    return;
                  }
                  setIsReminderModalOpen(true);
                }}
              >
                <Icon name="add" size={16} />
                새 알림 추가
              </Button>
              {!hasDailyScheduledForTomorrow && (
                <Button
                  variant="secondary"
                  size="s"
                  loading={seedingReminders}
                  onClick={async () => {
                    setSeedingReminders(true);
                    const res = await onSeedReminders();
                    setSeedingReminders(false);
                    setReminderNotice(
                      res.ok ? (res.message ?? "등록했어요.") : (res.error ?? "실패했어요."),
                    );
                  }}
                >
                  기본 루틴 추가
                </Button>
              )}
            </div>
          </div>
        ) : (
          <ul className="list-rows">
            {activeReminders.map((item) => (
              <li key={item.reminderId} className="list-row">
                <span className="list-row__icon" aria-hidden="true">
                  <Icon name={CATEGORY_ICON[item.category]} size={20} />
                </span>
                <div className="list-row__main">
                  <div className="list-row__title-row">
                    <strong>{item.title}</strong>
                    <Badge tone="brand">{REPEAT_LABELS[item.repeatRule]}</Badge>
                  </div>
                  <span className="list-row__sub tabular-nums">
                    {formatReminderTime(item.scheduledAt)}
                    {item.memo ? ` · ${item.memo}` : ""}
                  </span>
                </div>
                <Button
                  variant="secondary"
                  size="s"
                  loading={busyReminderId === item.reminderId}
                  onClick={() => handleComplete(item)}
                >
                  완료
                </Button>
              </li>
            ))}
          </ul>
        )}

        <p className="body-card__footnote">
          <Icon name="notifications" size={16} />
          <span>알림을 켜면 밥 시간과 체중 측정일을 놓치지 않아요.</span>
        </p>
      </section>

      {/* 3. Weekly / Monthly Weight & Diet Report (FR-RPT-001) */}
      <section className="body-card body-card--full" aria-labelledby="report-heading">
        <div className="section-head">
          <div>
            <h2 id="report-heading">체중·식단 리포트</h2>
            <p className="section-head__sub">
              {isAuthenticated
                ? "저장된 기록을 기준으로 실시간 집계해요."
                : "샘플 리포트예요. 로그인하면 내 고양이 기록으로 바로 그려져요."}
            </p>
          </div>
          <div className="segmented segmented--compact" role="tablist" aria-label="리포트 기간">
            <button
              type="button"
              role="tab"
              aria-selected={reportPeriod === "WEEKLY"}
              className={`segmented__btn${reportPeriod === "WEEKLY" ? " segmented__btn--active" : ""}`}
              onClick={() => setReportPeriod("WEEKLY")}
            >
              최근 7일
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={reportPeriod === "MONTHLY"}
              className={`segmented__btn${reportPeriod === "MONTHLY" ? " segmented__btn--active" : ""}`}
              onClick={() => setReportPeriod("MONTHLY")}
            >
              월간
            </button>
          </div>
        </div>

        <div className="report-grid">
          <div className="report-chart-box">
            {report.weightPoints.length >= 1 ? (
              <WeightSparkChart
                points={report.weightPoints}
                targetWeightKg={cat.targetWeightKg}
                unitLabel={report.unitLabel}
              />
            ) : (
              <div className="empty-card">
                <Icon name="barChart" size={24} />
                <p>아직 기록이 없어요. 오늘 체중이나 밥부터 가볍게 남겨볼까요?</p>
              </div>
            )}
          </div>

          <div className="report-side">
            <div className="hero-card__metrics">
              <div className="hero-card__metric">
                <span className="hero-card__label">기간 변화</span>
                <strong className="hero-card__value tabular-nums">
                  {report.changeKg != null
                    ? `${report.changeKg > 0 ? `+${report.changeKg.toFixed(2)}` : report.changeKg.toFixed(2)}kg`
                    : "-"}
                </strong>
              </div>
              <div className="hero-card__metric">
                <span className="hero-card__label">정량 급여율</span>
                <strong className="hero-card__value tabular-nums">
                  {report.mealNormalRate != null ? `${report.mealNormalRate}%` : "-"}
                </strong>
              </div>
              <div className="hero-card__metric">
                <span className="hero-card__label">간식 횟수</span>
                <strong className="hero-card__value tabular-nums">{report.treatCount}회</strong>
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

      <ReminderModal
        open={isReminderModalOpen}
        onClose={() => setIsReminderModalOpen(false)}
        onSave={async (input) => {
          const res = await onAddReminder(input);
          if (res.ok && res.message) setReminderNotice(res.message);
          return res;
        }}
      />
    </div>
  );
}
