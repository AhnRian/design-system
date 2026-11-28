import { useMemo, type CSSProperties } from "react";
import { cx } from "../internal/cx";
import { mulberry32 } from "../internal/random";
import type { EffectProps } from "./types";

export function Bokeh({ count = 14, seed = 1, warm = true, className, ...rest }: EffectProps & { warm?: boolean }) {
  const dots = useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: count }, () => ({
      "--ds-fx-x": `${(r() * 100).toFixed(2)}%`,
      "--ds-fx-y": `${(r() * 100).toFixed(2)}%`,
      "--ds-fx-size": `${(24 + r() * 90).toFixed(0)}px`,
      "--ds-fx-o": (0.08 + r() * 0.22).toFixed(2),
    }));
  }, [count, seed]);
  return (
    <div {...rest} aria-hidden="true" className={cx("ds-fx", "ds-bokeh", warm && "ds-bokeh--warm", className)}>
      {dots.map((s, i) => <span key={i} className="ds-bokeh__dot" style={s as CSSProperties} />)}
    </div>
  );
}
