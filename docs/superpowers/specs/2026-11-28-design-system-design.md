# @black-peach-cake/design-system 설계

## 목적

merry-christmas(nacho) 서비스의 "밤거리 전구" 디자인에서 서비스에 묶이지 않는 부분만 뽑아 npm에 공개하는 React 디자인 시스템.
공개 패키지이므로 **일반성(누가 써도 맞게)·안정성(믿고 올릴 수 있게)·신뢰(안전하게 받을 수 있게)** 를 설계 기준으로 삼는다.

## 범위

**포함**

- 토큰: 밤하늘 배경, 와인·골드·크림 색, 글씨체(본문·손글씨·세리프), 간격, 둥글기, 그림자, 빛번짐, 포커스 링. 어두운 테마(기본)와 밝은 테마.
- 컴포넌트: Button, IconButton, Field, Input, Tag, StatusDot, Avatar, AvatarGroup, Stepper, GlassCard, Modal
- 배경 효과: Bokeh, Twinkle

**제외 (nacho에 남김)**: 내리는 눈(Snowfall), 카드 위 눈 쌓임, 크레용 그림, 리본, 낙서, 전구 줄, 방 카드·초대장 화면 조합, 카카오 같은 브랜드 버튼 색

## 구조

- 레포: GitHub `AhnRian/design-system` (별도 레포), 패키지명 `@black-peach-cake/design-system`, MIT
- 스타일: 일반 CSS. 토큰은 `--ds-*` CSS 변수, 컴포넌트 클래스는 `ds-` 접두사. 테마는 `data-ds-theme="light|dark"`
- React 컴포넌트는 클래스와 동작만 붙이는 얇은 층. React 19 ref-as-prop, `className`과 HTML 기본 속성 전달
- 빌드: tsup(ESM + d.ts, `"use client"` 배너), CSS는 스크립트로 `dist/styles.css`·`dist/tokens.css`에 합침
- 공개 경로(`exports`): `.`, `./styles.css`, `./tokens.css`
- 런타임 의존성 0개, peer: `react`·`react-dom` `^19`

## 일반성

- 색 값은 CSS 변수로만 사용 → 쓰는 쪽에서 덮어쓰기로 테마 변경. 밝은 테마로 덮어쓰기가 가능함을 증명
- 서비스 용어 대신 일반 이름(`Tag variant="accent"`)
- 화면 낭독기용 문구(“Decrease”, “+3 more” 등)는 영어 기본값 + prop으로 덮어쓰기 (i18n)
- 제어/비제어 모두 지원(Input, Stepper)
- SSR 안전: 렌더 중 `window` 접근 없음, 배경 효과는 seed 기반 결정적 난수로 hydration 불일치 없음

## 폼 접근성

- Field가 `useId`로 label↔input, hint·error↔`aria-describedby` 연결, error 시 `aria-invalid`
- Stepper: `role="spinbutton"`, `aria-valuemin/max/now`, 화살표·Home·End, 경계에서 버튼 비활성, 값 변경 `aria-live` 안내
- Modal: 네이티브 `<dialog>.showModal()`, Esc·배경 클릭 닫기, 닫힐 때 이전 포커스 복원, `aria-labelledby`
- 포커스 링 `:focus-visible`, 토큰 글자색 대비 WCAG AA(4.5:1)를 테스트로 보장, `prefers-reduced-motion` 존중
- 테스트에서 axe-core로 접근성 위반 0건 확인
- `ACCESSIBILITY.md`: 컴포넌트별 W3C ARIA APG 패턴·역할·키보드·ARIA 속성 대조표. 원칙은 네이티브 요소 먼저, ARIA는 네이티브로 안 될 때만
- Playwright(Chromium·WebKit) 실제 브라우저 검사: axe(색 대비 포함, 두 테마), 키보드 조작, 모달 포커스 가두기·복원, 동작 줄이기. CI에서 실행

## 시큐어 코딩

- `dangerouslySetInnerHTML` 금지(ESLint `react/no-danger` 오류)
- URL prop(`Avatar src`)은 `safeUrl`로 검사: http, https, blob, 상대 경로, `data:image/(png|jpeg|gif|webp|avif)`만 허용. `javascript:`, `data:image/svg+xml` 등 거부
- 문서에 "클라이언트 검증은 편의이며 서버 검증을 대신하지 않는다" 명시
- 런타임 의존성 0개로 공급망 공격면 최소화

## 안정성

- changesets + semver. 0.x 동안 깨지는 변경은 minor, CHANGELOG 기록
- vitest + Testing Library(동작), axe-core(접근성), 토큰 대비 테스트
- publint, `@arethetypeswrong/cli`(esm-only 프로필)로 패키지 구조 검사

## 신뢰 (CI/CD)

- CI: lint · typecheck · test · build · publint · attw · `pnpm audit --prod` · e2e 접근성 검사
- (별도 계획) 릴리스: main 머지 → changesets가 "Version Packages" PR 생성 → 머지 시 GitHub Actions에서 provenance 서명과 함께 npm 배포
- (별도 계획) 첫 배포만 단기 granular 토큰, 이후 npm Trusted Publishing(OIDC)으로 전환하고 토큰 삭제
- Dependabot: npm·GitHub Actions 주간 점검, 보안 업데이트 즉시 PR. Actions는 SHA 고정
- npm 계정 2FA, `SECURITY.md`에 제보 방법

## 문서

- README: 설치, 테마 덮어쓰기, 접근성 보장 범위, 보안 원칙
- Storybook으로 문서화하고 GitHub Pages에 배포 (a11y 패널, 테마 툴바, 자동 문서, 토큰 페이지)

## 후속 (별도 계획)

- nacho `apps/web`에 npm으로 설치해 화면에 적용 (nacho 레포의 별도 이슈·브랜치)
