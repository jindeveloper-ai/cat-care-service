import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { CatAvatar } from "../components/ui/CatAvatar";
import { Chip } from "../components/ui/Chip";
import { Field } from "../components/ui/Field";
import { Icon } from "../components/ui/Icon";
import { OverlayDialog } from "../components/ui/OverlayDialog";
import type { HeroCatSnapshot } from "../components/sections/HeroSection";
import { CatLogModal } from "../features/mypage/CatLogModal";
import type {
  ActionResult,
  AuthSession,
  CatHealthLog,
  CatHealthLogInput,
  LogFilterType,
} from "../features/mypage/mypage.types";
import {
  ACTIVITY_MOOD_LABELS,
  LOG_FILTER_OPTIONS,
  LOG_TYPE_LABELS,
  MEAL_PORTION_LABELS,
  STOOL_STATUS_LABELS,
} from "../features/mypage/mypage.validation";

interface MyPageProps {
  session: AuthSession;
  cat: HeroCatSnapshot;
  logs: CatHealthLog[];
  onLogout: () => Promise<void>;
  onUpdateAccount: (params: {
    nickname: string;
    currentPassword?: string;
    newPassword?: string;
  }) => Promise<ActionResult>;
  onDeleteAccount: (password: string, confirmDelete: boolean) => Promise<ActionResult>;
  onUpdateCatPhoto: (file: File | null) => Promise<ActionResult>;
  onSaveLog: (input: CatHealthLogInput, editingLogId?: string) => Promise<ActionResult>;
  onDeleteLog: (logId: string) => Promise<ActionResult>;
}

type MyPageTab = "logs" | "account";

export function MyPage({
  session,
  cat,
  logs,
  onLogout,
  onUpdateAccount,
  onDeleteAccount,
  onUpdateCatPhoto,
  onSaveLog,
  onDeleteLog,
}: MyPageProps) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<MyPageTab>("logs");
  const [logFilter, setLogFilter] = useState<LogFilterType>("ALL");
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<CatHealthLog | null>(null);
  const [feedback, setFeedback] = useState<{ tone: "green" | "danger"; text: string } | null>(null);

  // Account edit form state
  const [nickname, setNickname] = useState(session.nickname);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // Hard Delete confirmation modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [savingAccount, setSavingAccount] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const filteredLogs = useMemo(
    () => (logFilter === "ALL" ? logs : logs.filter((item) => item.logType === logFilter)),
    [logs, logFilter],
  );

  const handleAccountSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSavingAccount(true);
    const res = await onUpdateAccount({
      nickname,
      currentPassword: currentPassword || undefined,
      newPassword: newPassword || undefined,
    });
    setSavingAccount(false);
    if (!res.ok) {
      setFeedback({ tone: "danger", text: res.error ?? "회원정보를 저장하지 못했어요." });
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setFeedback({ tone: "green", text: res.message ?? "회원정보를 저장했어요." });
  };

  const handleConfirmDelete = async (event: FormEvent) => {
    event.preventDefault();
    setDeletingAccount(true);
    const res = await onDeleteAccount(deletePassword, confirmDelete);
    setDeletingAccount(false);
    if (!res.ok) {
      setDeleteError(res.error ?? "비밀번호와 탈퇴 동의 확인을 정확히 입력해 주세요.");
      return;
    }
    setIsDeleteModalOpen(false);
  };

  const handlePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const res = await onUpdateCatPhoto(file);
    setFeedback({
      tone: res.ok ? "green" : "danger",
      text: res.ok
        ? (res.message ?? "고양이 프로필 사진을 저장했어요.")
        : (res.error ?? "사진을 저장하지 못했어요."),
    });
  };

  const handleRemovePhoto = async () => {
    const res = await onUpdateCatPhoto(null);
    if (res.message) setFeedback({ tone: "green", text: res.message });
  };

  return (
    <div className="mypage">
      <section className="mypage-header" aria-label="내 계정 요약">
        <div className="mypage-header__user">
          <button
            type="button"
            className="mypage-photo-trigger"
            aria-label={`${cat.name} 프로필 사진 ${cat.profileImageUrl ? "변경" : "추가"}`}
            onClick={() => photoInputRef.current?.click()}
          >
            <CatAvatar
              src={cat.profileImageUrl}
              alt={`${cat.name} 프로필 사진`}
              size="lg"
            />
            <span className="mypage-photo-trigger__badge" aria-hidden="true">
              <Icon name="photoCamera" size={16} />
            </span>
          </button>

          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label="고양이 프로필 사진 파일 선택"
            onChange={handlePhotoChange}
          />

          <div>
            <h1>{session.nickname}님</h1>
            <p className="mypage-header__email">{session.email}</p>
            <div className="mypage-photo-actions">
              <Button
                variant="secondary"
                size="s"
                onClick={() => photoInputRef.current?.click()}
              >
                <Icon name="photoCamera" size={16} />
                {cat.profileImageUrl ? "고양이 사진 변경" : "고양이 사진 추가"}
              </Button>
              {cat.profileImageUrl && (
                <Button variant="ghost" size="s" onClick={handleRemovePhoto}>
                  사진 삭제
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="mypage-header__right">
          <Badge tone="brand">
            <Icon name="cat" size={16} />
            <span className="tabular-nums">
              {cat.name} · 현재 {cat.currentWeightKg.toFixed(2)}kg
            </span>
          </Badge>
          <Button variant="secondary" size="s" onClick={onLogout}>
            <Icon name="logout" size={16} />
            로그아웃
          </Button>
        </div>
      </section>

      <div className="segmented" role="tablist" aria-label="마이페이지 메뉴">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "logs"}
          className={`segmented__btn${activeTab === "logs" ? " segmented__btn--active" : ""}`}
          onClick={() => {
            setActiveTab("logs");
            setFeedback(null);
          }}
        >
          고양이 기록 보기 ({logs.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "account"}
          className={`segmented__btn${activeTab === "account" ? " segmented__btn--active" : ""}`}
          onClick={() => {
            setActiveTab("account");
            setNickname(session.nickname);
            setFeedback(null);
          }}
        >
          회원정보 · 탈퇴
        </button>
      </div>

      {feedback && (
        <div className={`notice notice--${feedback.tone}`} role="status">
          <span className="notice__body">
            <Icon name={feedback.tone === "green" ? "check" : "alert"} size={16} />
            {feedback.text}
          </span>
        </div>
      )}

      {activeTab === "logs" ? (
        <section className="mypage-section" aria-label="고양이 상태 기록 목록">
          <div className="mypage-toolbar">
            <div className="chip-group" role="group" aria-label="기록 필터">
              {LOG_FILTER_OPTIONS.map((option) => (
                <Chip
                  key={option.value}
                  label={option.label}
                  active={logFilter === option.value}
                  onClick={() => setLogFilter(option.value)}
                />
              ))}
            </div>
            <Button
              variant="primary"
              size="s"
              onClick={() => {
                setEditingLog(null);
                setIsLogModalOpen(true);
              }}
            >
              <Icon name="add" size={16} />
              상태 기록 추가
            </Button>
          </div>

          {filteredLogs.length === 0 ? (
            <div className="empty-card">
              <p>아직 기록된 고양이 상태가 없어요. 첫 기록을 남겨보세요!</p>
              <Button
                variant="primary"
                size="m"
                onClick={() => {
                  setEditingLog(null);
                  setIsLogModalOpen(true);
                }}
              >
                첫 기록 남기기
              </Button>
            </div>
          ) : (
            <ul className="log-list">
              {filteredLogs.map((log) => (
                <li key={log.logId} className="log-card">
                  <div className="log-card__top">
                    <div className="log-card__meta">
                      <Badge tone={log.logType === "HEALTH" ? "green" : "brand"}>
                        {LOG_TYPE_LABELS[log.logType]}
                      </Badge>
                      <time className="log-card__date tabular-nums">{log.logDate}</time>
                    </div>
                    <div className="log-card__actions">
                      <Button
                        variant="icon"
                        aria-label={`${log.logDate} 기록 수정`}
                        onClick={() => {
                          setEditingLog(log);
                          setIsLogModalOpen(true);
                        }}
                      >
                        <Icon name="edit" size={16} />
                      </Button>
                      <Button
                        variant="icon"
                        aria-label={`${log.logDate} 기록 삭제`}
                        onClick={async () => {
                          const res = await onDeleteLog(log.logId);
                          setFeedback({
                            tone: res.ok ? "green" : "danger",
                            text: res.ok
                              ? (res.message ?? "기록을 삭제했어요.")
                              : (res.error ?? "기록을 삭제하지 못했어요."),
                          });
                        }}
                      >
                        <Icon name="delete" size={16} />
                      </Button>
                    </div>
                  </div>

                  <dl className="log-card__tags">
                    {log.weightKg != null && (
                      <div>
                        <dt>체중</dt>
                        <dd className="tabular-nums">{log.weightKg.toFixed(2)}kg</dd>
                      </div>
                    )}
                    {log.mealPortion && (
                      <div>
                        <dt>식단</dt>
                        <dd>
                          {MEAL_PORTION_LABELS[log.mealPortion]}
                          {log.mealKcal != null ? ` (${log.mealKcal}kcal)` : ""}
                        </dd>
                      </div>
                    )}
                    {log.treatTag && (
                      <div>
                        <dt>간식</dt>
                        <dd>{log.treatTag}</dd>
                      </div>
                    )}
                    {log.stoolStatus && (
                      <div>
                        <dt>배변</dt>
                        <dd>{STOOL_STATUS_LABELS[log.stoolStatus]}</dd>
                      </div>
                    )}
                    {log.waterMl != null && (
                      <div>
                        <dt>음수량</dt>
                        <dd className="tabular-nums">{log.waterMl}ml</dd>
                      </div>
                    )}
                    {log.activityMood && (
                      <div>
                        <dt>활동·기분</dt>
                        <dd>{ACTIVITY_MOOD_LABELS[log.activityMood]}</dd>
                      </div>
                    )}
                    {log.medicationNote && (
                      <div>
                        <dt>투약</dt>
                        <dd>{log.medicationNote}</dd>
                      </div>
                    )}
                  </dl>

                  {log.symptomVetMemo && (
                    <p className="log-card__memo">{log.symptomVetMemo}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <div className="mypage-account-grid">
          <section className="mypage-section" aria-labelledby="account-edit-heading">
            <h2 id="account-edit-heading" className="mypage-section__title">
              회원정보 수정
            </h2>
            <form className="form-stack" onSubmit={handleAccountSubmit}>
              <Field id="acc-email" label="이메일">
                <input
                  id="acc-email"
                  type="email"
                  value={session.email}
                  disabled
                  className="input"
                />
              </Field>

              <Field id="acc-nickname" label="닉네임" hint="공백 없이 2~20자">
                <input
                  id="acc-nickname"
                  type="text"
                  maxLength={20}
                  value={nickname}
                  className="input"
                  onChange={(event) => setNickname(event.target.value)}
                />
              </Field>

              <Field id="acc-cur-pw" label="현재 비밀번호 (비밀번호 변경 시 필수)">
                <input
                  id="acc-cur-pw"
                  type="password"
                  autoComplete="current-password"
                  maxLength={32}
                  placeholder="현재 비밀번호 입력"
                  value={currentPassword}
                  className="input"
                  onChange={(event) => setCurrentPassword(event.target.value)}
                />
              </Field>

              <Field
                id="acc-new-pw"
                label="새 비밀번호 (선택)"
                hint="8~32자 영문·숫자·특수문자 조합"
              >
                <input
                  id="acc-new-pw"
                  type="password"
                  autoComplete="new-password"
                  maxLength={32}
                  placeholder="변경할 비밀번호 입력"
                  value={newPassword}
                  className="input"
                  onChange={(event) => setNewPassword(event.target.value)}
                />
              </Field>

              <Button type="submit" variant="primary" size="l" fullWidth loading={savingAccount}>
                회원정보 저장하기
              </Button>
            </form>
          </section>

          <section className="mypage-section mypage-danger" aria-labelledby="account-delete-heading">
            <h2 id="account-delete-heading" className="mypage-section__title">
              회원탈퇴
            </h2>
            <p className="mypage-danger__desc">
              탈퇴하면 계정과 고양이 프로필, 모든 상태 기록·알림이 즉시 영구 삭제되며 복구할 수
              없어요.
            </p>
            <Button
              variant="danger"
              size="m"
              onClick={() => {
                setDeletePassword("");
                setConfirmDelete(false);
                setDeleteError(null);
                setIsDeleteModalOpen(true);
              }}
            >
              회원탈퇴 진행하기
            </Button>
          </section>
        </div>
      )}

      <CatLogModal
        open={isLogModalOpen}
        initialLog={editingLog}
        onClose={() => setIsLogModalOpen(false)}
        onSave={async (input, editingId) => {
          const res = await onSaveLog(input, editingId);
          setFeedback({
            tone: res.ok ? "green" : "danger",
            text: res.ok
              ? (res.message ?? "기록을 저장했어요.")
              : (res.error ?? "기록을 저장하지 못했어요."),
          });
        }}
      />

      <OverlayDialog
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        label="회원탈퇴 확인"
        variant="modal"
      >
        <div className="modal-head">
          <h2>정말 탈퇴할까요?</h2>
          <Button variant="icon" aria-label="창 닫기" onClick={() => setIsDeleteModalOpen(false)}>
            <Icon name="x" size={20} />
          </Button>
        </div>
        <form className="modal-body form-stack" onSubmit={handleConfirmDelete}>
          <div className="notice notice--danger" role="alert">
            <span className="notice__body">
              <Icon name="alert" size={16} />
              계정과 고양이 프로필·상태 기록·알림이 즉시 영구 삭제되며 복구할 수 없어요.
            </span>
          </div>

          {deleteError && (
            <p className="field__error" role="alert">
              {deleteError}
            </p>
          )}

          <Field id="del-pw" label="비밀번호 재확인">
            <input
              id="del-pw"
              type="password"
              maxLength={32}
              placeholder="현재 비밀번호를 입력해 주세요"
              value={deletePassword}
              className="input"
              onChange={(event) => {
                setDeletePassword(event.target.value);
                if (deleteError) setDeleteError(null);
              }}
            />
          </Field>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={confirmDelete}
              onChange={(event) => {
                setConfirmDelete(event.target.checked);
                if (deleteError) setDeleteError(null);
              }}
            />
            <span>즉시 영구 삭제되며 복구할 수 없다는 안내를 확인했고 탈퇴에 동의해요.</span>
          </label>

          <div className="modal-actions">
            <Button variant="secondary" size="m" onClick={() => setIsDeleteModalOpen(false)}>
              취소
            </Button>
            <Button type="submit" variant="danger" size="m" loading={deletingAccount}>
              영구 삭제하고 탈퇴하기
            </Button>
          </div>
        </form>
      </OverlayDialog>
    </div>
  );
}
