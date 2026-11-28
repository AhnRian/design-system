import { useMemo, type CSSProperties } from "react";
import { cx } from "../internal/cx";
import { mulberry32 } from "../internal/random";
import type { EffectProps } from "./Bokeh";

export function Snowfall({ count = 60, seed = 1, className }: EffectProps) {
  const flakes = useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: count }, () => ({
      "--x": `${(r() * 100).toFixed(2)}%`,
      "--size": `${(1.5 + r() * 3).toFixed(1)}px`,
      "--dur": `${(8 + r() * 10).toFixed(1)}s`,
      "--delay": `-${(r() * 18).toFixed(1)}s`,
      "--drift": `${(r() * 40 - 20).toFixed(0)}px`,
      "--o": (0.4 + r() * 0.5).toFixed(2),
    }));
  }, [count, seed]);
  return (
    <div aria-hidden="true" className={cx("ds-fx", "ds-snow", className)}>
      {flakes.map((s, i) => <span key={i} className="ds-snow__flake" style={s as CSSProperties} />)}
    </div>
  );
}
