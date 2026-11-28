import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx";

export type StatusDotProps = Omit<ComponentPropsWithRef<"span">, "children"> & {
  status?: "live" | "idle";
  label: string;
  hideLabel?: boolean;
};

export function StatusDot({ status = "live", label, hideLabel = false, className, ...rest }: StatusDotProps) {
  return (
    <span {...rest} className={cx("ds-status", className)}>
      <span className={cx("ds-status__dot", `ds-status__dot--${status}`)} aria-hidden="true" />
      <span className={hideLabel ? "ds-visually-hidden" : "ds-status__label"}>{label}</span>
    </span>
  );
}
