import { useEffect, useState, type FormEvent } from "react";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Field } from "../ui/Field";
import { Icon, type IconName } from "../ui/Icon";
import type { HeroCatSnapshot } from "./HeroSection";
import type {
  ActionResult,
  BodyCondition,
  CatProfileInput,
} from "../../features/mypage/mypage.types";
import { getTodayKst } from "../../features/mypage/mypage.validation";
import { calculateRecommendedKcal } from "../../lib/calorie";

interface WeightGuideBodySectionProps {
  isAuthenticated: boolean;
  cat: HeroCatSnapshot;
  onNavigate: (path: string) => void;
  onUpdateCatProfile: (input: CatProfileInput) => Promise<ActionResult>;
}

const BODY_CONDITIONS: ReadonlyArray<{ value: BodyCondition; label: string }> = [
  { value: "UNDERWEIGHT", label: "마름" },
  { value: "IDEAL", label: "적정" },
  { value: "OVERWEIGHT", label: "통통" },
  { value: "OBESE", label: "뚱냥이" },
];

const SAFE_PRINCIPLES: ReadonlyArray<{
  icon: IconName;
  badge: string;
  title: string;
  desc: string;
}> = [
  {
    icon: "scale",
    badge: "원칙 1",
    title: "공복 주 1회 측정 루틴",
    desc: "매주 같은 요일·아침 식사 전 공복에 재면 오차가 줄어요. 하루에 여러 번 재도 1일 평균값으로 깔끔하게 집계돼요.",
  },
  {
    icon: "trendingDown",
    badge: "원칙 2",
    title: "주간 2% · 월간 5% 이내 감량",
    desc: "갑작스러운 절식은 위험해요. 주간 2% 또는 월간 5%를 초과해 빠르게 줄면 안전한 감량을 위해 수의사와 상담해 주세요.",
  },
  {
    icon: "restaurant",
    badge: "원칙 3",
    title: "정량 급여와 간식 10% 원칙",
    desc: "일일 권장 칼로리(RER/DER)를 기준으로 정량 급여를 지키고, 츄르·동결건조 등 간식은 하루 권장량의 10% 이내로 챙겨요.",
  },
];

export function WeightGuideBodySection({
  isAuthenticated,
  cat,
  onNavigate,
  onUpdateCatProfile,
}: WeightGuideBodySectionProps) {
  const currentMonth = getTodayKst().slice(0, 7);

  const [name, setName] = useState(cat.name);
  const [targetWeight, setTargetWeight] = useState(
    cat.targetWeightKg ? String(cat.targetWeightKg) : "",
  );
  const [bodyCondition, setBodyCondition] = useState<BodyCondition>(
    cat.bodyCondition ?? "OVERWEIGHT",
  );
  const [neutered, setNeutered] = useState(cat.neutered);
  const [birthYearMonth, setBirthYearMonth] = useState(cat.birthYearMonth ?? "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "green" | "warning" | "danger";
    text: string;
  } | null>(null);

  useEffect(() => {
    setName(cat.name);
    setTargetWeight(cat.targetWeightKg ? String(cat.targetWeightKg) : "");
    setBodyCondition(cat.bodyCondition ?? "OVERWEIGHT");
    setNeutered(cat.neutered);
    setBirthYearMonth(cat.birthYearMonth ?? "");
  }, [cat.name, cat.targetWeightKg, cat.bodyCondition, cat.neutered, cat.birthYearMonth]);

  const parsedTarget = targetWeight.trim() ? Number(targetWeight) : null;
  const validTarget =
    parsedTarget != null && !Number.isNaN(parsedTarget) && parsedTarget >= 0.5 && parsedTarget <= 25
      ? parsedTarget
      : null;

  const remainingKg =
    validTarget != null ? Math.max(0, Number((cat.currentWeightKg - validTarget).toFixed(2))) : null;
  const previewKcal = calculateRecommendedKcal({
    currentWeightKg: cat.currentWeightKg,
    targetWeightKg: validTarget,
    neutered,
  });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);

    if (!isAuthenticated) {
      setFeedback({
        tone: "warning",
        text: "로그인하면 우리 고양이 목표 체중과 체형이 계정에 바로 저장돼요.",
      });
      return;
    }

    if (!name.trim()) {
      setFeedback({ tone: "danger", text: "고양이 이름을 입력해 주세요." });
      return;
    }
    if (name.trim().length > 20) {
      setFeedback({ tone: "danger", text: "이름은 20자 이내로 입력해 주세요." });
      return;
    }
    if (targetWeight.trim() && validTarget == null) {
      setFeedback({
        tone: "danger",
        text: "고양이 체중은 0.5kg에서 25kg 사이로 입력해 주세요.",
      });
      return;
    }
    if (birthYearMonth && birthYearMonth > currentMonth) {
      setFeedback({ tone: "danger", text: "현재보다 이전 날짜로 선택해 주세요." });
      return;
    }

    setSaving(true);
    const res = await onUpdateCatProfile({
      name: name.trim(),
      targetWeightKg: validTarget,
      bodyCondition,
      neutered,
      birthYearMonth: birthYearMonth || null,
    });
    setSaving(false);

    setFeedback({
      tone: res.ok ? "green" : "danger",
      text: res.ok
        ? (res.message ?? "고양이 프로필과 목표 체중을 저장했어요.")
        : (res.error ?? "잠시 저장하지 못했어요. 다시 시도해 주세요."),
    });
  };

  return (
    <div className="home-body">
      {/* 1. Cat Profile & Target Weight Setting (FR-CAT-001) */}
      <section className="body-card" aria-labelledby="cat-goal-heading">
        <div className="section-head">
          <div>
            <h2 id="cat-goal-heading">내 고양이 목표 체중·체형 설정</h2>
            <p className="section-head__sub">
              사진 비교 결과를 바탕으로 목표 체중과 체형을 바로 저장해 보세요.
            </p>
          </div>
          <Badge tone="green">프로필 설정</Badge>
        </div>

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <Field id="cat-name" label="고양이 이름 (필수)">
              <input
                id="cat-name"
                type="text"
                maxLength={20}
                placeholder="예: 모찌"
                value={name}
                className="input"
                onChange={(event) => {
                  setName(event.target.value);
                  if (feedback) setFeedback(null);
                }}
              />
            </Field>

            <Field id="cat-target-kg" label="목표 체중 (kg)">
              <input
                id="cat-target-kg"
                type="number"
                inputMode="decimal"
                step="0.05"
                min="0.5"
                max="25"
                placeholder="예: 5.20"
                value={targetWeight}
                className="input tabular-nums"
                onChange={(event) => {
                  setTargetWeight(event.target.value);
                  if (feedback) setFeedback(null);
                }}
              />
            </Field>
          </div>

          <div className="field">
            <span className="field__label">체형 단계</span>
            <div className="chip-group" role="group" aria-label="고양이 체형 선택">
              {BODY_CONDITIONS.map((item) => (
                <Chip
                  key={item.value}
                  label={item.label}
                  active={bodyCondition === item.value}
                  onClick={() => setBodyCondition(item.value)}
                />
              ))}
            </div>
          </div>

          <div className="form-grid">
            <Field id="cat-birth" label="출생 연월 (선택)" hint="추정 연월도 괜찮아요">
              <input
                id="cat-birth"
                type="month"
                max={currentMonth}
                value={birthYearMonth}
                className="input tabular-nums"
                onChange={(event) => {
                  setBirthYearMonth(event.target.value);
                  if (feedback) setFeedback(null);
                }}
              />
            </Field>

            <div className="field">
              <span className="field__label">중성화 여부</span>
              <label className="checkbox-row guide-neutered-box">
                <input
                  type="checkbox"
                  checked={neutered}
                  onChange={(event) => setNeutered(event.target.checked)}
                />
                <span>중성화 완료</span>
              </label>
              <p className="field__hint">권장 칼로리 계산에 반영돼요</p>
            </div>
          </div>

          <div className="hero-card__metrics">
            <div className="hero-card__metric">
              <span className="hero-card__label">현재 체중</span>
              <strong className="hero-card__value tabular-nums">
                {cat.currentWeightKg.toFixed(2)}kg
              </strong>
            </div>
            <div className="hero-card__metric">
              <span className="hero-card__label">남은 감량</span>
              <strong className="hero-card__value hero-card__value--muted tabular-nums">
                {remainingKg != null ? `${remainingKg.toFixed(2)}kg` : "-"}
              </strong>
            </div>
            <div className="hero-card__metric">
              <span className="hero-card__label">하루 권장</span>
              <strong className="hero-card__value tabular-nums">
                {previewKcal != null ? `${previewKcal}kcal` : "-"}
              </strong>
            </div>
          </div>

          {feedback && (
            <div className={`notice notice--${feedback.tone}`} role="status">
              <span className="notice__body">
                <Icon name={feedback.tone === "green" ? "check" : "alert"} size={16} />
                {feedback.text}
              </span>
              {!isAuthenticated && (
                <Button variant="secondary" size="s" onClick={() => onNavigate("/login")}>
                  로그인
                </Button>
              )}
            </div>
          )}

          <Button type="submit" variant="primary" size="l" fullWidth loading={saving}>
            목표 체중·체형 저장하기
          </Button>
        </form>
      </section>

      {/* 2. Safe Weight Loss 3 Principles (FR-RPT-001, FR-LOG-001, DEC-03) */}
      <section className="body-card" aria-labelledby="safe-principles-heading">
        <div className="section-head">
          <div>
            <h2 id="safe-principles-heading">안전 감량 3원칙</h2>
            <p className="section-head__sub">
              무리한 다이어트를 막고 건강하게 목표 체중에 도달하는 기본 기준이에요.
            </p>
          </div>
          <Badge tone="brand">참고 가이드</Badge>
        </div>

        <ul className="list-rows">
          {SAFE_PRINCIPLES.map((item) => (
            <li key={item.badge} className="list-row list-row--top">
              <span className="list-row__icon" aria-hidden="true">
                <Icon name={item.icon} size={20} />
              </span>
              <div className="list-row__main">
                <div className="list-row__title-row">
                  <Badge tone="green">{item.badge}</Badge>
                  <strong>{item.title}</strong>
                </div>
                <p className="principle-desc">{item.desc}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="notice notice--warning">
          <span className="notice__body">
            <Icon name="alert" size={16} />
            권장 칼로리와 감량 기준은 체중 관리 참고용이에요. 질병 진단·처방이 아니므로 식욕
            부진·구토·무기력 등 이상 증상이 있으면 수의사 선생님과 상담해 주세요.
          </span>
        </div>
      </section>
    </div>
  );
}
