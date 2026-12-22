import { Mail, type LucideIcon } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  children?: React.ReactNode;
}

export default function EmptyState({ title, description, icon: Icon = Mail, children }: EmptyStateProps) {
  return (
    <div className="card flex flex-col items-center py-8 text-center">
      <span className="mb-4 grid h-12 w-12 place-items-center rounded-lg bg-primary-100 text-primary-700"><Icon className="h-6 w-6" aria-hidden="true" /></span>
      <h2 className="text-xl font-semibold">{title}</h2>
      {description && <p className="mt-1.5 max-w-md text-ink-soft">{description}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
