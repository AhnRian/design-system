# 접근성

기준: WCAG 2.2 AA, WAI-ARIA 1.2, [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)

원칙: 네이티브 HTML 요소를 먼저 쓰고, 네이티브로 표현할 수 없는 의미만 ARIA로 더한다.

| 컴포넌트 | APG 패턴 | 요소·역할 | 키보드 | ARIA 상태·속성 |
| --- | --- | --- | --- | --- |
| Button | Button | 네이티브 `<button type="button">` | Enter, Space | 로딩 중 `aria-busy="true"` + `disabled` |
| IconButton | Button | 네이티브 `<button>` | Enter, Space | `aria-label` 필수(타입으로 강제), 아이콘 `aria-hidden` |
| Field + Input | — (WCAG 1.3.1, 3.3.1, 3.3.2) | `<label for>` + `<input>` | 기본 | `aria-describedby`(hint·error), `aria-invalid`, 오류 `role="alert"`, `required` |
| Stepper | Spinbutton | `role="spinbutton"` | ↑ → 증가, ↓ ← 감소, PageUp/PageDown 큰 단위, Home 최소, End 최대 | `aria-valuenow/min/max`, `aria-valuetext`, `aria-labelledby`, `aria-disabled`. ± 버튼은 `tabindex="-1"`(APG 권장), 변경값 `aria-live="polite"` |
| Modal | Dialog (Modal) | 네이티브 `<dialog>` + `showModal()` (바깥은 브라우저가 inert 처리) | Esc 닫기, Tab이 대화상자 안에서만 순환 | `aria-labelledby`(제목), `aria-describedby`(설명), 닫힐 때 여는 버튼으로 포커스 복원 |
| Avatar | — | `<img alt>` 또는 `role="img"` + `aria-label` | — | 이니셜은 `aria-hidden` |
| AvatarGroup | — | `role="group"` + `aria-label` | — | `+N`은 `role="img"` + `aria-label` |
| StatusDot | — (WCAG 1.4.1) | 텍스트 라벨 필수 | — | 점은 `aria-hidden`, 색만으로 상태를 전달하지 않음 |
| Tag | — | `<span>` 텍스트 | — | — |
| Bokeh, Twinkle, Snowfall | — (WCAG 2.3.3) | 장식 | — | `aria-hidden="true"`, `prefers-reduced-motion`에서 정지 |

## 자동 검사

- 단위 테스트: axe-core (jsdom, 색 대비 제외)
- 토큰 대비: `tests/tokens.test.ts` (AA 4.5:1, 포커스 3:1)
- 실제 브라우저: `pnpm test:e2e` — Chromium·WebKit에서 axe(색 대비 포함, 두 테마), 키보드 조작, 모달 포커스 가두기·복원, 동작 줄이기

## 직접 확인 (릴리스 전)

- macOS VoiceOver + Safari: Stepper 값 읽기, Modal 제목·설명 읽기, 오류 메시지 즉시 읽기
- 200% 확대에서 가로 스크롤 없음
