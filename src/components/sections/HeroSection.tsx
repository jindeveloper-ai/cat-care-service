import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { CatAvatar } from "../ui/CatAvatar";
import { Chip } from "../ui/Chip";
import { Icon } from "../ui/Icon";
import { calculateGoalProgress, calculateRecommendedKcal } from "../../lib/calorie";

export interface HeroCatSnapshot {
  name: string;
  bodyLabel: string;
  bodyCondition?: "UNDERWEIGHT" | "IDEAL" | "OVERWEIGHT" | "OBESE" | null;
  birthYearMonth?: string | null;
  initialWeightKg: number;
  currentWeightKg: number;
  targetWeightKg: number;
  targetWeightSet: boolean;
  deltaFromPrevKg: number;
  neutered: boolean;
  streakDays: number;
  profileImageUrl?: string | null;
}

const DEFAULT_SNAPSHOT: HeroCatSnapshot = {
  name: "모찌",
  bodyLabel: "체중 관리 중",
  initialWeightKg: 6.8,
  currentWeightKg: 6.35,
  targetWeightKg: 5.2,
  targetWeightSet: false,
  deltaFromPrevKg: -0.05,
  neutered: true,
  streakDays: 4,
};

const QUICK_LOG_SHORTCUTS = [
  { label: "체중 재기", path: "/log?type=weight" },
  { label: "밥 주기", path: "/log?type=meal" },
  { label: "간식 주기", path: "/log?type=treat" },
] as const;

interface HeroSectionProps {
  onNavigate: (path: string) => void;
  cat?: HeroCatSnapshot;
}

export function HeroSection({ onNavigate, cat = DEFAULT_SNAPSHOT }: HeroSectionProps) {
  const remainingKg = Math.max(0, cat.currentWeightKg - cat.targetWeightKg);
  const progress = calculateGoalProgress(
    cat.initialWeightKg,
    cat.currentWeightKg,
    cat.targetWeightKg,
  );
  const recommendedKcal = calculateRecommendedKcal({
    currentWeightKg: cat.currentWeightKg,
    targetWeightKg: cat.targetWeightKg,
    neutered: cat.neutered,
  });

  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero__copy">
        <Badge tone="brand">
          <Icon name="flame" size={16} />
          <span className="tabular-nums">{cat.streakDays}일 연속 기록 중</span>
        </Badge>

        <h1 id="hero-heading" className="hero__title">
          우리집 뚱냥이,
          <br />
          3초 만에 체중·식단 챙겨요
        </h1>

        <p className="hero__desc">
          체중·식사·간식 중 하나만 기록해도 목표 체중까지 남은 거리와 하루 권장 칼로리를 바로
          알려드려요.
        </p>

        <div className="hero__cta-row">
          <Button
            variant="primary"
            size="l"
            onClick={() => onNavigate("/log?type=weight")}
          >
            <span>오늘 체중 기록하기</span>
            <Icon name="arrowRight" size={20} />
          </Button>
          <Button
            variant="secondary"
            size="l"
            onClick={() => onNavigate("/guide/kcal")}
          >
            권장 칼로리 보기
          </Button>
        </div>
      </div>

      <article className="hero-card" aria-label={`${cat.name} 체중 관리 요약`}>
        <div className="hero-card__head">
          <div className="hero-card__profile">
            <CatAvatar src={cat.profileImageUrl} alt={`${cat.name} 프로필 사진`} size="md" />
            <div>
              <strong className="hero-card__name">{cat.name}</strong>
              <span className="hero-card__meta">{cat.bodyLabel}</span>
            </div>
          </div>

          <Badge tone="green">
            <Icon name="trendingDown" size={16} />
            <span className="tabular-nums">
              {cat.deltaFromPrevKg > 0 ? `+${cat.deltaFromPrevKg.toFixed(2)}` : cat.deltaFromPrevKg.toFixed(2)}kg
            </span>
          </Badge>
        </div>

        <div className="hero-card__metrics">
          <div className="hero-card__metric">
            <span className="hero-card__label">현재 체중</span>
            <strong className="hero-card__value tabular-nums">
              {cat.currentWeightKg.toFixed(2)}kg
            </strong>
          </div>
          <div className="hero-card__metric">
            <span className="hero-card__label">목표 체중</span>
            <strong className="hero-card__value hero-card__value--muted tabular-nums">
              {cat.targetWeightKg.toFixed(2)}kg
            </strong>
          </div>
          <div className="hero-card__metric">
            <span className="hero-card__label">하루 권장</span>
            <strong className="hero-card__value tabular-nums">
              {recommendedKcal != null ? `${recommendedKcal}kcal` : "-"}
            </strong>
          </div>
        </div>

        <div className="hero-card__progress">
          <div className="hero-card__progress-head">
            <span>
              목표까지 <strong className="tabular-nums">{remainingKg.toFixed(2)}kg</strong> 남았어요
            </span>
            <span className="hero-card__percent tabular-nums">{progress}%</span>
          </div>
          <div
            className="hero-card__track"
            role="progressbar"
            aria-label="목표 체중 달성률"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="hero-card__fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="hero-card__quick">
          <span className="hero-card__label">3초 빠른 기록</span>
          <div className="chip-group">
            {QUICK_LOG_SHORTCUTS.map((item) => (
              <Chip
                key={item.path}
                label={item.label}
                tone="brand"
                onClick={() => onNavigate(item.path)}
              />
            ))}
          </div>
        </div>

        <p className="hero-card__footnote">
          권장 칼로리는 체중 관리 참고용이에요. 건강 이상 시 수의사와 상담해 주세요.
        </p>
      </article>
    </section>
  );
}
