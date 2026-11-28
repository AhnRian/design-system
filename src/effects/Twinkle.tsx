import { useMemo, type CSSProperties } from "react";
import { cx } from "../internal/cx";
import { mulberry32 } from "../internal/random";
import type { EffectProps } from "./Bokeh";

export function Twinkle({ count = 30, seed = 1, className }: EffectProps) {
  const stars = useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: count }, () => ({
      "--x": `${(r() * 100).toFixed(2)}%`,
      "--y": `${(r() * 60).toFixed(2)}%`,
      "--size": `${(1 + r() * 2).toFixed(1)}px`,
      "--dur": `${(2.4 + r() * 3).toFixed(1)}s`,
      "--delay": `-${(r() * 5).toFixed(1)}s`,
    }));
  }, [count, seed]);
  return (
    <div aria-hidden="true" className={cx("ds-fx", "ds-twinkle", className)}>
      {stars.map((s, i) => <span key={i} className="ds-twinkle__star" style={s as CSSProperties} />)}
    </div>
  );
}
