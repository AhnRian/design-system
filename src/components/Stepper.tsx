import { useId, useState, type ComponentPropsWithRef, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../internal/cx";
import { useControllableState } from "../internal/use-controllable";
import { IconButton } from "./IconButton";

export type StepperProps = Omit<ComponentPropsWithRef<"div">, "children" | "defaultValue" | "onChange"> & {
  label: string;
  min: number;
  max: number;
  step?: number;
  largeStep?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
  format?: (v: number) => ReactNode;
  valueText?: (v: number) => string;
  decrementLabel?: string;
  incrementLabel?: string;
  disabled?: boolean;
};

const Minus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 12h12" /></svg>
);
const Plus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 12h12M12 6v12" /></svg>
);

export function Stepper({
  label, min, max, step = 1, largeStep = step * 2, value, defaultValue, onValueChange, format, valueText,
  decrementLabel = "Decrease", incrementLabel = "Increase", disabled = false, className, ...rest
}: StepperProps) {
  const labelId = useId();
  const [current, setCurrent] = useControllableState({ value, defaultValue: defaultValue ?? min, onChange: onValueChange });
  const [announce, setAnnounce] = useState("");
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  // 범위를 벗어난 value/defaultValue도 화면·ARIA·다음 단계 계산에는 범위 안의 값으로 쓴다.
  const shown = clamp(current);

  const commit = (next: number) => {
    const v = clamp(next);
    if (v === shown) return;
    setCurrent(v);
    setAnnounce(valueText ? valueText(v) : String(v));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const map: Record<string, number> = {
      ArrowUp: shown + step, ArrowRight: shown + step,
      ArrowDown: shown - step, ArrowLeft: shown - step,
      PageUp: shown + largeStep, PageDown: shown - largeStep,
      Home: min, End: max,
    };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    commit(next);
  };

  return (
    <div {...rest} className={cx("ds-stepper", disabled && "ds-stepper--disabled", className)}>
      <span id={labelId} className="ds-stepper__label">{label}</span>
      <div className="ds-stepper__row">
        <IconButton
          aria-label={decrementLabel} icon={<Minus />} size="sm" tabIndex={-1}
          disabled={disabled || shown <= min} onClick={() => commit(shown - step)}
        />
        <div
          role="spinbutton"
          tabIndex={disabled ? -1 : 0}
          aria-labelledby={labelId}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={shown}
          aria-valuetext={valueText?.(shown)}
          aria-disabled={disabled || undefined}
          className="ds-stepper__value"
          onKeyDown={onKeyDown}
        >
          {format ? format(shown) : shown}
        </div>
        <IconButton
          aria-label={incrementLabel} icon={<Plus />} size="sm" tabIndex={-1}
          disabled={disabled || shown >= max} onClick={() => commit(shown + step)}
        />
      </div>
      <span className="ds-visually-hidden" aria-live="polite">{announce}</span>
    </div>
  );
}
