import { useEffect, useState, type FormEvent } from "react";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Field } from "../ui/Field";
import { Icon } from "../ui/Icon";
import type { HeroCatSnapshot } from "./HeroSection";
import type {
  ActionResult,
  CatHealthLogInput,
  MealPortion,
} from "../../features/mypage/mypage.types";
import { MEAL_PORTION_LABELS, getTodayKst } from "../../features/mypage/mypage.validation";

export type QuickLogType = "WEIGHT" | "MEAL" | "TREAT";

interface QuickLogSectionProps {
  isAuthenticated: boolean;
  cat: HeroCatSnapshot;
  onNavigate: (path: string) => void;
  onSaveLog: (input: CatHealthLogInput) => Promise<ActionResult>;
  initialTab: QuickLogType;
  headingId: string;
  title: string;
  description: string;
  onShowDetails?: () => void;
}

const TREAT_PRESETS = ["츄르", "동결건조", "습식캔", "트릿"] as const;

export function QuickLogSection({
  isAuthenticated,
  cat,
  onNavigate,
  onSaveLog,
  initialTab,
  headingId,
  title,
  description,
  onShowDetails,
}: QuickLogSectionProps) {
  const today = getTodayKst();
  const [quickTab, setQuickTab] = useState(initialTab);
  const [logDate, setLogDate] = useState(today);
  const [weightInput, setWeightInput] = useState("");
  const [mealPortion, setMealPortion] = useState<MealPortion>("NORMAL");
  const [treatTag, setTreatTag] = useState<string>("츄르");
  const [savingLog, setSavingLog] = useState(false);
  const [logFeedback, setLogFeedback] = useState<{
    tone: "green" | "warning" | "danger";
    text: string;
  } | null>(null);

  useEffect(() => {
    setQuickTab(initialTab);
  }, [initialTab]);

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

  return (
    <section className="body-card" aria-labelledby={headingId}>
      <div className="section-head">
        <div>
          <h2 id={headingId}>{title}</h2>
          <p className="section-head__sub">{description}</p>
        </div>
        {onShowDetails && (
          <Button variant="ghost" size="s" onClick={onShowDetails}>
            상세 기록
          </Button>
        )}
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
  );
}
