import { useEffect, useState, type FormEvent } from "react";
import { Button } from "../../components/ui/Button";
import { Chip } from "../../components/ui/Chip";
import { Field } from "../../components/ui/Field";
import { Icon } from "../../components/ui/Icon";
import { OverlayDialog } from "../../components/ui/OverlayDialog";
import type {
  ActionResult,
  CatReminder,
  CatReminderInput,
  ReminderCategory,
  RepeatRule,
} from "../mypage/mypage.types";
import { getTodayKst } from "../mypage/mypage.validation";
import { getReminderDateTimeFields } from "./reminderSchedule";

interface ReminderModalProps {
  open: boolean;
  onClose: () => void;
  initialReminder?: CatReminder;
  onSave: (input: CatReminderInput) => Promise<ActionResult>;
}

const CATEGORIES: ReadonlyArray<{ value: ReminderCategory; label: string }> = [
  { value: "MEAL", label: "급여" },
  { value: "WEIGH_IN", label: "체중 측정" },
  { value: "CARE", label: "투약·병원" },
];

const REPEAT_RULES: ReadonlyArray<{ value: RepeatRule; label: string }> = [
  { value: "DAILY", label: "매일" },
  { value: "NONE", label: "한 번만" },
  { value: "WEEKLY", label: "매주" },
  { value: "MONTHLY", label: "매월" },
];

export function ReminderModal({
  open,
  onClose,
  initialReminder,
  onSave,
}: ReminderModalProps) {
  const today = getTodayKst();
  const [category, setCategory] = useState<ReminderCategory>("MEAL");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(today);
  const [time, setTime] = useState("19:00");
  const [repeatRule, setRepeatRule] = useState<RepeatRule>("DAILY");
  const [memo, setMemo] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const dateTime = initialReminder
      ? getReminderDateTimeFields(initialReminder.scheduledAt)
      : null;
    setCategory(initialReminder?.category ?? "MEAL");
    setTitle(initialReminder?.title ?? "");
    setDate(dateTime?.date ?? (initialReminder ? "" : today));
    setTime(dateTime?.time ?? (initialReminder ? "" : "19:00"));
    setRepeatRule(initialReminder?.repeatRule ?? "DAILY");
    setMemo(initialReminder?.memo ?? "");
    setError(
      initialReminder && !dateTime
        ? "저장된 알림 날짜가 올바르지 않아요. 날짜와 시간을 다시 선택해 주세요."
        : null,
    );
  }, [open, today, initialReminder]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const trimmedTitle = title.trim();
    if (!trimmedTitle || trimmedTitle.length > 50) {
      setError("알림 제목을 1~50자로 입력해 주세요.");
      return;
    }

    const scheduled = new Date(`${date}T${time}:00+09:00`);
    if (!date || !time || Number.isNaN(scheduled.getTime())) {
      setError("날짜와 시간을 다시 선택해 주세요.");
      return;
    }

    setSaving(true);
    const res = await onSave({
      category,
      title: trimmedTitle,
      scheduledAt: scheduled.toISOString(),
      repeatRule,
      isEnabled: initialReminder?.isEnabled ?? true,
      memo: memo.trim() || null,
    });
    setSaving(false);

    if (!res.ok) {
      setError(res.error ?? "알림을 추가하지 못했어요. 다시 시도해 주세요.");
      return;
    }
    onClose();
  };

  return (
    <OverlayDialog
      open={open}
      onClose={onClose}
      label={initialReminder ? "알림 수정" : "알림 추가"}
      variant="modal"
    >
      <div className="modal-head">
        <h2>{initialReminder ? "알림 수정" : "새 알림 추가"}</h2>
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
          <span className="field__label">알림 유형</span>
          <div className="chip-group">
            {CATEGORIES.map((item) => (
              <Chip
                key={item.value}
                label={item.label}
                active={category === item.value}
                onClick={() => setCategory(item.value)}
              />
            ))}
          </div>
        </div>

        <Field id="rem-title" label="알림 제목">
          <input
            id="rem-title"
            type="text"
            maxLength={50}
            placeholder="예: 저녁 사료 35g 급여"
            value={title}
            className="input"
            onChange={(event) => setTitle(event.target.value)}
          />
        </Field>

        <div className="form-grid">
          <Field id="rem-date" label="예정 날짜">
            <input
              id="rem-date"
              type="date"
              value={date}
              className="input tabular-nums"
              onChange={(event) => setDate(event.target.value)}
            />
          </Field>
          <Field id="rem-time" label="예정 시간">
            <input
              id="rem-time"
              type="time"
              value={time}
              className="input tabular-nums"
              onChange={(event) => setTime(event.target.value)}
            />
          </Field>
        </div>

        <div className="field">
          <span className="field__label">반복 설정</span>
          <div className="chip-group">
            {REPEAT_RULES.map((item) => (
              <Chip
                key={item.value}
                label={item.label}
                active={repeatRule === item.value}
                onClick={() => setRepeatRule(item.value)}
              />
            ))}
          </div>
          <p className="field__hint">
            {repeatRule === "NONE"
              ? "완료하면 이 알림은 꺼져요."
              : `완료하면 ${REPEAT_RULES.find((item) => item.value === repeatRule)?.label} 다음 주기에 다시 표시돼요.`}
          </p>
        </div>

        <Field id="rem-memo" label="메모 (선택)">
          <input
            id="rem-memo"
            type="text"
            maxLength={300}
            placeholder="예: 권장 칼로리에 맞춰 정량 급여"
            value={memo}
            className="input"
            onChange={(event) => setMemo(event.target.value)}
          />
        </Field>

        <div className="modal-actions">
          <Button variant="secondary" size="m" onClick={onClose}>
            취소
          </Button>
          <Button type="submit" variant="primary" size="m" loading={saving}>
            {initialReminder ? "변경 저장" : "알림 저장"}
          </Button>
        </div>
      </form>
    </OverlayDialog>
  );
}

