export function StreamingIndicator() {
  return (
    <div className="flex items-center gap-1.5 py-1">
      <span className="h-2 w-2 rounded-full bg-primary animate-pulse-dot-1" />
      <span className="h-2 w-2 rounded-full bg-primary animate-pulse-dot-2" />
      <span className="h-2 w-2 rounded-full bg-primary animate-pulse-dot-3" />
      <span className="ml-1.5 text-xs text-muted-foreground">思考中...</span>
    </div>
  );
}
