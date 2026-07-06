export function validateTitle(title: string): string | null {
  const trimmed = title.trim();
  if (!trimmed) return "Tiêu đề không được để trống";
  if (trimmed.length > 200) return "Tiêu đề tối đa 200 ký tự";
  return null;
}

export function validateProjectName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return "Tên dự án không được để trống";
  if (trimmed.length > 50) return "Tên dự án tối đa 50 ký tự";
  return null;
}

export function validatePriority(priority: number): priority is 1 | 2 | 3 | 4 {
  return [1, 2, 3, 4].includes(priority);
}
