"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "./primitives";

export function Pagination({ page, totalPages, onChange }: {page: number; totalPages: number; onChange: (page: number) => void}) {
  if (totalPages <= 1) return null;
  return <nav className="ui-pagination" aria-label="Paginação">
    <Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>← Anterior</Button>
    <span role="status">Página {page} de {totalPages}</span>
    <Button variant="secondary" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Seguinte →</Button>
  </nav>;
}

/** Native dialog handles focus containment, Escape and restoration to the trigger. */
export function Dialog({ open, title, children, onClose, actions }: {open: boolean; title: string; children: ReactNode; onClose: () => void; actions?: ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return <dialog ref={ref} className="ui-dialog" aria-labelledby={titleId} onCancel={event => {event.preventDefault(); onClose();}} onClose={() => {if (open) onClose();}}>
    <h2 id={titleId}>{title}</h2>{children}
    <div className="ui-dialog-actions"><Button variant="secondary" onClick={onClose} autoFocus>Fechar</Button>{actions}</div>
  </dialog>;
}
