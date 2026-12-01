import { useEffect, useRef, type ReactNode } from "react";
import { X, Package, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import type { Movement } from "../types";

export const dateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
export function Empty({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="empty">
      <Package size={30} />
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
export function Modal({
  title,
  subtitle,
  children,
  onClose,
  busy = false,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  onClose: () => void;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div className="modal-head">
        <div>
          <h2 id="dialog-title">{title}</h2>
          <p>{subtitle}</p>
        </div>
        <button
          className="icon-button"
          aria-label="Close dialog"
          disabled={busy}
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Activity({ movements }: { movements: Movement[] }) {
  return (
    <div className="activity-list">
      {movements.length ? (
        movements.slice(0, 5).map((m) => (
          <div className="activity" key={m.id}>
            <span className={`activity-icon ${m.action}`}>
              {m.action === "load" ? (
                <ArrowDownToLine size={17} />
              ) : (
                <ArrowUpFromLine size={17} />
              )}
            </span>
            <div>
              <strong>
                {m.number} {m.action === "load" ? "loaded" : "unloaded"}
              </strong>
              <p>
                {m.action === "load"
                  ? `A1 → ${m.location}`
                  : `${m.location} → A1`}{" "}
                <span>· {m.actor}</span>
              </p>
            </div>
            <time dateTime={m.created_at}>
              {new Date(m.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </time>
          </div>
        ))
      ) : (
        <p className="muted">No movements recorded yet.</p>
      )}
    </div>
  );
}
