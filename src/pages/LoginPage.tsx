import { useEffect, useRef, useState, type FormEvent } from "react";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { Icon } from "../components/ui/Icon";
import type { ActionResult } from "../features/mypage/mypage.types";
import type { SignUpResult } from "../features/mypage/useMypageStore";
import {
  validateEmail,
  validateNickname,
  validatePassword,
} from "../features/mypage/mypage.validation";

interface LoginPageProps {
  onLogin: (email: string, password: string) => Promise<ActionResult>;
  onSignUp: (params: {
    email: string;
    password: string;
    nickname: string;
  }) => Promise<SignUpResult>;
  onVerifyOtp: (email: string, code: string) => Promise<ActionResult>;
  onResendEmail: (email: string) => Promise<ActionResult>;
  onSuccess: () => void;
  banner?: { tone: "warning" | "danger" | "success"; text: string } | null;
  onClearBanner?: () => void;
}

type AuthMode = "login" | "signup";

export function LoginPage({
  onLogin,
  onSignUp,
  onVerifyOtp,
  onResendEmail,
  onSuccess,
  banner,
  onClearBanner,
}: LoginPageProps) {
  const emailRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<AuthMode>("login");

  // Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Sign-up & Supabase email confirmation state
  const [signupEmail, setSignupEmail] = useState("");
  const [signupNickname, setSignupNickname] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupPasswordConfirm, setSignupPasswordConfirm] = useState("");
  const [signupTouched, setSignupTouched] = useState({
    email: false,
    nickname: false,
    password: false,
    confirm: false,
  });
  const [awaitingConfirm, setAwaitingConfirm] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [signingUp, setSigningUp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [signupNotice, setSignupNotice] = useState<{
    tone: "green" | "danger";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSec > 0]);

  const emailError = touched.email ? validateEmail(email) : null;
  const passwordError = touched.password ? validatePassword(password) : null;

  const signupEmailError = signupTouched.email ? validateEmail(signupEmail) : null;
  const signupNicknameError = signupTouched.nickname ? validateNickname(signupNickname) : null;
  const signupPasswordError = signupTouched.password ? validatePassword(signupPassword) : null;
  const signupConfirmError =
    signupTouched.confirm && signupPasswordConfirm !== signupPassword
      ? "비밀번호가 일치하지 않아요."
      : null;

  const handleLoginSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setTouched({ email: true, password: true });
    setSubmitError(null);
    onClearBanner?.();

    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    if (eErr || pErr) {
      if (eErr) emailRef.current?.focus();
      return;
    }

    setSubmitting(true);
    const result = await onLogin(email, password);
    setSubmitting(false);

    if (!result.ok) {
      setSubmitError(result.error ?? "이메일 또는 비밀번호가 올바르지 않아요.");
      emailRef.current?.focus();
      return;
    }
    onSuccess();
  };

  const handleSignupSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSignupTouched({ email: true, nickname: true, password: true, confirm: true });
    setSignupNotice(null);
    onClearBanner?.();

    if (
      validateEmail(signupEmail) ||
      validateNickname(signupNickname) ||
      validatePassword(signupPassword) ||
      signupPassword !== signupPasswordConfirm
    ) {
      return;
    }

    setSigningUp(true);
    const res = await onSignUp({
      email: signupEmail,
      nickname: signupNickname,
      password: signupPassword,
    });
    setSigningUp(false);

    if (!res.ok) {
      setSignupNotice({ tone: "danger", text: res.error ?? "회원가입을 완료하지 못했어요." });
      return;
    }

    if (res.needsEmailConfirm) {
      setAwaitingConfirm(true);
      setCooldownSec(60);
      setSignupNotice({
        tone: "green",
        text:
          res.message ??
          "인증 메일을 보냈어요. 메일함에서 인증 링크를 누르거나 6자리 코드를 입력해 주세요.",
      });
      window.setTimeout(() => codeRef.current?.focus(), 0);
      return;
    }

    onSuccess();
  };

  const handleVerifyOtp = async (event: FormEvent) => {
    event.preventDefault();
    setSignupNotice(null);
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setSignupNotice({ tone: "danger", text: "인증번호 6자리 숫자를 입력해 주세요." });
      codeRef.current?.focus();
      return;
    }

    setVerifyingOtp(true);
    const res = await onVerifyOtp(signupEmail, otpCode);
    setVerifyingOtp(false);

    if (!res.ok) {
      setSignupNotice({ tone: "danger", text: res.error ?? "인증번호를 다시 확인해 주세요." });
      codeRef.current?.focus();
      return;
    }
    onSuccess();
  };

  const handleResend = async () => {
    setResending(true);
    const res = await onResendEmail(signupEmail);
    setResending(false);
    if (!res.ok) {
      setSignupNotice({ tone: "danger", text: res.error ?? "인증 메일을 다시 보내지 못했어요." });
      return;
    }
    setCooldownSec(60);
    setSignupNotice({ tone: "green", text: res.message ?? "인증 메일을 다시 보냈어요." });
  };

  return (
    <section className="auth-card" aria-labelledby="login-heading">
      <div className="auth-card__head">
        <Badge tone="brand">
          <Icon name="cat" size={16} />
          <span>우리집 뚱냥이 계정</span>
        </Badge>
        <h1 id="login-heading">
          {mode === "login" ? "이메일로 로그인해 주세요" : "이메일 인증 후 가입해요"}
        </h1>
        <p>
          {mode === "login"
            ? "로그인하면 마이페이지에서 고양이 상태 기록과 프로필을 안전하게 관리할 수 있어요."
            : "가입 시 입력한 이메일로 실제 인증 메일을 보내드려요."}
        </p>
      </div>

      <div className="segmented" role="tablist" aria-label="로그인 또는 회원가입 선택">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          className={`segmented__btn${mode === "login" ? " segmented__btn--active" : ""}`}
          onClick={() => {
            setMode("login");
            setSubmitError(null);
            onClearBanner?.();
          }}
        >
          로그인
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          className={`segmented__btn${mode === "signup" ? " segmented__btn--active" : ""}`}
          onClick={() => {
            setMode("signup");
            setSignupNotice(null);
            onClearBanner?.();
          }}
        >
          회원가입
        </button>
      </div>

      {banner && (
        <div
          className={`notice notice--${banner.tone === "success" ? "green" : banner.tone}`}
          role="alert"
        >
          <span className="notice__body">
            <Icon name={banner.tone === "success" ? "check" : "alert"} size={16} />
            {banner.text}
          </span>
        </div>
      )}

      {mode === "login" ? (
        <>
          {submitError && (
            <div className="notice notice--danger" role="alert">
              <span className="notice__body">
                <Icon name="alert" size={16} />
                {submitError}
              </span>
            </div>
          )}

          <form className="form-stack" onSubmit={handleLoginSubmit} noValidate>
            <Field id="login-email" label="이메일" error={emailError}>
              <input
                ref={emailRef}
                id="login-email"
                type="email"
                autoComplete="email"
                maxLength={100}
                placeholder="cat@example.com"
                value={email}
                aria-invalid={Boolean(emailError)}
                className={`input${emailError ? " input--error" : ""}`}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (submitError) setSubmitError(null);
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
              />
            </Field>

            <Field
              id="login-password"
              label="비밀번호"
              error={passwordError}
              hint="8~32자 영문·숫자·특수문자 조합"
            >
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                maxLength={32}
                placeholder="비밀번호를 입력해 주세요"
                value={password}
                aria-invalid={Boolean(passwordError)}
                className={`input${passwordError ? " input--error" : ""}`}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (submitError) setSubmitError(null);
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
              />
            </Field>

            <Button type="submit" variant="primary" size="l" fullWidth loading={submitting}>
              로그인하기
            </Button>
          </form>
        </>
      ) : (
        <>
          {signupNotice && (
            <div className={`notice notice--${signupNotice.tone}`} role="alert">
              <span className="notice__body">
                <Icon name={signupNotice.tone === "green" ? "check" : "alert"} size={16} />
                {signupNotice.text}
              </span>
            </div>
          )}

          {awaitingConfirm ? (
            <form className="form-stack" onSubmit={handleVerifyOtp} noValidate>
              <div className="auth-card__demo">
                <span>
                  <strong className="tabular-nums">{signupEmail}</strong> 메일함에서 인증 링크를
                  누르거나, 메일에 표시된 6자리 인증번호를 입력해 주세요.
                </span>
              </div>

              <Field id="signup-otp" label="이메일 인증번호 (6자리, 선택)">
                <div className="input-action-row">
                  <input
                    ref={codeRef}
                    id="signup-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="6자리 숫자 입력"
                    value={otpCode}
                    className="input tabular-nums"
                    onChange={(event) =>
                      setOtpCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="m"
                    loading={verifyingOtp}
                    disabled={otpCode.length !== 6}
                  >
                    인증 확인
                  </Button>
                </div>
              </Field>

              <div className="modal-actions">
                <Button
                  variant="ghost"
                  size="s"
                  onClick={() => {
                    setAwaitingConfirm(false);
                    setOtpCode("");
                    setSignupNotice(null);
                  }}
                >
                  이메일 다시 입력
                </Button>
                <Button
                  variant="secondary"
                  size="s"
                  loading={resending}
                  disabled={cooldownSec > 0}
                  onClick={handleResend}
                >
                  {cooldownSec > 0 ? (
                    <span className="tabular-nums">재발송 {cooldownSec}초</span>
                  ) : (
                    "인증 메일 재발송"
                  )}
                </Button>
              </div>
            </form>
          ) : (
            <form className="form-stack" onSubmit={handleSignupSubmit} noValidate>
              <Field id="signup-email" label="이메일" error={signupEmailError}>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  maxLength={100}
                  placeholder="cat@example.com"
                  value={signupEmail}
                  aria-invalid={Boolean(signupEmailError)}
                  className={`input${signupEmailError ? " input--error" : ""}`}
                  onChange={(event) => {
                    setSignupEmail(event.target.value);
                    setSignupNotice(null);
                  }}
                  onBlur={() => setSignupTouched((prev) => ({ ...prev, email: true }))}
                />
              </Field>

              <Field
                id="signup-nickname"
                label="닉네임"
                error={signupNicknameError}
                hint="공백 없이 2~20자"
              >
                <input
                  id="signup-nickname"
                  type="text"
                  maxLength={20}
                  placeholder="예: 치즈집사"
                  value={signupNickname}
                  aria-invalid={Boolean(signupNicknameError)}
                  className={`input${signupNicknameError ? " input--error" : ""}`}
                  onChange={(event) => setSignupNickname(event.target.value)}
                  onBlur={() => setSignupTouched((prev) => ({ ...prev, nickname: true }))}
                />
              </Field>

              <Field
                id="signup-password"
                label="비밀번호"
                error={signupPasswordError}
                hint="8~32자 영문·숫자·특수문자 조합"
              >
                <input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  maxLength={32}
                  placeholder="비밀번호를 입력해 주세요"
                  value={signupPassword}
                  aria-invalid={Boolean(signupPasswordError)}
                  className={`input${signupPasswordError ? " input--error" : ""}`}
                  onChange={(event) => setSignupPassword(event.target.value)}
                  onBlur={() => setSignupTouched((prev) => ({ ...prev, password: true }))}
                />
              </Field>

              <Field id="signup-password-confirm" label="비밀번호 확인" error={signupConfirmError}>
                <input
                  id="signup-password-confirm"
                  type="password"
                  autoComplete="new-password"
                  maxLength={32}
                  placeholder="비밀번호를 한 번 더 입력해 주세요"
                  value={signupPasswordConfirm}
                  aria-invalid={Boolean(signupConfirmError)}
                  className={`input${signupConfirmError ? " input--error" : ""}`}
                  onChange={(event) => setSignupPasswordConfirm(event.target.value)}
                  onBlur={() => setSignupTouched((prev) => ({ ...prev, confirm: true }))}
                />
              </Field>

              <Button type="submit" variant="primary" size="l" fullWidth loading={signingUp}>
                회원가입 및 인증 메일 보내기
              </Button>
            </form>
          )}
        </>
      )}
    </section>
  );
}
