import { useMemo, useState } from "react";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import { Icon, type IconName } from "../ui/Icon";
import type {
  ActionResult,
  CatReminder,
  CatReminderInput,
  ReminderCategory,
  RepeatRule,
} from "../../features/mypage/mypage.types";
import { ReminderModal } from "../../features/reminders/ReminderModal";

interface RemindersBodySectionProps {
  isAuthenticated: boolean;
  reminders: CatReminder[];
  onNavigate: (path: string) => void;
  onAddReminder: (input: CatReminderInput) => Promise<ActionResult>;
  onUpdateReminder: (reminderId: string, input: CatReminderInput) => Promise<ActionResult>;
  onSetReminderEnabled: (reminderId: string, isEnabled: boolean) => Promise<ActionResult>;
  onDeleteReminder: (reminderId: string) => Promise<ActionResult>;
  onCompleteReminder: (reminder: CatReminder) => Promise<ActionResult>;
  onSeedReminders: () => Promise<ActionResult>;
}

type ReminderFilter = "ALL" | ReminderCategory;

const FILTERS: ReadonlyArray<{ value: ReminderFilter; label: string }> = [
  { value: "ALL", label: "전체" },
  { value: "MEAL", label: "급여" },
  { value: "WEIGH_IN", label: "체중" },
  { value: "CARE", label: "투약·병원" },
];

const CATEGORY_LABELS: Record<ReminderCategory, string> = {
  MEAL: "급여",
  WEIGH_IN: "체중 측정",
  CARE: "투약·병원",
};

const CATEGORY_ICONS: Record<ReminderCategory, IconName> = {
  MEAL: "restaurant",
  WEIGH_IN: "scale",
  CARE: "medication",
};

const REPEAT_LABELS: Record<RepeatRule, string> = {
  NONE: "한 번만",
  DAILY: "매일",
  WEEKLY: "매주",
  MONTHLY: "매월",
};

function formatReminderTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "예정 시간을 확인할 수 없어요.";
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "long",
    day: "numeric",
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function RemindersBodySection({
  isAuthenticated,
  reminders,
  onNavigate,
  onAddReminder,
  onUpdateReminder,
  onSetReminderEnabled,
  onDeleteReminder,
  onCompleteReminder,
  onSeedReminders,
}: RemindersBodySectionProps) {
  const [filter, setFilter] = useState<ReminderFilter>("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<CatReminder | null>(null);
  const [busyReminderId, setBusyReminderId] = useState<string | null>(null);
  const [seedingReminders, setSeedingReminders] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const visibleReminders = useMemo(
    () =>
      reminders
        .filter((reminder) => filter === "ALL" || reminder.category === filter)
        .sort(
          (left, right) =>
            Number(right.isEnabled) - Number(left.isEnabled) ||
            left.scheduledAt.localeCompare(right.scheduledAt),
        ),
    [filter, reminders],
  );

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingReminder(null);
  };

  const saveReminder = (input: CatReminderInput) =>
    editingReminder
      ? onUpdateReminder(editingReminder.reminderId, input)
      : onAddReminder(input);

  const runReminderAction = async (
    reminderId: string,
    action: () => Promise<ActionResult>,
    fallback: string,
  ) => {
    setNotice(null);
    setBusyReminderId(reminderId);
    const result = await action();
    setBusyReminderId(null);
    setNotice(result.ok ? (result.message ?? fallback) : (result.error ?? fallback));
  };

  if (!isAuthenticated) {
    return (
      <section className="body-card" aria-labelledby="reminders-body-heading">
        <h2 id="reminders-body-heading">로그인하고 내 알림을 관리해요</h2>
        <p className="section-head__sub">
          로그인하면 우리 고양이의 급여·체중·투약 일정을 저장하고 관리할 수 있어요.
        </p>
        <Button variant="primary" size="m" onClick={() => onNavigate("/login")}>
          로그인
        </Button>
      </section>
    );
  }

  return (
    <section className="body-card" aria-labelledby="reminders-body-heading">
      <div className="section-head">
        <div>
          <h2 id="reminders-body-heading">다가오는 알림</h2>
          <p className="section-head__sub">
            완료한 반복 일정은 다음 주기에 다시 표시돼요.
          </p>
        </div>
        <Button
          variant="primary"
          size="s"
          onClick={() => {
            setEditingReminder(null);
            setIsModalOpen(true);
          }}
        >
          <Icon name="add" size={16} />
          알림 추가
        </Button>
      </div>

      <div className="notice notice--warning" role="note">
        <span className="notice__body">
          <Icon name="notifications" size={16} />
          이 화면은 앱 안의 일정 관리용이며, 카카오톡·푸시 알림은 발송하지 않아요.
        </span>
      </div>

      {notice && (
        <div className="notice notice--green" role="status">
          <span className="notice__body">
            <Icon name="check" size={16} />
            {notice}
          </span>
        </div>
      )}

      <div className="reminders-filters" role="group" aria-label="알림 유형 필터">
        <div className="chip-group">
          {FILTERS.map((item) => (
            <Chip
              key={item.value}
              label={item.label}
              active={filter === item.value}
              onClick={() => setFilter(item.value)}
            />
          ))}
        </div>
      </div>

      {visibleReminders.length === 0 ? (
        <div className="empty-card">
          <p>
            {reminders.length === 0
              ? "등록한 알림이 없어요. 새 알림을 만들거나 기본 루틴을 추가해 보세요."
              : "이 유형에 해당하는 알림이 없어요."}
          </p>
          {reminders.length === 0 && (
            <div className="chip-group">
              <Button
                variant="secondary"
                size="s"
                loading={seedingReminders}
                onClick={async () => {
                  setNotice(null);
                  setSeedingReminders(true);
                  const result = await onSeedReminders();
                  setSeedingReminders(false);
                  setNotice(
                    result.ok
                      ? (result.message ?? "기본 루틴을 추가했어요.")
                      : (result.error ?? "기본 루틴을 추가하지 못했어요."),
                  );
                }}
              >
                기본 루틴 추가
              </Button>
            </div>
          )}
        </div>
      ) : (
        <ul className="list-rows">
          {visibleReminders.map((reminder) => (
            <li
              key={reminder.reminderId}
              className={`list-row reminder-row${reminder.isEnabled ? "" : " reminder-row--disabled"}`}
            >
              <span className="list-row__icon" aria-hidden="true">
                <Icon name={CATEGORY_ICONS[reminder.category]} size={20} />
              </span>
              <div className="list-row__main">
                <div className="list-row__title-row">
                  <strong>{reminder.title}</strong>
                  <Badge tone="brand">{REPEAT_LABELS[reminder.repeatRule]}</Badge>
                  <Badge tone={reminder.isEnabled ? "green" : "neutral"}>
                    {reminder.isEnabled ? "사용 중" : "꺼짐"}
                  </Badge>
                </div>
                <span className="list-row__sub reminder-row__time">
                  {CATEGORY_LABELS[reminder.category]} · {formatReminderTime(reminder.scheduledAt)}
                </span>
                {reminder.memo && <span className="list-row__sub">{reminder.memo}</span>}
              </div>
              <div className="reminder-row__actions">
                {reminder.isEnabled && (
                  <Button
                    variant="primary"
                    size="s"
                    disabled={busyReminderId !== null}
                    loading={busyReminderId === reminder.reminderId}
                    onClick={() =>
                      runReminderAction(
                        reminder.reminderId,
                        () => onCompleteReminder(reminder),
                        "알림을 완료했어요.",
                      )
                    }
                  >
                    완료
                  </Button>
                )}
                <Button
                  variant="secondary"
                  size="s"
                  disabled={busyReminderId !== null}
                  onClick={() => {
                    setEditingReminder(reminder);
                    setIsModalOpen(true);
                  }}
                >
                  수정
                </Button>
                <Button
                  variant="secondary"
                  size="s"
                  aria-label={`${reminder.title} 알림 ${reminder.isEnabled ? "끄기" : "켜기"}`}
                  disabled={busyReminderId !== null}
                  loading={busyReminderId === reminder.reminderId}
                  onClick={() =>
                    runReminderAction(
                      reminder.reminderId,
                      () => onSetReminderEnabled(reminder.reminderId, !reminder.isEnabled),
                      "알림 상태를 변경했어요.",
                    )
                  }
                >
                  {reminder.isEnabled ? "끄기" : "켜기"}
                </Button>
                <Button
                  variant="danger"
                  size="s"
                  disabled={busyReminderId !== null}
                  loading={busyReminderId === reminder.reminderId}
                  onClick={() => {
                    if (
                      window.confirm(
                        `"${reminder.title}" 알림을 삭제할까요? 삭제한 알림은 복구할 수 없어요.`,
                      )
                    ) {
                      void runReminderAction(
                        reminder.reminderId,
                        () => onDeleteReminder(reminder.reminderId),
                        "알림을 삭제했어요.",
                      );
                    }
                  }}
                >
                  삭제
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ReminderModal
        open={isModalOpen}
        onClose={closeModal}
        initialReminder={editingReminder ?? undefined}
        onSave={saveReminder}
      />
    </section>
  );
}
