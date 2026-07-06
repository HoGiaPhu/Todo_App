export function validateTitle(title: string): string | null {
  const trimmed = title.trim();
  if (!trimmed) return "Tiêu đề không được để trống";
  if (trimmed.length < 3) return "Tiêu đề cần có ít nhất 3 ký tự";
  if (trimmed.length > 200) return "Tiêu đề tối đa 200 ký tự";
  if (/^\d+$/.test(trimmed)) return "Tiêu đề cần có nội dung mô tả rõ hơn";
  return null;
}

export function validateProjectName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return "Tên dự án không được để trống";
  if (trimmed.length < 2) return "Tên dự án cần có ít nhất 2 ký tự";
  if (trimmed.length > 50) return "Tên dự án tối đa 50 ký tự";
  return null;
}

export function validateDescription(description: string): string | null {
  if (description.trim().length > 500) return "Mô tả tối đa 500 ký tự";
  return null;
}

export function validateDueDate(dueDate: string): string | null {
  if (!dueDate) return "Vui lòng chọn ngày hết hạn";

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dueDate);
  if (!match) return "Ngày hết hạn không hợp lệ";

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return "Ngày hết hạn không hợp lệ";
  }

  return null;
}

export function validatePriority(priority: number): priority is 1 | 2 | 3 | 4 {
  return [1, 2, 3, 4].includes(priority);
}
