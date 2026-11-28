import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx";

export type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: "primary" | "ghost" | "subtle";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  fullWidth?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled,
  type = "button",
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx("ds-btn", `ds-btn--${variant}`, `ds-btn--${size}`, fullWidth && "ds-btn--full", className)}
    >
      {loading && <span className="ds-spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
