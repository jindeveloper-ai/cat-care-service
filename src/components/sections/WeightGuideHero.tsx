import { useState } from "react";
import bcsGuideImage from "../../image.webp";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Icon } from "../ui/Icon";
import { OverlayDialog } from "../ui/OverlayDialog";
import type { HeroCatSnapshot } from "./HeroSection";
import { calculateRecommendedKcal } from "../../lib/calorie";

type BodyConditionCode = "UNDERWEIGHT" | "IDEAL" | "OVERWEIGHT" | "OBESE";

interface ConditionGuide {
  code: BodyConditionCode;
  label: string;
  badgeTone: "brand" | "green" | "warning" | "neutral";
  badgeText: string;
  summary: string;
  checkCue: string;
  kcalFactorLabel: string;
}

const CONDITION_GUIDES: ReadonlyArray<ConditionGuide> = [
  {
    code: "UNDERWEIGHT",
    label: "마름",
    badgeTone: "warning",
    badgeText: "체중 보충 필요",
    summary: "갈비뼈와 척추가 쉽게 보이고 허리가 깊게 들어간 상태예요.",
    checkCue: "정량 급여를 늘리고 식욕 저하가 이어지면 수의사와 상담해 주세요.",
    kcalFactorLabel: "유지 이상 · RER×1.2~1.4",
  },
  {
    code: "IDEAL",
    label: "적정",
    badgeTone: "green",
    badgeText: "이상적인 체형",
    summary: "갈비뼈가 얇은 지방층 아래로 부드럽게 만져지고 허리선이 보여요.",
    checkCue: "지금 체중을 유지하도록 정량 급여와 주 1회 체중 측정을 이어가요.",
    kcalFactorLabel: "체중 유지 · RER×1.2",
  },
  {
    code: "OVERWEIGHT",
    label: "통통",
    badgeTone: "brand",
    badgeText: "가벼운 감량 권장",
    summary: "갈비뼈가 살짝 눌러야 만져지고 배 아래 지방이 조금 느껴져요.",
    checkCue: "간식 횟수를 줄이고 주간 1~2% 이내로 천천히 감량해 보세요.",
    kcalFactorLabel: "감량 목표 · RER×0.8",
  },
  {
    code: "OBESE",
    label: "뚱냥이",
    badgeTone: "warning",
    badgeText: "단계적 체중 관리",
    summary: "갈비뼈를 만지기 어렵고 허리 구분 없이 배가 둥글게 나와 있어요.",
    checkCue: "급격한 절식은 위험해요. 월간 5% 이내 속도로 안전하게 관리해요.",
    kcalFactorLabel: "안전 감량 · RER×0.8",
  },
];

interface WeightGuideHeroProps {
  cat: HeroCatSnapshot;
  onNavigate: (path: string) => void;
}

export function WeightGuideHero({ cat, onNavigate }: WeightGuideHeroProps) {
  const [selected, setSelected] = useState<BodyConditionCode>("OVERWEIGHT");
  const [isImageOpen, setIsImageOpen] = useState(false);

  const guide =
    CONDITION_GUIDES.find((item) => item.code === selected) ?? CONDITION_GUIDES[2];

  const isLossMode = selected === "OVERWEIGHT" || selected === "OBESE";
  const safeWeeklyLossKg = Number((cat.currentWeightKg * 0.015).toFixed(2));
  const safeMonthlyLossKg = Number((cat.currentWeightKg * 0.05).toFixed(2));
  const estimatedKcal = calculateRecommendedKcal({
    currentWeightKg: cat.currentWeightKg,
    targetWeightKg: isLossMode ? Math.max(0.5, cat.currentWeightKg - 0.5) : null,
    neutered: cat.neutered,
  });

  return (
    <>
      <section className="hero hero--guide" aria-labelledby="weight-guide-hero-heading">
        <div className="hero__copy">
          <Badge tone="green">
            <Icon name="scale" size={16} />
            <span>케어 가이드 · 체중 관리 기본</span>
          </Badge>

          <h1 id="weight-guide-hero-heading" className="hero__title">
            무리하지 않고 안전하게,
            <br />
            우리 뚱냥이 적정 체중 찾아요
          </h1>

          <p className="hero__desc">
            고양이 체형 단계를 먼저 확인하고, 주간 2%·월간 5% 이내 안전한 감량 속도로 매일 부담
            없이 체중과 식단을 관리해요.
          </p>

          <div className="hero__cta-row">
            <Button
              variant="primary"
              size="l"
              onClick={() => onNavigate("/guide/kcal")}
            >
              <span>권장 칼로리 계산하기</span>
              <Icon name="arrowRight" size={20} />
            </Button>
            <Button
              variant="secondary"
              size="l"
              onClick={() => onNavigate("/log?type=weight")}
            >
              오늘 체중 기록하기
            </Button>
          </div>

          <article className="hero-card" aria-label="고양이 체형 단계별 체중 관리 기준">
            <div className="hero-card__head">
              <div>
                <strong className="hero-card__name">체형 단계(BCS) 빠른 확인</strong>
                <span className="hero-card__meta">
                  {cat.name} 현재 체중 {cat.currentWeightKg.toFixed(2)}kg 기준
                </span>
              </div>
              <Badge tone={guide.badgeTone}>{guide.badgeText}</Badge>
            </div>

            <div className="chip-group" role="tablist" aria-label="고양이 체형 단계 선택">
              {CONDITION_GUIDES.map((item) => (
                <Chip
                  key={item.code}
                  label={item.label}
                  active={selected === item.code}
                  onClick={() => setSelected(item.code)}
                />
              ))}
            </div>

            <div className="guide-hero__box" role="tabpanel">
              <p className="guide-hero__summary">{guide.summary}</p>
              <p className="guide-hero__cue">{guide.checkCue}</p>
            </div>

            <div className="hero-card__metrics">
              <div className="hero-card__metric">
                <span className="hero-card__label">안전 주간 감량</span>
                <strong className="hero-card__value tabular-nums">
                  {isLossMode ? `~${safeWeeklyLossKg.toFixed(2)}kg` : "유지"}
                </strong>
              </div>
              <div className="hero-card__metric">
                <span className="hero-card__label">월간 최대 감량</span>
                <strong className="hero-card__value hero-card__value--muted tabular-nums">
                  {isLossMode ? `~${safeMonthlyLossKg.toFixed(2)}kg` : "유지"}
                </strong>
              </div>
              <div className="hero-card__metric">
                <span className="hero-card__label">참고 칼로리</span>
                <strong className="hero-card__value tabular-nums">
                  {estimatedKcal != null ? `${estimatedKcal}kcal` : "-"}
                </strong>
              </div>
            </div>

            <p className="hero-card__footnote">
              {guide.kcalFactorLabel} 기준 참고 가이드예요. 급격한 체중 감소(주간 2%·월간 5% 초과)
              시 수의사 선생님과 상담해 주세요.
            </p>
          </article>
        </div>

        <figure className="guide-hero__media">
          <button
            type="button"
            className="guide-hero__img-btn"
            aria-label="뚱냥이 체형 가이드 이미지 크게 보기"
            onClick={() => setIsImageOpen(true)}
          >
            <img
              src={bcsGuideImage}
              alt="뚱냥이 체형 가이드 — 1단계 약간 통통(5.0~6.0kg)부터 5단계 왕뚱냥이(9.5kg 이상)까지 위에서 본 체형 비교 일러스트"
              className="guide-hero__img"
            />
          </button>
          <figcaption className="guide-hero__caption">
            <span>위에서 본 고양이 체중별 체형 가이드 (누르면 크게 볼 수 있어요)</span>
            <Button variant="ghost" size="s" onClick={() => setIsImageOpen(true)}>
              크게 보기
            </Button>
          </figcaption>
        </figure>
      </section>

      <OverlayDialog
        open={isImageOpen}
        onClose={() => setIsImageOpen(false)}
        label="뚱냥이 체형 가이드 크게 보기"
        variant="modal"
      >
        <div className="modal-head">
          <h2>뚱냥이 체형 가이드 (체중별)</h2>
          <Button variant="icon" aria-label="창 닫기" onClick={() => setIsImageOpen(false)}>
            <Icon name="x" size={20} />
          </Button>
        </div>
        <div className="modal-body">
          <img
            src={bcsGuideImage}
            alt="뚱냥이 체형 가이드 확대 이미지"
            className="guide-hero__img"
          />
        </div>
      </OverlayDialog>
    </>
  );
}
