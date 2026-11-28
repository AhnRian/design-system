import { useMemo, type CSSProperties } from "react";
import { cx } from "../internal/cx";
import { mulberry32 } from "../internal/random";

export type EffectProps = { count?: number; seed?: number; className?: string };

export function Bokeh({ count = 14, seed = 1, warm = true, className }: EffectProps & { warm?: boolean }) {
  const dots = useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: count }, () => ({
      "--x": `${(r() * 100).toFixed(2)}%`,
      "--y": `${(r() * 100).toFixed(2)}%`,
      "--size": `${(24 + r() * 90).toFixed(0)}px`,
      "--o": (0.08 + r() * 0.22).toFixed(2),
    }));
  }, [count, seed]);
  return (
    <div aria-hidden="true" className={cx("ds-fx", "ds-bokeh", warm && "ds-bokeh--warm", className)}>
      {dots.map((s, i) => <span key={i} className="ds-bokeh__dot" style={s as CSSProperties} />)}
    </div>
  );
}
