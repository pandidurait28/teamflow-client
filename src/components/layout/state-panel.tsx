interface StatePanelProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function StatePanel({ title, description, action }: StatePanelProps) {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <h3 className="text-sm font-medium text-ink">{title}</h3>
      <p className="mt-1 max-w-xs text-xs text-ink-muted">{description}</p>
      {action}
    </div>
  );
}