import type {
  ActivityMood,
  HealthLogType,
  LogFilterType,
  MealPortion,
  StoolStatus,
} from "./mypage.types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,32}$/;

export const LOG_FILTER_OPTIONS: ReadonlyArray<{ value: LogFilterType; label: string }> = [
  { value: "ALL", label: "전체" },
  { value: "WEIGHT", label: "체중" },
  { value: "MEAL", label: "식단" },
  { value: "TREAT", label: "간식" },
  { value: "HEALTH", label: "건강·상태" },
];

export const LOG_TYPE_LABELS: Record<HealthLogType, string> = {
  WEIGHT: "체중",
  MEAL: "식단",
  TREAT: "간식",
  HEALTH: "건강·상태",
};

export const MEAL_PORTION_LABELS: Record<MealPortion, string> = {
  LOW: "적게",
  NORMAL: "정량",
  HIGH: "많이",
};

export const STOOL_STATUS_LABELS: Record<StoolStatus, string> = {
  NORMAL: "정상",
  SOFT: "무른변",
  DIARRHEA: "설사",
  CONSTIPATION: "변비",
};

export const ACTIVITY_MOOD_LABELS: Record<ActivityMood, string> = {
  ACTIVE: "활발",
  NORMAL: "보통",
  LETHARGIC: "무기력",
  ANXIOUS: "예민",
};

export function validateEmail(email: string): string | null {
  const value = email.trim();
  if (!value) return "이메일을 입력해 주세요.";
  if (value.length > 100 || !EMAIL_RE.test(value)) {
    return "올바른 이메일 형식으로 입력해 주세요.";
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return "비밀번호를 입력해 주세요.";
  if (!PASSWORD_RE.test(password)) {
    return "비밀번호는 8~32자 영문·숫자·특수문자 조합으로 입력해 주세요.";
  }
  return null;
}

export function validateNickname(nickname: string): string | null {
  if (/\s/.test(nickname) || nickname.length < 2 || nickname.length > 20) {
    return "닉네임은 공백 없이 2~20자로 입력해 주세요.";
  }
  return null;
}

export function getTodayKst(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
