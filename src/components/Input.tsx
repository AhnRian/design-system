import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx";
import { useFieldControl } from "./Field";

export type InputProps = ComponentPropsWithRef<"input">;

/** 클라이언트 검증(maxLength, pattern 등)은 편의 기능이다. 서버 검증을 대신하지 않는다. */
export function Input({ id, className, required, "aria-describedby": describedBy, "aria-invalid": invalid, ...rest }: InputProps) {
  const field = useFieldControl();
  return (
    <input
      {...rest}
      id={id ?? field?.id}
      required={required ?? field?.required}
      aria-describedby={cx(field?.describedBy, describedBy) || undefined}
      aria-invalid={invalid ?? (field?.invalid || undefined)}
      className={cx("ds-input", className)}
    />
  );
}
