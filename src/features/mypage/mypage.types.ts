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
}

export type CatHealthLogInput = Omit<CatHealthLog, "logId">;

export interface ActionResult {
  ok: boolean;
  message?: string;
  error?: string;
}
