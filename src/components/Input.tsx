import type { ComponentPropsWithRef } from "react";
import { cx } from "../internal/cx";
import { useFieldControl } from "./Field";

export type InputProps = ComponentPropsWithRef<"input">;

/**
 * Field 안에서는 id를 Field가 정한다(Field의 id prop으로 지정). Input의 id는 무시되어 label 연결이 끊기지 않는다.
 * Field 안에서 aria-describedby는 Field의 hint·error 뒤에 사용자 값을 덧붙이고, aria-invalid·required는 사용자 값이 우선한다.
 * Field 밖에서는 Input의 id를 그대로 쓴다.
 *
 * 클라이언트 검증(maxLength, pattern 등)은 편의 기능이다. 서버 검증을 대신하지 않는다.
 */
export function Input({ id, className, required, "aria-describedby": describedBy, "aria-invalid": invalid, ...rest }: InputProps) {
  const field = useFieldControl();
  return (
    <input
      {...rest}
      id={field ? field.id : id}
      required={required ?? field?.required}
      aria-describedby={cx(field?.describedBy, describedBy) || undefined}
      aria-invalid={invalid ?? (field?.invalid || undefined)}
      className={cx("ds-input", className)}
    />
  );
}
