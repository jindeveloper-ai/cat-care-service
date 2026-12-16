import { useState } from "react";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import type { HeroCatSnapshot } from "./HeroSection";
import { calculateRecommendedKcal, calculateRer } from "../../lib/calorie";

interface KcalGuideBodySectionProps {
  cat: HeroCatSnapshot;
  onNavigate: (path: string) => void;
}

const REFERENCE_WEIGHTS = [3, 4, 5, 6, 7, 8, 9, 10] as const;

interface TreatReference {
  id: string;
  name: string;
  unit: string;
  kcal: number;
}

const TREAT_REFERENCES: ReadonlyArray<TreatReference> = [
  { id: "churu", name: "츄르 (액상 간식)", unit: "1포(14g)", kcal: 8 },
  { id: "freeze", name: "동결건조 닭가슴살", unit: "1조각", kcal: 5 },
  { id: "dental", name: "덴탈 트릿", unit: "3알", kcal: 10 },
  { id: "pouch", name: "습식 파우치 간식", unit: "1/2봉", kcal: 30 },
];

export function KcalGuideBodySection({ cat, onNavigate }: KcalGuideBodySectionProps) {
  const [counts, setCounts] = useState<Record<string, number>>({});

  const closestKg = Math.min(10, Math.max(3, Math.round(cat.currentWeightKg)));
  const dailyKcal =
    calculateRecommendedKcal({
      currentWeightKg: cat.currentWeightKg,
      targetWeightKg: cat.targetWeightKg,
      neutered: cat.neutered,
    }) ?? 225;
  const treatCapKcal = Math.round(dailyKcal * 0.1);

  const totalTreatKcal = TREAT_REFERENCES.reduce(
    (sum, item) => sum + (counts[item.id] ?? 0) * item.kcal,
    0,
  );
  const isOverCap = totalTreatKcal > treatCapKcal;

  const updateCount = (id: string, delta: 1 | -1) => {
    setCounts((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(10, (prev[id] ?? 0) + delta)),
    }));
  };

  return (
    <div className="home-body">
      {/* 1. Reference Calorie Table by Weight */}
      <section className="body-card" aria-labelledby="kcal-table-heading">
        <div className="section-head">
          <div>
            <h2 id="kcal-table-heading">체중별 권장 칼로리 기준표</h2>
            <p className="section-head__sub">
              {cat.name} 현재 체중({cat.currentWeightKg.toFixed(2)}kg)과 가장 가까운 구간을
              강조했어요.
            </p>
          </div>
          <Badge tone="brand">RER · DER</Badge>
        </div>

        <div className="kcal-table-wrap">
          <table className="kcal-table">
            <thead>
              <tr>
                <th scope="col">체중</th>
                <th scope="col">기초(RER)</th>
                <th scope="col">감량(×0.8)</th>
                <th scope="col">중성화(×1.2)</th>
                <th scope="col">미중성화(×1.4)</th>
              </tr>
            </thead>
            <tbody>
              {REFERENCE_WEIGHTS.map((kg) => {
                const rer = calculateRer(kg) ?? 0;
                const loss =
                  calculateRecommendedKcal({
                    currentWeightKg: kg,
                    targetWeightKg: kg - 1,
                    neutered: true,
                  }) ?? 0;
                const neutered =
                  calculateRecommendedKcal({
                    currentWeightKg: kg,
                    targetWeightKg: null,
                    neutered: true,
                  }) ?? 0;
                const intact =
                  calculateRecommendedKcal({
                    currentWeightKg: kg,
                    targetWeightKg: null,
                    neutered: false,
                  }) ?? 0;
                const active = kg === closestKg;

                return (
                  <tr key={kg} className={active ? "kcal-table__row--active" : undefined}>
                    <th scope="row" className="tabular-nums">
                      {kg}kg
                    </th>
                    <td className="tabular-nums">{rer}kcal</td>
                    <td className="tabular-nums kcal-table__cell--strong">{loss}kcal</td>
                    <td className="tabular-nums">{neutered}kcal</td>
                    <td className="tabular-nums">{intact}kcal</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="hero-card__footnote">
          감량 목표 시 <strong>감량(×0.8)</strong> 열을 참고하고, 적정 체중 도달 후에는 유지
          열량으로 서서히 조정해 주세요.
        </p>
      </section>

      {/* 2. Treat Calorie Simulator (10% Rule) */}
      <section className="body-card" aria-labelledby="treat-guide-heading">
        <div className="section-head">
          <div>
            <h2 id="treat-guide-heading">간식 칼로리 체크 (10% 원칙)</h2>
            <p className="section-head__sub">
              {cat.name} 하루 권장 간식 상한선은{" "}
              <strong className="tabular-nums">{treatCapKcal}kcal</strong>예요.
            </p>
          </div>
          {totalTreatKcal > 0 && (
            <Button variant="ghost" size="s" onClick={() => setCounts({})}>
              초기화
            </Button>
          )}
        </div>

        <ul className="list-rows">
          {TREAT_REFERENCES.map((item) => {
            const count = counts[item.id] ?? 0;
            return (
              <li key={item.id} className="list-row">
                <div className="list-row__main">
                  <div className="list-row__title-row">
                    <strong>{item.name}</strong>
                    <Badge tone="neutral">{item.unit}</Badge>
                  </div>
                  <span className="list-row__sub tabular-nums">약 {item.kcal}kcal</span>
                </div>
                <div className="stepper" aria-label={`${item.name} 수량 조절`}>
                  <Button
                    variant="secondary"
                    size="s"
                    aria-label={`${item.name} 줄이기`}
                    disabled={count === 0}
                    onClick={() => updateCount(item.id, -1)}
                  >
                    −
                  </Button>
                  <span className="stepper__val tabular-nums">{count}</span>
                  <Button
                    variant="secondary"
                    size="s"
                    aria-label={`${item.name} 늘리기`}
                    onClick={() => updateCount(item.id, 1)}
                  >
                    +
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>

        <div
          className={`notice notice--${totalTreatKcal === 0 ? "green" : isOverCap ? "warning" : "green"}`}
          role="status"
        >
          <span className="notice__body">
            <Icon name={isOverCap ? "alert" : "check"} size={16} />
            {totalTreatKcal === 0 ? (
              <span>간식 수량을 눌러 오늘 간식 칼로리를 미리 계산해 보세요.</span>
            ) : isOverCap ? (
              <span className="tabular-nums">
                간식 합계 {totalTreatKcal}kcal로 권장 상한({treatCapKcal}kcal)을 넘었어요. 저녁
                사료량을 조금 줄여 주세요.
              </span>
            ) : (
              <span className="tabular-nums">
                간식 합계 {totalTreatKcal}kcal예요. 하루 권장 상한({treatCapKcal}kcal) 안에서 잘
                조절하고 있어요.
              </span>
            )}
          </span>
        </div>

        <Button variant="secondary" size="l" fullWidth onClick={() => onNavigate("/log?type=treat")}>
          오늘 간식 바로 기록하기
        </Button>
      </section>
    </div>
  );
}
