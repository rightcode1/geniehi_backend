/**
 * 앱 심사(App Store / Play) 전용 계정의 아이디 접두어.
 *
 * SNS 회원가입으로 만들어지는 아이디는 항상 SNS 타입(KAKAO/NAVER/APPLE)으로 시작하므로
 * 이 접두어로 시작하는 계정은 가입 화면으로는 만들 수 없고,
 * 서버 스크립트(src/scripts/create-review-account.ts)로만 생성된다.
 * 이 계정은 SNS 토큰 검증 없이 아이디·비밀번호로 로그인한다.
 */
export const REVIEW_ACCOUNT_PREFIX = 'REVIEW_';

export const isReviewAccount = (username?: string | null): boolean =>
  !!username && username.startsWith(REVIEW_ACCOUNT_PREFIX);
