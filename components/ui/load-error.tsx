import { CircleAlert } from "lucide-react";
import EmptyState from "./empty-state";

export default function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <EmptyState icon={CircleAlert} title="This page didn't load" description={message}>
      <button onClick={onRetry} className="btn-primary">Try again</button>
    </EmptyState>
  );
}
