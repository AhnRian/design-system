import type { ReactNode } from "react";
import { cx } from "../internal/cx";
import { Button, type ButtonProps } from "./Button";

export type IconButtonProps = Omit<ButtonProps, "children" | "fullWidth" | "aria-label"> & {
  "aria-label": string;
  icon: ReactNode;
};

export function IconButton({ icon, className, variant = "ghost", ...rest }: IconButtonProps) {
  return (
    <Button {...rest} variant={variant} className={cx("ds-btn--icon", className)}>
      <span className="ds-btn__icon" aria-hidden="true">
        {icon}
      </span>
    </Button>
  );
}
