import { useEffect, useRef, useState, type ChangeEvent } from "react";
import bcsGuideImage from "../../image.webp";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Icon } from "../ui/Icon";
import type { HeroCatSnapshot } from "./HeroSection";

interface StageInfo {
  stage: 1 | 2 | 3 | 4 | 5;
  shortLabel: string;
  title: string;
  weightRange: string;
  levelBadge: string;
  badgeTone: "green" | "brand" | "warning";
  points: [string, string];
}

const STAGES: ReadonlyArray<StageInfo> = [
  {
    stage: 1,
    shortLabel: "1단계",
    title: "약간 통통",
    weightRange: "5.0~6.0kg",
    levelBadge: "경도 과체중",
    badgeTone: "green",
    points: ["허리 라인이 살짝 둔해졌어요.", "뱃살이 조금씩 만져지기 시작해요."],
  },
  {
    stage: 2,
    shortLabel: "2단계",
    title: "통통한 뚱냥이",
    weightRange: "6.0~7.0kg",
    levelBadge: "과체중",
    badgeTone: "brand",
    points: ["위에서 보면 허리가 일자형으로 변해요.", "걸을 때 뱃살이 살짝 출렁여요."],
  },
  {
    stage: 3,
    shortLabel: "3단계",
    title: "본격 뚱냥이",
    weightRange: "7.0~8.0kg",
    levelBadge: "비만",
    badgeTone: "brand",
    points: ["위에서 보면 둥근 타원형 체형이에요.", "갈비뼈가 쉽게 만져지지 않아요."],
  },
  {
    stage: 4,
    shortLabel: "4단계",
    title: "거대 뚱냥이",
    weightRange: "8.0~9.5kg",
    levelBadge: "고도 비만",
    badgeTone: "warning",
    points: ["항아리처럼 옆구리가 불룩한 체형이에요.", "앉을 때 뱃살이 양옆으로 퍼져요."],
  },
  {
    stage: 5,
    shortLabel: "5단계",
    title: "왕뚱냥이 (우주뚱)",
    weightRange: "9.5kg 이상",
    levelBadge: "초고도 비만",
    badgeTone: "warning",
    points: ["공처럼 동그란 체형이에요.", "활동성이 떨어질 수 있어 수의사 상담을 권장해요."],
  },
];

function guessStageFromWeight(weightKg: number): 1 | 2 | 3 | 4 | 5 {
  if (weightKg < 6.0) return 1;
  if (weightKg < 7.0) return 2;
  if (weightKg < 8.0) return 3;
  if (weightKg < 9.5) return 4;
  return 5;
}

interface CatBodyCompareSectionProps {
  cat: HeroCatSnapshot;
  onNavigate: (path: string) => void;
}

const MAX_COMPARE_BYTES = 10 * 1024 * 1024;

export function CatBodyCompareSection({ cat, onNavigate }: CatBodyCompareSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const guessedStage = guessStageFromWeight(cat.currentWeightKg);

  const [selectedStage, setSelectedStage] = useState<1 | 2 | 3 | 4 | 5>(guessedStage);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [isObjectUrl, setIsObjectUrl] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (isObjectUrl && photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [isObjectUrl, photoUrl]);

  const activeStage = STAGES.find((item) => item.stage === selectedStage) ?? STAGES[1];

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    setError(null);
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("이미지 파일(JPG, PNG, WebP 등)만 비교할 수 있어요.");
      return;
    }
    if (file.size > MAX_COMPARE_BYTES) {
      setError("사진은 10MB 이하 파일로 선택해 주세요.");
      return;
    }

    if (isObjectUrl && photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(URL.createObjectURL(file));
    setIsObjectUrl(true);
    setRotation(0);
  };

  const handleUseProfilePhoto = () => {
    if (!cat.profileImageUrl) return;
    if (isObjectUrl && photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(cat.profileImageUrl);
    setIsObjectUrl(false);
    setRotation(0);
    setError(null);
  };

  const handleClearPhoto = () => {
    if (isObjectUrl && photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(null);
    setIsObjectUrl(false);
    setRotation(0);
    setError(null);
  };

  return (
    <section className="body-card compare-section" aria-labelledby="cat-compare-heading">
      <div className="section-head">
        <div>
          <h2 id="cat-compare-heading">우리 고양이 사진으로 체형 비교하기</h2>
          <p className="section-head__sub">
            위에서 내려다본 우리 고양이 사진을 올려 1~5단계 체형 가이드와 나란히 비교해 보세요.
          </p>
        </div>
        <Badge tone="brand">
          <span className="tabular-nums">
            {cat.name} {cat.currentWeightKg.toFixed(2)}kg · 예상 {guessedStage}단계
          </span>
        </Badge>
      </div>

      {error && (
        <div className="notice notice--danger" role="alert">
          <span className="notice__body">
            <Icon name="alert" size={16} />
            {error}
          </span>
        </div>
      )}

      <div className="compare-grid">
        {/* Left: User's cat photo upload & preview */}
        <div className="compare-pane">
          <div className="compare-pane__head">
            <strong>내 고양이 사진 ({cat.name})</strong>
            <div className="compare-pane__tools">
              {photoUrl && (
                <>
                  <Button
                    variant="ghost"
                    size="s"
                    aria-label="사진 90도 회전"
                    onClick={() => setRotation((prev) => (prev + 90) % 360)}
                  >
                    <Icon name="refresh" size={16} />
                    회전
                  </Button>
                  <Button variant="ghost" size="s" onClick={handleClearPhoto}>
                    삭제
                  </Button>
                </>
              )}
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label="비교할 우리 고양이 사진 선택"
            onChange={handleFileChange}
          />

          {photoUrl ? (
            <div className="compare-photo-frame">
              <img
                src={photoUrl}
                alt={`${cat.name} 체형 비교용 사진`}
                className="compare-photo-frame__img"
                style={{ transform: `rotate(${rotation}deg)` }}
              />
            </div>
          ) : (
            <button
              type="button"
              className="compare-upload-box"
              onClick={() => fileInputRef.current?.click()}
            >
              <span className="compare-upload-box__icon" aria-hidden="true">
                <Icon name="photoCamera" size={24} />
              </span>
              <strong>우리 고양이 사진 추가하기</strong>
              <span>위에서 내려다본 등·허리 라인 사진이면 비교가 가장 정확해요.</span>
            </button>
          )}

          <div className="chip-group">
            <Button
              variant="secondary"
              size="s"
              onClick={() => fileInputRef.current?.click()}
            >
              <Icon name="photoCamera" size={16} />
              {photoUrl ? "다른 사진 선택" : "사진 파일 선택"}
            </Button>
            {cat.profileImageUrl && (
              <Button variant="ghost" size="s" onClick={handleUseProfilePhoto}>
                프로필 사진 불러오기
              </Button>
            )}
          </div>
        </div>

        {/* Right: Guide chart with selected stage highlight */}
        <div className="compare-pane">
          <div className="compare-pane__head">
            <strong>
              비교 기준: {activeStage.shortLabel} {activeStage.title}
            </strong>
            <Badge tone={activeStage.badgeTone}>{activeStage.levelBadge}</Badge>
          </div>

          <div className="chip-group" role="tablist" aria-label="비교할 체형 단계 선택">
            {STAGES.map((item) => (
              <Chip
                key={item.stage}
                label={item.shortLabel}
                active={selectedStage === item.stage}
                onClick={() => setSelectedStage(item.stage)}
              />
            ))}
          </div>

          <div className="compare-guide-frame">
            <img
              src={bcsGuideImage}
              alt="뚱냥이 체형 단계 비교 기준 차트"
              className="compare-guide-frame__img"
            />
            <div
              className="compare-guide-frame__highlight"
              aria-hidden="true"
              style={{ left: `${2.5 + (selectedStage - 1) * 19}%` }}
            />
          </div>

          <div className="guide-hero__box" role="tabpanel">
            <p className="guide-hero__summary tabular-nums">
              {activeStage.shortLabel} · {activeStage.title} ({activeStage.weightRange})
            </p>
            <ul className="compare-points">
              {activeStage.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="compare-footer">
        <p className="hero-card__footnote">
          사진은 비교용으로 브라우저에서만 표시되며 외부로 전송되지 않아요. 골격·품종·성별에 따라
          적정 체중은 다를 수 있어요.
        </p>
        <div className="chip-group">
          <Button variant="secondary" size="s" onClick={() => onNavigate("/guide/kcal")}>
            권장 칼로리 보기
          </Button>
          <Button variant="primary" size="s" onClick={() => onNavigate("/log?type=weight")}>
            오늘 체중 기록하기
          </Button>
        </div>
      </div>
    </section>
  );
}
