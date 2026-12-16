import { useState } from "react";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Field } from "../ui/Field";
import { Icon } from "../ui/Icon";
import type { HeroCatSnapshot } from "./HeroSection";
import { calculateRecommendedKcal, calculateRer } from "../../lib/calorie";

type GoalMode = "LOSS" | "NEUTERED_MAINTAIN" | "INTACT_MAINTAIN";

const GOAL_MODES: ReadonlyArray<{
  value: GoalMode;
  label: string;
  factorLabel: string;
}> = [
  { value: "LOSS", label: "감량 목표", factorLabel: "RER×0.8" },
  { value: "NEUTERED_MAINTAIN", label: "중성화 유지", factorLabel: "RER×1.2" },
  { value: "INTACT_MAINTAIN", label: "미중성화 유지", factorLabel: "RER×1.4" },
];

interface KcalGuideHeroProps {
  cat: HeroCatSnapshot;
  onNavigate: (path: string) => void;
}

export function KcalGuideHero({ cat, onNavigate }: KcalGuideHeroProps) {
  const initialMode: GoalMode =
    cat.currentWeightKg > cat.targetWeightKg
      ? "LOSS"
      : cat.neutered
        ? "NEUTERED_MAINTAIN"
        : "INTACT_MAINTAIN";

  const [weightInput, setWeightInput] = useState(cat.currentWeightKg.toFixed(2));
  const [foodKcalInput, setFoodKcalInput] = useState("360");
  const [mode, setMode] = useState<GoalMode>(initialMode);

  const parsedWeight = weightInput.trim() ? Number(weightInput) : null;
  const validWeight =
    parsedWeight != null && !Number.isNaN(parsedWeight) && parsedWeight >= 0.5 && parsedWeight <= 25
      ? parsedWeight
      : null;

  const parsedFoodKcal = foodKcalInput.trim() ? Number(foodKcalInput) : null;
  const validFoodKcal =
    parsedFoodKcal != null &&
    !Number.isNaN(parsedFoodKcal) &&
    parsedFoodKcal >= 100 &&
    parsedFoodKcal <= 800
      ? parsedFoodKcal
      : null;

  const rerKcal = calculateRer(validWeight);
  const derKcal = calculateRecommendedKcal({
    currentWeightKg: validWeight,
    targetWeightKg:
      mode === "LOSS" && validWeight != null ? Math.max(0.5, validWeight - 0.5) : null,
    neutered: mode !== "INTACT_MAINTAIN",
  });
  const treatCapKcal = derKcal != null ? Math.round(derKcal * 0.1) : null;
  const dailyGrams =
    derKcal != null && validFoodKcal != null ? Math.round((derKcal / validFoodKcal) * 100) : null;
  const perMealGrams = dailyGrams != null ? Math.round(dailyGrams / 2) : null;

  const activeMode = GOAL_MODES.find((item) => item.value === mode) ?? GOAL_MODES[0];

  return (
    <section className="hero" aria-labelledby="kcal-guide-hero-heading">
      <div className="hero__copy">
        <Badge tone="brand">
          <Icon name="flame" size={16} />
          <span>케어 가이드 · 권장 칼로리 계산</span>
        </Badge>

        <h1 id="kcal-guide-hero-heading" className="hero__title">
          우리 뚱냥이 하루 급여량,
          <br />
          RER·DER로 3초 만에 계산해요
        </h1>

        <p className="hero__desc">
          현재 체중과 관리 목표, 사료 열량만 입력하면 하루 권장 칼로리와 1끼 적정 급여량(g), 간식
          상한선까지 바로 알려드려요.
        </p>

        <div className="hero__cta-row">
          <Button variant="primary" size="l" onClick={() => onNavigate("/log?type=meal")}>
            <span>오늘 식단 기록하기</span>
            <Icon name="arrowRight" size={20} />
          </Button>
          <Button variant="secondary" size="l" onClick={() => onNavigate("/guide/weight")}>
            체중 관리 기본 보기
          </Button>
        </div>
      </div>

      <article className="hero-card" aria-label="일일 권장 칼로리 즉시 계산기">
        <div className="hero-card__head">
          <div>
            <strong className="hero-card__name">일일 권장 칼로리 계산기</strong>
            <span className="hero-card__meta">
              {cat.name} 기준 · {activeMode.factorLabel}
            </span>
          </div>
          <Badge tone="green">실시간 계산</Badge>
        </div>

        <div className="form-grid">
          <Field
            id="kcal-weight"
            label="현재 체중 (kg)"
            error={
              weightInput.trim() && validWeight == null
                ? "0.5kg에서 25kg 사이로 입력해 주세요."
                : null
            }
          >
            <input
              id="kcal-weight"
              type="number"
              inputMode="decimal"
              step="0.05"
              min="0.5"
              max="25"
              value={weightInput}
              className={`input tabular-nums${weightInput.trim() && validWeight == null ? " input--error" : ""}`}
              onChange={(event) => setWeightInput(event.target.value)}
            />
          </Field>

          <Field
            id="kcal-food"
            label="사료 열량 (kcal/100g)"
            error={
              foodKcalInput.trim() && validFoodKcal == null
                ? "100~800kcal 사이로 입력해 주세요."
                : null
            }
          >
            <input
              id="kcal-food"
              type="number"
              inputMode="numeric"
              step="10"
              min="100"
              max="800"
              value={foodKcalInput}
              className={`input tabular-nums${foodKcalInput.trim() && validFoodKcal == null ? " input--error" : ""}`}
              onChange={(event) => setFoodKcalInput(event.target.value)}
            />
          </Field>
        </div>

        <div className="field">
          <span className="field__label">관리 목표</span>
          <div className="chip-group" role="tablist" aria-label="칼로리 계산 목표 선택">
            {GOAL_MODES.map((item) => (
              <Chip
                key={item.value}
                label={item.label}
                active={mode === item.value}
                onClick={() => setMode(item.value)}
              />
            ))}
          </div>
        </div>

        <div className="hero-card__metrics">
          <div className="hero-card__metric">
            <span className="hero-card__label">기초 대사(RER)</span>
            <strong className="hero-card__value hero-card__value--muted tabular-nums">
              {rerKcal != null ? `${rerKcal}kcal` : "-"}
            </strong>
          </div>
          <div className="hero-card__metric hero-card__metric--accent">
            <span className="hero-card__label">하루 권장(DER)</span>
            <strong className="hero-card__value hero-card__value--green tabular-nums">
              {derKcal != null ? `${derKcal}kcal` : "-"}
            </strong>
          </div>
          <div className="hero-card__metric">
            <span className="hero-card__label">간식 상한(10%)</span>
            <strong className="hero-card__value tabular-nums">
              {treatCapKcal != null ? `${treatCapKcal}kcal` : "-"}
            </strong>
          </div>
        </div>

        <div className="guide-hero__box" role="status" aria-live="polite">
          {dailyGrams != null && perMealGrams != null ? (
            <>
              <p className="guide-hero__summary tabular-nums">
                하루 권장 사료량 {dailyGrams}g · 2끼 기준 1회 {perMealGrams}g
              </p>
              <p className="guide-hero__cue tabular-nums">
                사료 {validFoodKcal}kcal/100g 기준이에요. 간식을 줬다면 그만큼 사료량을 조금
                줄여 주세요.
              </p>
            </>
          ) : (
            <p className="guide-hero__cue">
              체중(0.5~25kg)과 사료 100g당 열량(100~800kcal)을 입력하면 적정 급여량을 바로 계산해요.
            </p>
          )}
        </div>

        <p className="hero-card__footnote">
          RER = 70 × 체중^0.75, 감량 목표 DER = RER × 0.8 기준 참고 가이드예요. 질병·노령묘 등
          특수 식단은 수의사 선생님과 상담해 주세요.
        </p>
      </article>
    </section>
  );
}
