import { createContext, useContext, useId, type ReactNode } from "react";
import { cx } from "../internal/cx";

type FieldContextValue = { id: string; describedBy?: string; invalid: boolean; required?: boolean };
const FieldContext = createContext<FieldContextValue | null>(null);

export function useFieldControl(): FieldContextValue | null {
  return useContext(FieldContext);
}

export type FieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
};

export function Field({ label, hint, error, required, id: idProp, className, children }: FieldProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = cx(hintId, errorId) || undefined;
  return (
    <div className={cx("ds-field", className)}>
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
