interface AlertBannerProps {
  message: string;
  variant?: "error" | "warning";
  onDismiss?: () => void;
}

export default function AlertBanner({
  message,
  variant = "error",
  onDismiss,
}: AlertBannerProps) {
  const styles =
    variant === "error"
      ? "border-red-200 bg-red-50 text-priority-1"
      : "border-amber-200 bg-amber-50 text-amber-800";

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${styles}`}
    >
      <p className="min-w-0 flex-1 break-words">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded px-1.5 py-0.5 opacity-70 transition hover:opacity-100"
          aria-label="Đóng thông báo"
        >
          ×
        </button>
      )}
    </div>
  );
}
