import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx";

export type TagProps = ComponentPropsWithRef<"span"> & { variant?: "neutral" | "accent" | "glow" };

export function Tag({ variant = "neutral", className, ...rest }: TagProps) {
  return <span {...rest} className={cx("ds-tag", `ds-tag--${variant}`, className)} />;
}
