# @black-peach-cake/design-system

밤하늘과 전구 불빛에서 가져온 React 디자인 시스템. 유리 표면, 접근성을 갖춘 폼 컨트롤, 배경 효과를 제공합니다.

- 런타임 의존성 0개 · React 19 · SSR(Next.js App Router) 지원
- CSS 변수로 테마를 덮어쓸 수 있음 · 어두운/밝은 테마 내장
- WCAG AA 대비, 키보드 조작, 화면 낭독기 지원

Storybook: https://ahnrian.github.io/design-system/

## 설치

```bash
pnpm add @black-peach-cake/design-system
```

```tsx
import "@black-peach-cake/design-system/styles.css";
import { Button, Field, Input, Stepper } from "@black-peach-cake/design-system";

<div className="ds-root">
  <Field label="방 이름" hint="최대 20자"><Input maxLength={20} /></Field>
  <Stepper label="전체 인원" min={2} max={8} defaultValue={4} />
  <Button>만들기</Button>
</div>
```

글꼴(Noto Sans KR, Nanum Pen Script, Cormorant Garamond)은 포함하지 않습니다. 필요하면 직접 불러오거나 `--ds-font-*` 변수를 바꾸세요.

## 테마

```html
<html data-ds-theme="light">
```

`data-ds-theme`(`light` | `dark`)는 `<html>`이 아닌 하위 요소에도 둘 수 있습니다. 밝은 페이지 안의 일부만 어둡게 하려면 그 요소에 `data-ds-theme="dark"`를 두세요.

`--ds-focus-ring`, `--ds-glass-*` 같은 합성 토큰은 다른 색 토큰을 참조하므로, 테마 속성이 있는 요소에서만 다시 계산됩니다. 하위 요소에서 기본 색(예: `--ds-color-bg`) 하나만 덮어쓰면 합성 토큰은 바뀌지 않으니, 테마 속성을 쓰거나 해당 합성 토큰도 함께 덮어쓰세요.

```css
:root {
  --ds-color-accent: #1f5f8b;
  --ds-color-accent-strong: #174a6c;
  --ds-radius-xl: 12px;
}
```

토큰만 쓰려면 `@black-peach-cake/design-system/tokens.css`를 불러오세요.

## 컴포넌트

| 컴포넌트 | 설명 |
| --- | --- |
| `Button`, `IconButton` | `variant` primary·ghost·subtle, `size` sm·md·lg, `loading`. IconButton은 `aria-label` 필수 |
| `Field`, `Input` | label·hint·error를 `aria-describedby`/`aria-invalid`로 자동 연결 |
| `Stepper` | `role="spinbutton"`, 화살표·Home·End, 경계 비활성, 값 변경 안내. 범위 밖 값은 `min`~`max`로 잘라 보여 줌 |
| `Tag`, `StatusDot` | 상태 표시. StatusDot은 글자 라벨 필수 |
| `Avatar`, `AvatarGroup` | 이미지 실패·안전하지 않은 URL이면 이니셜, `+N` 표시 |
| `GlassCard` | blur 미지원·투명도 줄이기 설정에서는 불투명 배경 |
| `Modal` | 네이티브 `<dialog>`, Esc·배경 클릭 닫기(누름·뗌이 모두 패널 바깥일 때만), 포커스 복원(열린 채 언마운트돼도) |
| `Bokeh`, `Twinkle` | 장식용(`aria-hidden`), `seed`로 SSR과 같은 위치, 동작 줄이기 시 정지. 부모 요소에 `position: relative` 필요 |

`Field` 안의 `Input`은 항상 `Field`의 id를 씁니다. id를 지정하려면 `<Field id="...">`를 쓰세요.

모든 컴포넌트는 `ref`(React 19 ref-as-prop), `className`과 HTML 기본 속성(`id`, `data-*`, `style` 등)을 바깥 요소에 전달합니다. 예외는 다음과 같습니다.

- `Field`의 `id`는 바깥 `div`가 아니라 안쪽 컨트롤의 id입니다.
- `Modal`은 `<dialog>`에 전달합니다. `open`·`onClose`·`onCancel`은 `open`·`onOpenChange`로 다루고, `onClick`·`onPointerDown`은 사용자 핸들러를 먼저 부른 뒤 배경 클릭 판정을 합니다.
- 효과(`Bokeh`·`Twinkle`)는 `aria-hidden="true"`를 덮어쓸 수 없습니다.

화면 낭독기 문구는 영어가 기본입니다. `decrementLabel`, `incrementLabel`, `closeLabel`, `formatMore`, `valueText`로 바꾸세요.

## 접근성

- 모든 컴포넌트는 axe-core 검사를 통과하도록 테스트합니다.
- 토큰의 글자색 대비는 테스트로 WCAG AA(4.5:1)를 보장합니다. 색을 덮어쓸 때는 대비를 직접 확인하세요.
- 애니메이션은 `prefers-reduced-motion`, 유리 효과는 `prefers-reduced-transparency`를 따릅니다.
- 컴포넌트별 ARIA 패턴과 키보드 조작은 [ACCESSIBILITY.md](./ACCESSIBILITY.md)에 있습니다. Chromium·WebKit 실제 브라우저에서 axe 검사(색 대비 포함)를 CI로 돌립니다.

## 보안

- 라이브러리는 HTML 문자열을 DOM에 넣지 않습니다(`dangerouslySetInnerHTML` 미사용, 린트로 금지).
- `Avatar`의 `src`는 http(s), blob, `/`·`./`·`../`로 시작하는 경로(`//host` 같은 프로토콜 상대 URL 제외), 래스터 `data:image`만 허용합니다. `a.png`처럼 접두사 없는 경로는 거부됩니다.
- `Input`의 `maxLength`·`pattern` 같은 클라이언트 검증은 편의 기능입니다. 서버 검증을 대신하지 않습니다.
- 배포는 GitHub Actions에서 npm provenance 서명과 함께 하도록 준비 중입니다(`publishConfig.provenance`). 첫 배포 후 `npm audit signatures`로 확인할 수 있습니다.

취약점 제보는 [SECURITY.md](./SECURITY.md)를 보세요.

## 개발

```bash
pnpm storybook        # http://localhost:6006 — 컴포넌트 스토리, a11y 패널, 테마 툴바
pnpm build-storybook  # storybook-static/ 에 정적 빌드
pnpm test:e2e         # Storybook을 빌드해 Chromium·WebKit에서 접근성·키보드 e2e 실행
```

## 버전 정책

[Semantic Versioning](https://semver.org/)을 따릅니다. 0.x 동안 깨지는 변경은 minor 버전에서 일어나며 [CHANGELOG](./CHANGELOG.md)에 적습니다.

## 라이선스

MIT
