import { useMemo, type CSSProperties } from "react";
import { cx } from "../internal/cx";
import { mulberry32 } from "../internal/random";
import type { EffectProps } from "./types";

export function Snowfall({ count = 60, seed = 1, className, ...rest }: EffectProps) {
  const flakes = useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: count }, () => ({
      "--ds-fx-x": `${(r() * 100).toFixed(2)}%`,
      "--ds-fx-size": `${(1.5 + r() * 3).toFixed(1)}px`,
      "--ds-fx-dur": `${(8 + r() * 10).toFixed(1)}s`,
      "--ds-fx-delay": `-${(r() * 18).toFixed(1)}s`,
      "--ds-fx-drift": `${(r() * 40 - 20).toFixed(0)}px`,
      "--ds-fx-o": (0.4 + r() * 0.5).toFixed(2),
    }));
  }, [count, seed]);
  return (
    <div {...rest} aria-hidden="true" className={cx("ds-fx", "ds-snow", className)}>
      {flakes.map((s, i) => <span key={i} className="ds-snow__flake" style={s as CSSProperties} />)}
    </div>
  );
}
