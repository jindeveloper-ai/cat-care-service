import type { MouseEvent } from "react";
import { Icon } from "../ui/Icon";

interface FooterProps {
  isAuthenticated: boolean;
  onNavigate: (path: string) => void;
}

const SERVICE_LINKS = [
  { label: "홈", path: "/" },
  { label: "3초 빠른 기록", path: "/log" },
  { label: "반복 알림", path: "/reminders" },
  { label: "체중·식단 리포트", path: "/report" },
] as const;

const GUIDE_LINKS = [
  { label: "체중 관리 기본", path: "/guide/weight" },
  { label: "일일 권장 칼로리 계산", path: "/guide/kcal" },
] as const;

export function Footer({ isAuthenticated, onNavigate }: FooterProps) {
  const handleLink = (path: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__top">
          <div className="site-footer__brand-col">
            <a href="/" className="site-header__brand" onClick={handleLink("/")}>
              <span className="site-header__brand-mark">
                <Icon name="cat" size={20} />
              </span>
              <span>우리집 뚱냥이</span>
            </a>
            <p className="site-footer__tagline">
              반려묘 체중 감량과 식단 관리를 3초 기록과 반복 알림으로 매일 가볍게 챙겨요.
            </p>
          </div>

          <nav className="site-footer__nav" aria-label="푸터 바로가기">
            <div className="site-footer__col">
              <h2>서비스</h2>
              <ul>
                {SERVICE_LINKS.map((item) => (
                  <li key={item.path}>
                    <a href={item.path} onClick={handleLink(item.path)}>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="site-footer__col">
              <h2>케어 가이드</h2>
              <ul>
                {GUIDE_LINKS.map((item) => (
                  <li key={item.path}>
                    <a href={item.path} onClick={handleLink(item.path)}>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="site-footer__col">
              <h2>계정</h2>
              <ul>
                <li>
                  <a
                    href={isAuthenticated ? "/mypage" : "/login"}
                    onClick={handleLink(isAuthenticated ? "/mypage" : "/login")}
                  >
                    {isAuthenticated ? "마이페이지" : "로그인 · 회원가입"}
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="site-footer__bottom">
          <p className="site-footer__disclaimer">
            우리집 뚱냥이에서 제공하는 일일 권장 칼로리(RER/DER)와 체중·식단 리포트는 체중 관리
            참고용이에요. 질병 진단이나 처방이 아니므로, 급격한 체중 변화나 이상 증상이 있을 때는
            수의사 선생님과 상담해 주세요.
          </p>
          <p className="site-footer__copy">
            © 2026 우리집 뚱냥이 · 기준 시간대 Asia/Seoul
          </p>
        </div>
      </div>
    </footer>
  );
}
