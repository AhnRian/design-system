import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "../internal/cx";
import { IconButton } from "./IconButton";

export type ModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  closeLabel?: string;
  className?: string;
};

const Close = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
);

export function Modal({ open, onOpenChange, title, description, children, closeLabel = "Close", className }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- 배경 클릭 닫기. 키보드는 Esc(cancel)로 처리된다.
    <dialog
      ref={ref}
      className={cx("ds-modal", className)}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onOpenChange(false);
      }}
      onClose={() => {
        returnFocus.current?.focus();
        returnFocus.current = null;
        if (open) onOpenChange(false);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      {open && (
        <div className="ds-modal__panel">
          <div className="ds-modal__header">
            <h2 id={titleId} className="ds-modal__title">{title}</h2>
            <IconButton aria-label={closeLabel} icon={<Close />} size="sm" variant="subtle" onClick={() => onOpenChange(false)} />
          </div>
          {description && <p id={descId} className="ds-modal__desc">{description}</p>}
          {children}
        </div>
      )}
    </dialog>
  );
}
