import EmptyState from "./empty-state";

export default function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <EmptyState pose="oops" title="This didn't load" description={message}>
      <button onClick={onRetry} className="btn-primary">Try again</button>
    </EmptyState>
  );
}
