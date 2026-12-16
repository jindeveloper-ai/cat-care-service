export type BodyCondition = "UNDERWEIGHT" | "IDEAL" | "OVERWEIGHT" | "OBESE";
export type HealthLogType = "WEIGHT" | "MEAL" | "TREAT" | "HEALTH";
export type LogFilterType = "ALL" | HealthLogType;
export type MealPortion = "LOW" | "NORMAL" | "HIGH";
export type StoolStatus = "NORMAL" | "SOFT" | "DIARRHEA" | "CONSTIPATION";
export type ActivityMood = "ACTIVE" | "NORMAL" | "LETHARGIC" | "ANXIOUS";

export interface UserAccount {
  userId: string;
  email: string;
  password: string;
  nickname: string;
}

export interface AuthSession {
  userId: string;
  email: string;
  nickname: string;
  accessToken: string;
}

export interface CatHealthLog {
  logId: string;
  logDate: string;
  logType: HealthLogType;
  weightKg?: number | null;
  mealPortion?: MealPortion | null;
  mealKcal?: number | null;
  treatTag?: string | null;
  stoolStatus?: StoolStatus | null;
  waterMl?: number | null;
  medicationNote?: string | null;
  activityMood?: ActivityMood | null;
  symptomVetMemo?: string | null;
  createdAt?: string;
}

export type CatHealthLogInput = Omit<CatHealthLog, "logId" | "createdAt">;

export type ReminderCategory = "MEAL" | "WEIGH_IN" | "CARE";
export type RepeatRule = "NONE" | "DAILY" | "WEEKLY" | "MONTHLY";

export interface CatReminder {
  reminderId: string;
  category: ReminderCategory;
  title: string;
  scheduledAt: string;
  repeatRule: RepeatRule;
  isEnabled: boolean;
  lastCompletedAt?: string | null;
  memo?: string | null;
}

export type CatReminderInput = Omit<CatReminder, "reminderId" | "lastCompletedAt">;

export interface CatProfileInput {
  name: string;
  targetWeightKg?: number | null;
  bodyCondition?: BodyCondition | null;
  neutered: boolean;
  birthYearMonth?: string | null;
}

export interface ActionResult {
  ok: boolean;
  message?: string;
  error?: string;
}
