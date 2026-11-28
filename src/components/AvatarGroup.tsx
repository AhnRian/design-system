import { Children, type ReactNode } from "react";
import { cx } from "../internal/cx";

export type AvatarGroupProps = {
  children: ReactNode;
  max?: number;
  label: string;
  formatMore?: (n: number) => string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function AvatarGroup({ children, max = 4, label, formatMore = (n) => `${n} more`, size = "md", className }: AvatarGroupProps) {
  const items = Children.toArray(children);
  const shown = items.slice(0, max);
  const extra = items.length - shown.length;
  return (
    <div role="group" aria-label={label} className={cx("ds-avatar-group", className)}>
      {shown}
      {extra > 0 && (
        <span className={cx("ds-avatar", `ds-avatar--${size}`, "ds-avatar--more")} role="img" aria-label={formatMore(extra)}>
          <span aria-hidden="true">+{extra}</span>
        </span>
      )}
    </div>
  );
}
