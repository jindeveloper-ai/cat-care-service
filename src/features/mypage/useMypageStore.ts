import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import type { HeroCatSnapshot } from "../../components/sections/HeroSection";
import { supabase } from "../../lib/supabase";
import { getNextReminderSchedule } from "../reminders/reminderSchedule";
import type {
  ActionResult,
  ActivityMood,
  AuthSession,
  BodyCondition,
  CatHealthLog,
  CatHealthLogInput,
  CatProfileInput,
  CatReminder,
  CatReminderInput,
  HealthLogType,
  MealPortion,
  ReminderCategory,
  RepeatRule,
  StoolStatus,
} from "./mypage.types";
import { getTodayKst, validateEmail, validateNickname, validatePassword } from "./mypage.validation";

const CAT_BUCKET = "cat-photos";
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

interface DbCatRow {
  cat_id: string;
  name: string;
  initial_weight_kg: number | null;
  current_weight_kg: number | null;
  target_weight_kg: number | null;
  body_condition: BodyCondition | null;
  neutered: boolean;
  birth_year_month: string | null;
  profile_image_url: string | null;
}

interface DbLogRow {
  log_id: string;
  log_date: string;
  log_type: HealthLogType;
  weight_kg: number | null;
  meal_portion: MealPortion | null;
  meal_kcal: number | null;
  treat_tag: string | null;
  stool_status: StoolStatus | null;
  water_ml: number | null;
  medication_note: string | null;
  activity_mood: ActivityMood | null;
  symptom_vet_memo: string | null;
  created_at: string;
}

interface DbReminderRow {
  reminder_id: string;
  category: ReminderCategory;
  title: string;
  scheduled_at: string;
  repeat_rule: RepeatRule;
  is_enabled: boolean;
  last_completed_at: string | null;
  memo: string | null;
}

const DEFAULT_HERO_CAT: HeroCatSnapshot = {
  name: "모찌",
  bodyLabel: "체중 관리 중",
  bodyCondition: "OVERWEIGHT",
  birthYearMonth: null,
  initialWeightKg: 6.4,
  currentWeightKg: 6.4,
  targetWeightKg: 5.2,
  targetWeightSet: false,
  deltaFromPrevKg: 0,
  neutered: true,
  streakDays: 0,
  profileImageUrl: null,
};

const BODY_LABELS: Record<string, string> = {
  UNDERWEIGHT: "체중 늘리기",
  IDEAL: "적정 체중 유지",
  OVERWEIGHT: "통통 · 체중 관리 중",
  OBESE: "뚱냥이 · 감량 중",
};

function mapLogRow(row: DbLogRow): CatHealthLog {
  return {
    logId: row.log_id,
    logDate: row.log_date,
    logType: row.log_type,
    weightKg: row.weight_kg != null ? Number(row.weight_kg) : null,
    mealPortion: row.meal_portion,
    mealKcal: row.meal_kcal,
    treatTag: row.treat_tag,
    stoolStatus: row.stool_status,
    waterMl: row.water_ml,
    medicationNote: row.medication_note,
    activityMood: row.activity_mood,
    symptomVetMemo: row.symptom_vet_memo,
    createdAt: row.created_at,
  };
}

function mapReminderRow(row: DbReminderRow): CatReminder {
  return {
    reminderId: row.reminder_id,
    category: row.category,
    title: row.title,
    scheduledAt: row.scheduled_at,
    repeatRule: row.repeat_rule,
    isEnabled: row.is_enabled,
    lastCompletedAt: row.last_completed_at,
    memo: row.memo,
  };
}

function addKstDays(date: string, days: number): string {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

function resizeImageToBlob(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read_error"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(file);
      img.onload = () => {
        const maxSide = 320;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => resolve(blob ?? file),
          "image/jpeg",
          0.85,
        );
      };
      img.src = String(reader.result ?? "");
    };
    reader.readAsDataURL(file);
  });
}

function computeStreakDays(logs: CatHealthLog[]): number {
  const uniqueDates = Array.from(new Set(logs.map((item) => item.logDate))).sort((a, b) =>
    b.localeCompare(a),
  );
  if (uniqueDates.length === 0) return 0;
  let streak = 1;
  for (let i = 1; i < uniqueDates.length; i += 1) {
    const prev = new Date(`${uniqueDates[i - 1]}T00:00:00Z`).getTime();
    const curr = new Date(`${uniqueDates[i]}T00:00:00Z`).getTime();
    if (prev - curr === 86_400_000) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

export interface SignUpResult extends ActionResult {
  needsEmailConfirm?: boolean;
}

export function useMypageStore() {
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [catRow, setCatRow] = useState<DbCatRow | null>(null);
  const [logs, setLogs] = useState<CatHealthLog[]>([]);
  const [reminders, setReminders] = useState<CatReminder[]>([]);

  const loadUserData = useCallback(async (user: User, accessToken: string) => {
    const { data: profile } = await supabase
      .from("users")
      .select("nickname, email")
      .eq("user_id", user.id)
      .maybeSingle();

    const fallbackNickname =
      (typeof user.user_metadata?.nickname === "string" && user.user_metadata.nickname.trim()) ||
      (user.email?.split("@")[0] ?? "집사").slice(0, 20);

    setSession({
      userId: user.id,
      email: profile?.email ?? user.email ?? "",
      nickname: profile?.nickname ?? fallbackNickname,
      accessToken,
    });

    const { data: catData } = await supabase
      .from("cats")
      .select(
        "cat_id, name, initial_weight_kg, current_weight_kg, target_weight_kg, body_condition, neutered, birth_year_month, profile_image_url",
      )
      .eq("user_id", user.id)
      .is("deleted_at", null)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle<DbCatRow>();

    setCatRow(catData ?? null);

    if (catData) {
      const [{ data: logData }, { data: reminderData }] = await Promise.all([
        supabase
          .from("diet_weight_logs")
          .select(
            "log_id, log_date, log_type, weight_kg, meal_portion, meal_kcal, treat_tag, stool_status, water_ml, medication_note, activity_mood, symptom_vet_memo, created_at",
          )
          .eq("cat_id", catData.cat_id)
          .order("log_date", { ascending: false })
          .order("created_at", { ascending: false })
          .returns<DbLogRow[]>(),
        supabase
          .from("reminders")
          .select(
            "reminder_id, category, title, scheduled_at, repeat_rule, is_enabled, last_completed_at, memo",
          )
          .eq("cat_id", catData.cat_id)
          .order("scheduled_at", { ascending: true })
          .returns<DbReminderRow[]>(),
      ]);

      setLogs((logData ?? []).map(mapLogRow));
      setReminders((reminderData ?? []).map(mapReminderRow));
    } else {
      setLogs([]);
      setReminders([]);
    }
  }, []);

  const refreshCatAndLogs = useCallback(async () => {
    if (!session) return;
    const { data: authData } = await supabase.auth.getSession();
    if (authData.session?.user) {
      await loadUserData(authData.session.user, authData.session.access_token);
    }
  }, [session, loadUserData]);

  useEffect(() => {
    let active = true;

    void supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      if (data.session?.user) {
        await loadUserData(data.session.user, data.session.access_token);
      }
      if (active) setAuthReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (nextSession?.user) {
        void loadUserData(nextSession.user, nextSession.access_token);
      } else {
        setSession(null);
        setCatRow(null);
        setLogs([]);
        setReminders([]);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadUserData]);

  const catSnapshot = useMemo<HeroCatSnapshot>(() => {
    if (!catRow) return DEFAULT_HERO_CAT;

    const weightLogs = logs.filter(
      (item): item is CatHealthLog & { weightKg: number } => item.weightKg != null,
    );
    const currentWeightKg = Number(
      catRow.current_weight_kg ?? weightLogs[0]?.weightKg ?? catRow.initial_weight_kg ?? 6.4,
    );
    const prevWeightKg = weightLogs[1]?.weightKg ?? currentWeightKg;
    const deltaFromPrevKg = Number((currentWeightKg - prevWeightKg).toFixed(2));

    return {
      name: catRow.name,
      bodyLabel: BODY_LABELS[catRow.body_condition ?? ""] ?? "체중 관리 중",
      bodyCondition: catRow.body_condition,
      birthYearMonth: catRow.birth_year_month,
      initialWeightKg: Number(catRow.initial_weight_kg ?? currentWeightKg),
      currentWeightKg,
      targetWeightKg: Number(catRow.target_weight_kg ?? 5.2),
      targetWeightSet: catRow.target_weight_kg != null,
      deltaFromPrevKg,
      neutered: catRow.neutered,
      streakDays: computeStreakDays(logs),
      profileImageUrl: catRow.profile_image_url,
    };
  }, [catRow, logs]);

  const login = useCallback(
    async (email: string, password: string): Promise<ActionResult> => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error || !data.session?.user) {
        const msg = error?.message.toLowerCase() ?? "";
        if (msg.includes("email not confirmed")) {
          return {
            ok: false,
            error: "이메일 인증이 아직 완료되지 않았어요. 메일함의 인증 링크를 먼저 확인해 주세요.",
          };
        }
        return { ok: false, error: "이메일 또는 비밀번호가 올바르지 않아요." };
      }

      await loadUserData(data.session.user, data.session.access_token);
      return { ok: true };
    },
    [loadUserData],
  );

  const signUp = useCallback(
    async (params: {
      email: string;
      password: string;
      nickname: string;
    }): Promise<SignUpResult> => {
      const normalizedEmail = params.email.trim().toLowerCase();
      if (validateEmail(normalizedEmail)) {
        return { ok: false, error: "올바른 이메일 형식으로 입력해 주세요." };
      }
      if (validateNickname(params.nickname) || validatePassword(params.password)) {
        return { ok: false, error: "닉네임과 비밀번호 형식을 다시 확인해 주세요." };
      }

      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password: params.password,
        options: {
          data: { nickname: params.nickname },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (error) {
        const msg = error.message.toLowerCase();
        if (msg.includes("already registered")) {
          return { ok: false, error: "이미 가입된 이메일이에요. 로그인해 주세요." };
        }
        if (msg.includes("rate limit")) {
          return { ok: false, error: "잠시 후 다시 인증 메일을 요청해 주세요." };
        }
        return { ok: false, error: "회원가입을 처리하지 못했어요. 잠시 후 다시 시도해 주세요." };
      }

      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        return {
          ok: false,
          error: "이미 가입 및 인증이 완료된 이메일이에요. 로그인 탭에서 바로 로그인해 주세요.",
        };
      }

      if (data.session?.user) {
        await loadUserData(data.session.user, data.session.access_token);
        return { ok: true, needsEmailConfirm: false, message: "회원가입이 완료되었어요." };
      }

      return {
        ok: true,
        needsEmailConfirm: true,
        message: "인증 메일을 보냈어요. 메일함에서 인증 링크를 누르거나 6자리 코드를 입력해 주세요.",
      };
    },
    [loadUserData],
  );

  const verifySignupOtp = useCallback(
    async (email: string, token: string): Promise<ActionResult> => {
      const { data, error } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: token.trim(),
        type: "signup",
      });

      if (error || !data.session?.user) {
        return {
          ok: false,
          error: "인증번호가 올바르지 않거나 만료되었어요. 메일함을 다시 확인해 주세요.",
        };
      }

      await loadUserData(data.session.user, data.session.access_token);
      return { ok: true, message: "이메일 인증과 회원가입이 완료되었어요." };
    },
    [loadUserData],
  );

  const resendSignupEmail = useCallback(async (email: string): Promise<ActionResult> => {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: `${window.location.origin}/login` },
    });
    if (error) {
      return { ok: false, error: "인증 메일을 다시 보내지 못했어요. 잠시 후 시도해 주세요." };
    }
    return { ok: true, message: "인증 메일을 다시 보냈어요. 메일함을 확인해 주세요." };
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setCatRow(null);
    setLogs([]);
    setReminders([]);
  }, []);

  const updateAccount = useCallback(
    async (params: {
      nickname: string;
      currentPassword?: string;
      newPassword?: string;
    }): Promise<ActionResult> => {
      if (!session) {
        return { ok: false, error: "로그인이 필요해요. 다시 로그인해 주세요." };
      }
      if (validateNickname(params.nickname)) {
        return { ok: false, error: "닉네임은 2~20자, 비밀번호는 8자 이상으로 입력해 주세요." };
      }

      if (params.newPassword) {
        if (!params.currentPassword) {
          return { ok: false, error: "비밀번호를 바꾸려면 현재 비밀번호를 입력해 주세요." };
        }
        if (validatePassword(params.newPassword)) {
          return { ok: false, error: "닉네임은 2~20자, 비밀번호는 8자 이상으로 입력해 주세요." };
        }

        const { error: verifyErr } = await supabase.auth.signInWithPassword({
          email: session.email,
          password: params.currentPassword,
        });
        if (verifyErr) {
          return { ok: false, error: "현재 비밀번호가 일치하지 않아요." };
        }

        const { error: pwErr } = await supabase.auth.updateUser({
          password: params.newPassword,
        });
        if (pwErr) {
          return { ok: false, error: "비밀번호를 변경하지 못했어요. 다시 시도해 주세요." };
        }
      }

      const { error: profileErr } = await supabase
        .from("users")
        .update({ nickname: params.nickname })
        .eq("user_id", session.userId);

      if (profileErr) {
        return { ok: false, error: "회원정보를 저장하지 못했어요. 다시 시도해 주세요." };
      }

      setSession((prev) => (prev ? { ...prev, nickname: params.nickname } : null));
      return { ok: true, message: "회원정보를 저장했어요." };
    },
    [session],
  );

  const deleteAccount = useCallback(
    async (password: string, confirmDelete: boolean): Promise<ActionResult> => {
      if (!session) {
        return { ok: false, error: "로그인이 필요해요. 다시 로그인해 주세요." };
      }
      if (!confirmDelete || !password) {
        return { ok: false, error: "비밀번호와 탈퇴 동의 확인을 정확히 입력해 주세요." };
      }

      const { error: reauthErr } = await supabase.auth.signInWithPassword({
        email: session.email,
        password,
      });
      if (reauthErr) {
        return { ok: false, error: "비밀번호와 탈퇴 동의 확인을 정확히 입력해 주세요." };
      }

      if (catRow) {
        await supabase.storage
          .from(CAT_BUCKET)
          .remove([`${session.userId}/${catRow.cat_id}.jpg`]);
      }

      const { error: rpcErr } = await supabase.rpc("delete_my_account");
      if (rpcErr) {
        return { ok: false, error: "탈퇴를 완료하지 못했어요. 잠시 후 다시 시도해 주세요." };
      }

      await supabase.auth.signOut();
      setSession(null);
      setCatRow(null);
      setLogs([]);
      return { ok: true, message: "계정과 모든 고양이 기록이 영구 삭제되었어요." };
    },
    [session, catRow],
  );

  const updateCatProfile = useCallback(
    async (input: CatProfileInput): Promise<ActionResult> => {
      if (!session || !catRow) {
        return { ok: false, error: "로그인이 필요해요. 다시 로그인해 주세요." };
      }

      const trimmedName = input.name.trim();
      if (!trimmedName) {
        return { ok: false, error: "고양이 이름을 입력해 주세요." };
      }
      if (trimmedName.length > 20) {
        return { ok: false, error: "이름은 20자 이내로 입력해 주세요." };
      }

      const targetKg =
        input.targetWeightKg != null ? Number(input.targetWeightKg.toFixed(2)) : null;
      if (targetKg != null && (Number.isNaN(targetKg) || targetKg < 0.5 || targetKg > 25)) {
        return { ok: false, error: "고양이 체중은 0.5kg에서 25kg 사이로 입력해 주세요." };
      }

      const birth = input.birthYearMonth?.trim() || null;
      const currentMonth = getTodayKst().slice(0, 7);
      if (birth) {
        if (!/^\d{4}-\d{2}$/.test(birth)) {
          return { ok: false, error: "출생 연월을 YYYY-MM 형식으로 입력해 주세요." };
        }
        if (birth > currentMonth) {
          return { ok: false, error: "현재보다 이전 날짜로 선택해 주세요." };
        }
      }

      const { error } = await supabase
        .from("cats")
        .update({
          name: trimmedName,
          target_weight_kg: targetKg,
          body_condition: input.bodyCondition ?? null,
          neutered: input.neutered,
          birth_year_month: birth,
        })
        .eq("cat_id", catRow.cat_id)
        .eq("user_id", session.userId);

      if (error) {
        return { ok: false, error: "잠시 저장하지 못했어요. 다시 시도해 주세요." };
      }

      await refreshCatAndLogs();
      return { ok: true, message: "고양이 프로필과 목표 체중을 저장했어요." };
    },
    [session, catRow, refreshCatAndLogs],
  );

  const updateCatPhoto = useCallback(
    async (file: File | null): Promise<ActionResult> => {
      if (!session || !catRow) {
        return { ok: false, error: "로그인이 필요해요. 다시 로그인해 주세요." };
      }

      const objectPath = `${session.userId}/${catRow.cat_id}.jpg`;

      if (!file) {
        await supabase.storage.from(CAT_BUCKET).remove([objectPath]);
        const { error } = await supabase
          .from("cats")
          .update({ profile_image_url: null })
          .eq("cat_id", catRow.cat_id);
        if (error) return { ok: false, error: "사진을 삭제하지 못했어요. 다시 시도해 주세요." };
        setCatRow((prev) => (prev ? { ...prev, profile_image_url: null } : null));
        return { ok: true, message: "고양이 프로필 사진을 기본 아이콘으로 되돌렸어요." };
      }

      if (!file.type.startsWith("image/")) {
        return { ok: false, error: "이미지 파일(JPG, PNG, WebP 등)만 등록할 수 있어요." };
      }
      if (file.size > MAX_PHOTO_BYTES) {
        return { ok: false, error: "사진은 5MB 이하로 선택해 주세요." };
      }

      try {
        const blob = await resizeImageToBlob(file);
        const { error: uploadErr } = await supabase.storage
          .from(CAT_BUCKET)
          .upload(objectPath, blob, {
            contentType: "image/jpeg",
            upsert: true,
          });
        if (uploadErr) {
          return { ok: false, error: "사진을 업로드하지 못했어요. 다시 시도해 주세요." };
        }

        const { data: pub } = supabase.storage.from(CAT_BUCKET).getPublicUrl(objectPath);
        const photoUrl = `${pub.publicUrl}?t=${Date.now()}`;

        const { error: dbErr } = await supabase
          .from("cats")
          .update({ profile_image_url: photoUrl })
          .eq("cat_id", catRow.cat_id);
        if (dbErr) {
          return { ok: false, error: "사진 정보를 저장하지 못했어요. 다시 시도해 주세요." };
        }

        setCatRow((prev) => (prev ? { ...prev, profile_image_url: photoUrl } : null));
        return { ok: true, message: "고양이 프로필 사진을 저장했어요." };
      } catch {
        return { ok: false, error: "사진을 불러오지 못했어요. 다른 사진으로 다시 시도해 주세요." };
      }
    },
    [session, catRow],
  );

  const saveLog = useCallback(
    async (input: CatHealthLogInput, editingLogId?: string): Promise<ActionResult> => {
      if (!session || !catRow) {
        return { ok: false, error: "로그인이 필요해요. 다시 로그인해 주세요." };
      }

      const row = {
        cat_id: catRow.cat_id,
        user_id: session.userId,
        log_date: input.logDate,
        log_type: input.logType,
        weight_kg: input.weightKg ?? null,
        meal_portion: input.mealPortion ?? null,
        meal_kcal: input.mealKcal ?? null,
        treat_tag: input.treatTag ?? null,
        stool_status: input.stoolStatus ?? null,
        water_ml: input.waterMl ?? null,
        medication_note: input.medicationNote ?? null,
        activity_mood: input.activityMood ?? null,
        symptom_vet_memo: input.symptomVetMemo ?? null,
      };

      const { error } = editingLogId
        ? await supabase
            .from("diet_weight_logs")
            .update(row)
            .eq("log_id", editingLogId)
            .eq("user_id", session.userId)
        : await supabase.from("diet_weight_logs").insert(row);

      if (error) {
        return { ok: false, error: "기록을 저장하지 못했어요. 다시 시도해 주세요." };
      }

      await refreshCatAndLogs();
      return {
        ok: true,
        message: editingLogId ? "기록을 수정했어요." : "고양이 상태 기록을 저장했어요.",
      };
    },
    [session, catRow, refreshCatAndLogs],
  );

  const deleteLog = useCallback(
    async (logId: string): Promise<ActionResult> => {
      if (!session) {
        return { ok: false, error: "로그인이 필요해요. 다시 로그인해 주세요." };
      }

      const { error } = await supabase
        .from("diet_weight_logs")
        .delete()
        .eq("log_id", logId)
        .eq("user_id", session.userId);

      if (error) {
        return { ok: false, error: "기록을 삭제하지 못했어요. 다시 시도해 주세요." };
      }

      await refreshCatAndLogs();
      return { ok: true, message: "기록을 삭제했어요." };
    },
    [session, refreshCatAndLogs],
  );

  const seedDefaultReminders = useCallback(async (): Promise<ActionResult> => {
    if (!session || !catRow) {
      return { ok: false, error: "로그인이 필요해요. 다시 로그인해 주세요." };
    }
    const now = new Date();
    const todayKst = getTodayKst();
    const todayEvening = new Date(`${todayKst}T19:00:00+09:00`);
    const evening = todayEvening.getTime() > now.getTime()
      ? todayEvening
      : new Date(`${addKstDays(todayKst, 1)}T19:00:00+09:00`);
    const nextWeek = new Date(`${addKstDays(todayKst, 3)}T09:00:00+09:00`);

    const { error } = await supabase.from("reminders").insert([
      {
        cat_id: catRow.cat_id,
        user_id: session.userId,
        category: "MEAL",
        title: "저녁 사료 정량 급여",
        scheduled_at: evening.toISOString(),
        repeat_rule: "DAILY",
        is_enabled: true,
        memo: "권장 칼로리에 맞춰 정량 급여",
      },
      {
        cat_id: catRow.cat_id,
        user_id: session.userId,
        category: "WEIGH_IN",
        title: "매주 체중 측정하기",
        scheduled_at: nextWeek.toISOString(),
        repeat_rule: "WEEKLY",
        is_enabled: true,
        memo: "아침 밥 먹기 전 공복 측정",
      },
    ]);

    if (error) {
      return { ok: false, error: "기본 알림을 추가하지 못했어요. 다시 시도해 주세요." };
    }
    await refreshCatAndLogs();
    return { ok: true, message: "기본 급여·체중 반복 알림을 등록했어요." };
  }, [session, catRow, refreshCatAndLogs]);

  const addReminder = useCallback(
    async (input: CatReminderInput): Promise<ActionResult> => {
      if (!session || !catRow) {
        return { ok: false, error: "로그인이 필요해요. 다시 로그인해 주세요." };
      }
      const { error } = await supabase.from("reminders").insert({
        cat_id: catRow.cat_id,
        user_id: session.userId,
        category: input.category,
        title: input.title.trim(),
        scheduled_at: input.scheduledAt,
        repeat_rule: input.repeatRule,
        is_enabled: input.isEnabled,
        memo: input.memo?.trim() || null,
      });

      if (error) {
        return { ok: false, error: "알림을 추가하지 못했어요. 다시 시도해 주세요." };
      }
      await refreshCatAndLogs();
      return { ok: true, message: "새 알림을 추가했어요." };
    },
    [session, catRow, refreshCatAndLogs],
  );

  const updateReminder = useCallback(
    async (reminderId: string, input: CatReminderInput): Promise<ActionResult> => {
      if (!session || !catRow) {
        return { ok: false, error: "로그인이 필요해요. 다시 로그인해 주세요." };
      }
      const { data, error } = await supabase
        .from("reminders")
        .update({
          category: input.category,
          title: input.title.trim(),
          scheduled_at: input.scheduledAt,
          repeat_rule: input.repeatRule,
          is_enabled: input.isEnabled,
          memo: input.memo?.trim() || null,
        })
        .eq("reminder_id", reminderId)
        .eq("user_id", session.userId)
        .eq("cat_id", catRow.cat_id)
        .select("reminder_id")
        .maybeSingle();

      if (error || !data) {
        return { ok: false, error: "알림을 수정하지 못했어요. 권한을 확인하고 다시 시도해 주세요." };
      }
      await refreshCatAndLogs();
      return { ok: true, message: "알림을 수정했어요." };
    },
    [session, catRow, refreshCatAndLogs],
  );

  const setReminderEnabled = useCallback(
    async (reminderId: string, isEnabled: boolean): Promise<ActionResult> => {
      if (!session || !catRow) {
        return { ok: false, error: "로그인이 필요해요. 다시 로그인해 주세요." };
      }
      const { data, error } = await supabase
        .from("reminders")
        .update({ is_enabled: isEnabled })
        .eq("reminder_id", reminderId)
        .eq("user_id", session.userId)
        .eq("cat_id", catRow.cat_id)
        .select("reminder_id")
        .maybeSingle();

      if (error || !data) {
        return { ok: false, error: "알림 상태를 변경하지 못했어요. 다시 시도해 주세요." };
      }
      await refreshCatAndLogs();
      return { ok: true, message: isEnabled ? "알림을 켰어요." : "알림을 껐어요." };
    },
    [session, catRow, refreshCatAndLogs],
  );

  const deleteReminder = useCallback(
    async (reminderId: string): Promise<ActionResult> => {
      if (!session || !catRow) {
        return { ok: false, error: "로그인이 필요해요. 다시 로그인해 주세요." };
      }
      const { data, error } = await supabase
        .from("reminders")
        .delete()
        .eq("reminder_id", reminderId)
        .eq("user_id", session.userId)
        .eq("cat_id", catRow.cat_id)
        .select("reminder_id")
        .maybeSingle();

      if (error || !data) {
        return { ok: false, error: "알림을 삭제하지 못했어요. 다시 시도해 주세요." };
      }
      await refreshCatAndLogs();
      return { ok: true, message: "알림을 삭제했어요." };
    },
    [session, catRow, refreshCatAndLogs],
  );

  const completeReminder = useCallback(
    async (reminder: CatReminder): Promise<ActionResult> => {
      if (!session || !catRow) {
        return { ok: false, error: "로그인이 필요해요. 다시 로그인해 주세요." };
      }

      const nowIso = new Date().toISOString();
      const nextScheduledAt =
        reminder.repeatRule === "NONE"
          ? null
          : getNextReminderSchedule(reminder.scheduledAt, reminder.repeatRule);
      if (reminder.repeatRule !== "NONE" && !nextScheduledAt) {
        return { ok: false, error: "알림의 예정 날짜를 확인하지 못했어요. 알림을 수정해 주세요." };
      }
      const updatePayload =
        nextScheduledAt === null
          ? {
              is_enabled: false,
              last_completed_at: nowIso,
            }
          : {
              scheduled_at: nextScheduledAt,
              is_enabled: true,
              last_completed_at: nowIso,
            };

      const { data, error } = await supabase
        .from("reminders")
        .update(updatePayload)
        .eq("reminder_id", reminder.reminderId)
        .eq("user_id", session.userId)
        .eq("cat_id", catRow.cat_id)
        .select("reminder_id")
        .maybeSingle();

      if (error || !data) {
        return { ok: false, error: "알림 완료 처리를 저장하지 못했어요. 다시 시도해 주세요." };
      }
      await refreshCatAndLogs();
      return {
        ok: true,
        message:
          reminder.repeatRule === "NONE"
            ? "알림을 완료했어요."
            : "완료했어요! 다음 반복 주기에 다시 표시돼요.",
      };
    },
    [session, catRow, refreshCatAndLogs],
  );

  return {
    authReady,
    session,
    isAuthenticated: session !== null,
    logs,
    reminders,
    catSnapshot,
    login,
    signUp,
    verifySignupOtp,
    resendSignupEmail,
    logout,
    updateAccount,
    deleteAccount,
    updateCatProfile,
    updateCatPhoto,
    saveLog,
    deleteLog,
    addReminder,
    updateReminder,
    setReminderEnabled,
    deleteReminder,
    seedDefaultReminders,
    completeReminder,
  };
}
