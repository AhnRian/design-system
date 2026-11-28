import { useEffect, useId, useImperativeHandle, useRef, type ComponentPropsWithRef, type ReactNode } from "react";
import { cx } from "../internal/cx";
import { IconButton } from "./IconButton";

export type ModalProps = Omit<ComponentPropsWithRef<"dialog">, "open" | "title" | "children" | "onClose" | "onCancel"> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  closeLabel?: string;
};

const Close = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
);

export function Modal({
  open, onOpenChange, title, description, children, closeLabel = "Close", className, ref: userRef, onClick, onPointerDown, ...rest
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useImperativeHandle(userRef, () => ref.current!, []);
  const returnFocus = useRef<HTMLElement | null>(null);
  const downOnBackdrop = useRef(false);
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

  // 열린 채로 언마운트되면 close 이벤트가 오지 않으므로 여기서 포커스를 되돌린다.
  useEffect(() => {
    const dialog = ref.current;
    return () => {
      if (dialog?.open) returnFocus.current?.focus();
    };
  }, []);

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- 배경 클릭 닫기. 키보드는 Esc(cancel)로 처리된다.
    <dialog
      {...rest}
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
      onPointerDown={(e) => {
        onPointerDown?.(e);
        downOnBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        onClick?.(e);
        // 누름과 뗌이 모두 배경에서 일어나고, 그 점이 패널 바깥일 때만 닫는다.
        // (입력창에서 드래그해 바깥에서 뗀 경우나 dialog 자체의 스크롤바 클릭은 닫지 않는다.)
        const startedOnBackdrop = downOnBackdrop.current;
        downOnBackdrop.current = false;
        if (!startedOnBackdrop || e.target !== e.currentTarget) return;
        const panel = e.currentTarget.querySelector(".ds-modal__panel");
        if (panel) {
          const r = panel.getBoundingClientRect();
          const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
          if (inside) return;
        }
        onOpenChange(false);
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
