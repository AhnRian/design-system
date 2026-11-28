import { useMemo, useSyncExternalStore, type ReactNode } from "react";

const COLOR_TOKENS = [
  "bg", "bg-top", "bg-deep", "fg", "fg-muted", "fg-subtle", "accent", "accent-strong", "accent-soft", "on-accent",
  "glow", "bulb", "on-bulb", "focus", "danger", "border", "border-subtle", "surface", "surface-hover", "input",
].map((n) => `--ds-color-${n}`);
const AVATAR_TOKENS = [1, 2, 3, 4].map((n) => `--ds-avatar-${n}`);
const RADIUS_TOKENS = ["sm", "md", "lg", "xl", "full"].map((n) => `--ds-radius-${n}`);
const SPACE_TOKENS = [1, 2, 3, 4, 5, 6, 8, 10].map((n) => `--ds-space-${n}`);
const FONT_TOKENS = ["sans", "hand", "serif"].map((n) => `--ds-font-${n}`);

function subscribeTheme(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-ds-theme"] });
  return () => mo.disconnect();
}
const getTheme = () => document.documentElement.getAttribute("data-ds-theme") ?? "dark";

/** 현재 테마의 계산된 토큰 값을 읽는다(테마 툴바를 바꾸면 다시 읽는다). */
function useTokenValues(names: string[]): Record<string, string> {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => "dark");
  return useMemo(() => {
    void theme; // 테마가 바뀌면 다시 계산한다.
    const cs = getComputedStyle(document.documentElement);
    return Object.fromEntries(names.map((n) => [n, cs.getPropertyValue(n).trim()]));
  }, [names, theme]);
}

/** 문서 페이지(흰 배경) 위에서도 토큰 색이 실제 테마 바탕에서 보이도록 감싼다. */
function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="ds-root" style={{ padding: 16, borderRadius: 16, marginBlock: 12 }}>
      {children}
    </div>
  );
}

const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12 } as const;
const code = { fontSize: 12, color: "var(--ds-color-fg-muted)", wordBreak: "break-all" } as const;

export function ColorSwatches({ group }: { group: "color" | "avatar" }) {
  const names = group === "color" ? COLOR_TOKENS : AVATAR_TOKENS;
  const values = useTokenValues(names);
  return (
    <Panel>
    <div style={grid}>
      {names.map((n) => (
        <div key={n} style={{ border: "1px solid var(--ds-color-border-subtle)", borderRadius: 12, overflow: "hidden" }}>
          <div style={{ height: 48, background: `var(${n})`, borderBottom: "1px solid var(--ds-color-border-subtle)" }} />
          <div style={{ padding: 8 }}>
            <div style={{ fontSize: 13 }}>{n}</div>
            <div style={code}>{values[n]}</div>
          </div>
        </div>
      ))}
    </div>
    </Panel>
  );
}

export function FontSamples() {
  const values = useTokenValues(FONT_TOKENS);
  return (
    <Panel>
    <div style={{ display: "grid", gap: 12 }}>
      {FONT_TOKENS.map((n) => (
        <div key={n}>
          <div style={{ ...code, marginBottom: 4 }}>{n}: {values[n]}</div>
          <div style={{ fontFamily: `var(${n})`, fontSize: 28 }}>함께 만드는 초대장 Merry Christmas</div>
        </div>
      ))}
    </div>
    </Panel>
  );
}

export function RadiusScale() {
  const values = useTokenValues(RADIUS_TOKENS);
  return (
    <Panel>
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
      {RADIUS_TOKENS.map((n) => (
        <div key={n} style={{ textAlign: "center" }}>
          <div style={{ width: 72, height: 72, background: "var(--ds-color-accent)", borderRadius: `var(${n})` }} />
          <div style={{ fontSize: 13 }}>{n}</div>
          <div style={code}>{values[n]}</div>
        </div>
      ))}
    </div>
    </Panel>
  );
}

export function SpaceScale() {
  const values = useTokenValues(SPACE_TOKENS);
  return (
    <Panel>
    <div style={{ display: "grid", gap: 8 }}>
      {SPACE_TOKENS.map((n) => (
        <div key={n} style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 120, fontSize: 13 }}>{n}</div>
          <div style={{ height: 16, width: `var(${n})`, background: "var(--ds-color-accent-soft)", borderRadius: 4 }} />
          <div style={code}>{values[n]}</div>
        </div>
      ))}
    </div>
    </Panel>
  );
}
