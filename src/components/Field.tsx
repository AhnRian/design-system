import { createContext, useContext, useId, type ComponentPropsWithRef, type ReactNode } from "react";
import { cx } from "../internal/cx";

type FieldContextValue = { id: string; describedBy?: string; invalid: boolean; required?: boolean };
const FieldContext = createContext<FieldContextValue | null>(null);

export function useFieldControl(): FieldContextValue | null {
  return useContext(FieldContext);
}

export type FieldProps = Omit<ComponentPropsWithRef<"div">, "children" | "id"> & {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  /** 안쪽 컨트롤(Input)의 id. 바깥 div에는 붙지 않는다. */
  id?: string;
  children: ReactNode;
};

export function Field({ label, hint, error, required, id: idProp, className, children, ...rest }: FieldProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = cx(hintId, errorId) || undefined;
  return (
    <div {...rest} className={cx("ds-field", className)}>
      <label htmlFor={id} className="ds-field__label">
        {label}
        {required && <span className="ds-field__required" aria-hidden="true"> *</span>}
      </label>
      <FieldContext.Provider value={{ id, describedBy, invalid: Boolean(error), required }}>{children}</FieldContext.Provider>
      {hint && <p id={hintId} className="ds-field__hint">{hint}</p>}
      {error && <p id={errorId} className="ds-field__error" role="alert">{error}</p>}
    </div>
  );
}
