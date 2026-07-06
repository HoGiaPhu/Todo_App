import type { Task } from "@/types";

const PRIORITY_CONFIG: Record<
  Task["priority"],
  { label: string; color: string; dot: string }
> = {
  1: { label: "Khẩn cấp", color: "text-priority-1", dot: "bg-priority-1" },
  2: { label: "Cao", color: "text-priority-2", dot: "bg-priority-2" },
  3: { label: "Trung bình", color: "text-priority-3", dot: "bg-priority-3" },
  4: { label: "Thấp", color: "text-priority-4", dot: "bg-priority-4" },
};

interface PriorityBadgeProps {
  priority: Task["priority"];
  showLabel?: boolean;
}

export default function PriorityBadge({
  priority,
  showLabel = false,
}: PriorityBadgeProps) {
  const config = PRIORITY_CONFIG[priority];

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs ${config.color}`}>
      <span className={`h-2 w-2 rounded-full ${config.dot}`} />
      {showLabel && <span>{config.label}</span>}
    </span>
  );
}

export { PRIORITY_CONFIG };
