export function LoadingState({ message = 'Loading your workspace…' }: { message?: string }) {
  return <div className="loading-state"><span className="spinner" />{message}</div>
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="error-state"><strong>Something didn’t load</strong><span>{message}</span>{onRetry && <button className="text-button" onClick={onRetry}>Try again</button>}</div>
}
