# 접근성

기준: WCAG 2.2 AA, WAI-ARIA 1.2, [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)

원칙: 네이티브 HTML 요소를 먼저 쓰고, 네이티브로 표현할 수 없는 의미만 ARIA로 더한다.

| 컴포넌트 | APG 패턴 | 요소·역할 | 키보드 | ARIA 상태·속성 |
| --- | --- | --- | --- | --- |
| Button | Button | 네이티브 `<button type="button">` | Enter, Space | 로딩 중 `aria-busy="true"` + `disabled` |
| IconButton | Button | 네이티브 `<button>` | Enter, Space | `aria-label` 필수(타입으로 강제), 아이콘 `aria-hidden` |
| Field + Input | — (WCAG 1.3.1, 3.3.1, 3.3.2) | `<label for>` + `<input>` | 기본 | `aria-describedby`(hint·error), `aria-invalid`, 오류 `role="alert"`, `required` |
| Stepper | Spinbutton | `role="spinbutton"` | ↑ → 증가, ↓ ← 감소, PageUp/PageDown 큰 단위, Home 최소, End 최대 | `aria-valuenow/min/max`, `aria-valuetext`, `aria-labelledby`, `aria-disabled`. ± 버튼은 `tabindex="-1"`(APG 권장), 변경값 `aria-live="polite"`. 범위를 벗어난 `value`/`defaultValue`는 `min`~`max`로 잘라 표시·`aria-valuenow`에 씀 |
| Modal | Dialog (Modal) | 네이티브 `<dialog>` + `showModal()` (바깥은 브라우저가 inert 처리) | Esc 닫기, Tab은 대화상자 안 요소만 이동(바깥 페이지 요소로는 가지 않음, 끝에서 브라우저 UI로 나갈 수 있음 — 네이티브 dialog 동작). 배경 클릭은 누름과 뗌이 모두 패널 바깥 배경일 때만 닫음(입력창에서 드래그해 바깥에서 떼면 닫지 않음) | `aria-labelledby`(제목), `aria-describedby`(설명), 닫힐 때(열린 채로 언마운트될 때 포함) 열기 직전 포커스된 요소로 복원 (Safari는 마우스 클릭 시 버튼에 포커스를 주지 않아, 이 경우 복원 대상이 없음) |
| Avatar | — | `<img alt>` 또는 `role="img"` + `aria-label` | — | 이니셜은 `aria-hidden` |
| AvatarGroup | — | `role="group"` + `aria-label` | — | `+N`은 `role="img"` + `aria-label` |
| StatusDot | — (WCAG 1.4.1) | 텍스트 라벨 필수 | — | 점은 `aria-hidden`, 색만으로 상태를 전달하지 않음 |
| Tag | — | `<span>` 텍스트 | — | — |
| Bokeh, Twinkle | — (WCAG 2.3.3) | 장식 | — | `aria-hidden="true"`, `prefers-reduced-motion`에서 정지 |

## 자동 검사

- 단위 테스트: axe-core (jsdom, 색 대비 제외)
- 토큰 대비: `tests/tokens.test.ts` (AA 4.5:1, 포커스 3:1)
- 포커스 링: box-shadow 링과 함께 투명 `outline`을 남겨 강제 색상 모드(Windows 고대비)에서도 보임(WCAG 2.4.7). `tests/styles.test.ts`가 `outline: none`을 막음
- 실제 브라우저: `pnpm test:e2e` — Storybook 스토리를 Chromium·WebKit에서 열어 axe(색 대비 포함, 두 테마), 키보드 조작, 모달 포커스 가두기·복원, 동작 줄이기

## 직접 확인 (릴리스 전)

- macOS VoiceOver + Safari: Stepper 값 읽기, Modal 제목·설명 읽기, 오류 메시지 즉시 읽기
- 200% 확대에서 가로 스크롤 없음
