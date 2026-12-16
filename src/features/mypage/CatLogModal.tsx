import { useEffect, useState, type FormEvent } from "react";
import { Button } from "../../components/ui/Button";
import { Chip } from "../../components/ui/Chip";
import { Field } from "../../components/ui/Field";
import { Icon } from "../../components/ui/Icon";
import { OverlayDialog } from "../../components/ui/OverlayDialog";
import type {
  ActivityMood,
  CatHealthLog,
  CatHealthLogInput,
  HealthLogType,
  MealPortion,
  StoolStatus,
} from "./mypage.types";
import {
  ACTIVITY_MOOD_LABELS,
  LOG_TYPE_LABELS,
  MEAL_PORTION_LABELS,
  STOOL_STATUS_LABELS,
  getTodayKst,
} from "./mypage.validation";

interface CatLogModalProps {
  open: boolean;
  initialLog?: CatHealthLog | null;
  onClose: () => void;
  onSave: (input: CatHealthLogInput, editingLogId?: string) => void;
}

const LOG_TYPES: HealthLogType[] = ["HEALTH", "WEIGHT", "MEAL", "TREAT"];

export function CatLogModal({ open, initialLog, onClose, onSave }: CatLogModalProps) {
  const today = getTodayKst();
  const [logType, setLogType] = useState<HealthLogType>("HEALTH");
  const [logDate, setLogDate] = useState(today);
  const [weightKg, setWeightKg] = useState("");
  const [mealPortion, setMealPortion] = useState<MealPortion | "">("");
  const [mealKcal, setMealKcal] = useState("");
  const [treatTag, setTreatTag] = useState("");
  const [stoolStatus, setStoolStatus] = useState<StoolStatus | "">("");
  const [waterMl, setWaterMl] = useState("");
  const [medicationNote, setMedicationNote] = useState("");
  const [activityMood, setActivityMood] = useState<ActivityMood | "">("");
  const [symptomVetMemo, setSymptomVetMemo] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (initialLog) {
      setLogType(initialLog.logType);
      setLogDate(initialLog.logDate);
      setWeightKg(initialLog.weightKg != null ? String(initialLog.weightKg) : "");
      setMealPortion(initialLog.mealPortion ?? "");
      setMealKcal(initialLog.mealKcal != null ? String(initialLog.mealKcal) : "");
      setTreatTag(initialLog.treatTag ?? "");
      setStoolStatus(initialLog.stoolStatus ?? "");
      setWaterMl(initialLog.waterMl != null ? String(initialLog.waterMl) : "");
      setMedicationNote(initialLog.medicationNote ?? "");
      setActivityMood(initialLog.activityMood ?? "");
      setSymptomVetMemo(initialLog.symptomVetMemo ?? "");
    } else {
      setLogType("HEALTH");
      setLogDate(today);
      setWeightKg("");
      setMealPortion("");
      setMealKcal("");
      setTreatTag("");
      setStoolStatus("");
      setWaterMl("");
      setMedicationNote("");
      setActivityMood("");
      setSymptomVetMemo("");
    }
  }, [open, initialLog, today]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!logDate || logDate > today) {
      setError("오늘 또는 이전 날짜만 기록할 수 있어요.");
      return;
    }

    const parsedWeight = weightKg.trim() ? Number(weightKg) : null;
    if (parsedWeight != null && (Number.isNaN(parsedWeight) || parsedWeight < 0.5 || parsedWeight > 25)) {
      setError("체중은 0.5kg에서 25kg 사이로 입력해 주세요.");
      return;
    }

    const parsedKcal = mealKcal.trim() ? Number(mealKcal) : null;
    if (parsedKcal != null && (!Number.isInteger(parsedKcal) || parsedKcal < 0 || parsedKcal > 2000)) {
      setError("식단 칼로리는 0~2000kcal 사이 정수로 입력해 주세요.");
      return;
    }

    const parsedWater = waterMl.trim() ? Number(waterMl) : null;
    if (parsedWater != null && (!Number.isInteger(parsedWater) || parsedWater < 0 || parsedWater > 1000)) {
      setError("일일 음수량은 0~1000ml 사이 정수로 입력해 주세요.");
      return;
    }

    const payload: CatHealthLogInput = {
      logType,
      logDate,
      weightKg: parsedWeight != null ? Number(parsedWeight.toFixed(2)) : null,
      mealPortion: mealPortion || null,
      mealKcal: parsedKcal,
      treatTag: treatTag.trim() || null,
      stoolStatus: stoolStatus || null,
      waterMl: parsedWater,
      medicationNote: medicationNote.trim() || null,
      activityMood: activityMood || null,
      symptomVetMemo: symptomVetMemo.trim() || null,
    };

    const hasAnyValue =
      payload.weightKg != null ||
      payload.mealPortion != null ||
      payload.mealKcal != null ||
      payload.treatTag != null ||
      payload.stoolStatus != null ||
      payload.waterMl != null ||
      payload.medicationNote != null ||
      payload.activityMood != null ||
      payload.symptomVetMemo != null;

    if (!hasAnyValue) {
      setError("체중, 식단, 배변, 음수량, 투약, 활동량 중 한 가지 이상 입력해 주세요.");
      return;
    }

    onSave(payload, initialLog?.logId);
    onClose();
  };

  return (
    <OverlayDialog
      open={open}
      onClose={onClose}
      label={initialLog ? "고양이 상태 기록 수정" : "고양이 상태 기록 추가"}
      variant="modal"
    >
      <div className="modal-head">
        <h2>{initialLog ? "고양이 상태 기록 수정" : "고양이 상태 기록 추가"}</h2>
        <Button variant="icon" aria-label="창 닫기" onClick={onClose}>
          <Icon name="x" size={20} />
        </Button>
      </div>

      <form className="modal-body form-stack" onSubmit={handleSubmit}>
        {error && (
          <div className="notice notice--danger" role="alert">
            <span className="notice__body">
              <Icon name="alert" size={16} />
              {error}
            </span>
          </div>
        )}

        <div className="field">
          <span className="field__label">기록 유형</span>
          <div className="chip-group">
            {LOG_TYPES.map((type) => (
              <Chip
                key={type}
                label={LOG_TYPE_LABELS[type]}
                active={logType === type}
                onClick={() => setLogType(type)}
              />
            ))}
          </div>
        </div>

        <div className="form-grid">
          <Field id="log-date" label="기록 날짜">
            <input
              id="log-date"
              type="date"
              max={today}
              value={logDate}
              className="input tabular-nums"
              onChange={(event) => setLogDate(event.target.value)}
            />
          </Field>

          <Field id="log-weight" label="체중 (kg)">
            <input
              id="log-weight"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.5"
              max="25"
              placeholder="예: 6.30"
              value={weightKg}
              className="input tabular-nums"
              onChange={(event) => setWeightKg(event.target.value)}
            />
          </Field>
        </div>

        <div className="form-grid">
          <Field id="log-meal" label="식단량">
            <select
              id="log-meal"
              value={mealPortion}
              className="input"
              onChange={(event) => setMealPortion(event.target.value as MealPortion | "")}
            >
              <option value="">선택 안 함</option>
              {(Object.keys(MEAL_PORTION_LABELS) as MealPortion[]).map((key) => (
                <option key={key} value={key}>
                  {MEAL_PORTION_LABELS[key]}
                </option>
              ))}
            </select>
          </Field>

          <Field id="log-kcal" label="칼로리 (kcal)">
            <input
              id="log-kcal"
              type="number"
              inputMode="numeric"
              min="0"
              max="2000"
              placeholder="예: 220"
              value={mealKcal}
              className="input tabular-nums"
              onChange={(event) => setMealKcal(event.target.value)}
            />
          </Field>
        </div>

        <div className="form-grid">
          <Field id="log-stool" label="배변 상태">
            <select
              id="log-stool"
              value={stoolStatus}
              className="input"
              onChange={(event) => setStoolStatus(event.target.value as StoolStatus | "")}
            >
              <option value="">선택 안 함</option>
              {(Object.keys(STOOL_STATUS_LABELS) as StoolStatus[]).map((key) => (
                <option key={key} value={key}>
                  {STOOL_STATUS_LABELS[key]}
                </option>
              ))}
            </select>
          </Field>

          <Field id="log-water" label="음수량 (ml)">
            <input
              id="log-water"
              type="number"
              inputMode="numeric"
              min="0"
              max="1000"
              placeholder="예: 180"
              value={waterMl}
              className="input tabular-nums"
              onChange={(event) => setWaterMl(event.target.value)}
            />
          </Field>
        </div>

        <div className="form-grid">
          <Field id="log-mood" label="활동량·기분">
            <select
              id="log-mood"
              value={activityMood}
              className="input"
              onChange={(event) => setActivityMood(event.target.value as ActivityMood | "")}
            >
              <option value="">선택 안 함</option>
              {(Object.keys(ACTIVITY_MOOD_LABELS) as ActivityMood[]).map((key) => (
                <option key={key} value={key}>
                  {ACTIVITY_MOOD_LABELS[key]}
                </option>
              ))}
            </select>
          </Field>

          <Field id="log-treat" label="간식 메모">
            <input
              id="log-treat"
              type="text"
              maxLength={30}
              placeholder="예: 츄르 1개"
              value={treatTag}
              className="input"
              onChange={(event) => setTreatTag(event.target.value)}
            />
          </Field>
        </div>

        <Field id="log-medication" label="투약 기록">
          <input
            id="log-medication"
            type="text"
            maxLength={150}
            placeholder="예: 심장사상충 1정"
            value={medicationNote}
            className="input"
            onChange={(event) => setMedicationNote(event.target.value)}
          />
        </Field>

        <Field id="log-memo" label="증상·병원 방문 메모">
          <textarea
            id="log-memo"
            rows={3}
            maxLength={500}
            placeholder="구토·기침 등 증상이나 병원 검진 내용을 남겨 주세요"
            value={symptomVetMemo}
            className="input input--textarea"
            onChange={(event) => setSymptomVetMemo(event.target.value)}
          />
        </Field>

        <div className="modal-actions">
          <Button variant="secondary" size="m" onClick={onClose}>
            취소
          </Button>
          <Button type="submit" variant="primary" size="m">
            {initialLog ? "수정 저장" : "기록 저장"}
          </Button>
        </div>
      </form>
    </OverlayDialog>
  );
}
