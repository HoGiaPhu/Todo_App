"use client";

type StatusFilter = "all" | "active" | "completed";

interface TaskFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (value: StatusFilter) => void;
}

export default function TaskFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
}: TaskFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <input
        type="text"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Tìm kiếm công việc..."
        className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm text-stone-800 placeholder:text-stone-400 focus:border-earth-500 focus:outline-none focus:ring-2 focus:ring-earth-500/20"
      />
      <div className="grid grid-cols-3 rounded-lg border border-stone-300 bg-white p-0.5 sm:flex">
        {(
          [
            { value: "all", label: "Tất cả" },
            { value: "active", label: "Đang làm" },
            { value: "completed", label: "Xong" },
          ] as const
        ).map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => onStatusFilterChange(value)}
            className={`rounded-md px-2 py-1.5 text-sm transition sm:px-3 ${
              statusFilter === value
                ? "bg-earth-600 text-white"
                : "text-stone-600 hover:bg-stone-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export type { StatusFilter };
