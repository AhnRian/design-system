import { Children, cloneElement, isValidElement, type ComponentPropsWithRef, type ReactNode } from "react";
import { cx } from "../internal/cx";

export type AvatarGroupProps = Omit<ComponentPropsWithRef<"div">, "children"> & {
  children: ReactNode;
  max?: number;
  label: string;
  formatMore?: (n: number) => string;
  size?: "sm" | "md" | "lg";
};

export function AvatarGroup({
  children,
  max = 4,
  label,
  formatMore = (n) => `${n} more`,
  size = "md",
  className,
  ...rest
}: AvatarGroupProps) {
  const items = Children.toArray(children).map((child) =>
    isValidElement<{ size?: string }>(child) && child.props.size === undefined ? cloneElement(child, { size }) : child,
  );
  const shown = items.slice(0, Math.max(0, max));
  const extra = items.length - shown.length;
  return (
    <div {...rest} role="group" aria-label={label} className={cx("ds-avatar-group", className)}>
      {shown}
      {extra > 0 && (
        <span className={cx("ds-avatar", `ds-avatar--${size}`, "ds-avatar--more")} role="img" aria-label={formatMore(extra)}>
          <span aria-hidden="true">+{extra}</span>
        </span>
      )}
    </div>
  );
}
