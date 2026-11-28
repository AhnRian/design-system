import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../internal/cx";
import { useControllableState } from "../internal/use-controllable";
import { IconButton } from "./IconButton";

export type StepperProps = {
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
  className?: string;
};

const Minus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 12h12" /></svg>
);
const Plus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 12h12M12 6v12" /></svg>
);

export function Stepper({
  label, min, max, step = 1, largeStep = step * 2, value, defaultValue, onValueChange, format, valueText,
  decrementLabel = "Decrease", incrementLabel = "Increase", disabled = false, className,
}: StepperProps) {
  const labelId = useId();
  const [current, setCurrent] = useControllableState({ value, defaultValue: defaultValue ?? min, onChange: onValueChange });
  const [announce, setAnnounce] = useState("");
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const commit = (next: number) => {
    const v = clamp(next);
    if (v === current) return;
    setCurrent(v);
    setAnnounce(valueText ? valueText(v) : String(v));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const map: Record<string, number> = {
      ArrowUp: current + step, ArrowRight: current + step,
      ArrowDown: current - step, ArrowLeft: current - step,
      PageUp: current + largeStep, PageDown: current - largeStep,
      Home: min, End: max,
    };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    commit(next);
  };

  return (
    <div className={cx("ds-stepper", disabled && "ds-stepper--disabled", className)}>
      <span id={labelId} className="ds-stepper__label">{label}</span>
      <div className="ds-stepper__row">
        <IconButton
          aria-label={decrementLabel} icon={<Minus />} size="sm" tabIndex={-1}
          disabled={disabled || current <= min} onClick={() => commit(current - step)}
        />
        <div
          role="spinbutton"
          tabIndex={disabled ? -1 : 0}
          aria-labelledby={labelId}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={current}
          aria-valuetext={valueText?.(current)}
          aria-disabled={disabled || undefined}
          className="ds-stepper__value"
          onKeyDown={onKeyDown}
        >
          {format ? format(current) : current}
        </div>
        <IconButton
          aria-label={incrementLabel} icon={<Plus />} size="sm" tabIndex={-1}
          disabled={disabled || current >= max} onClick={() => commit(current + step)}
        />
      </div>
      <span className="ds-visually-hidden" aria-live="polite">{announce}</span>
    </div>
  );
}
