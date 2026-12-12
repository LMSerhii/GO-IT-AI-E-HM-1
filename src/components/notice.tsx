type Props = { title: string; text?: string; role?: "alert"; children: React.ReactNode };

/** A panel with a title, an optional explanation and the action passed as children. */
export function Notice({ title, text, role, children }: Props) {
  return (
    <div role={role} className="flex flex-col items-start gap-grid rounded-card border border-border bg-surface p-card">
      <h2 className="font-heading text-lg font-bold wrap-anywhere">{title}</h2>
      {text && <p className="text-muted">{text}</p>}
      {children}
    </div>
  );
}
