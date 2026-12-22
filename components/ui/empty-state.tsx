import Uto, { type Pose } from "@/components/art/uto";

interface EmptyStateProps {
  title: string;
  description?: string;
  pose?: Pose;
  children?: React.ReactNode;
}

export default function EmptyState({ title, description, pose = "wave", children }: EmptyStateProps) {
  return (
    <div className="card flex flex-col items-center py-8 text-center">
      <Uto pose={pose} className="mb-3 w-36" />
      <h2 className="text-xl font-bold">{title}</h2>
      {description && <p className="mt-1.5 max-w-md text-ink-soft">{description}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
