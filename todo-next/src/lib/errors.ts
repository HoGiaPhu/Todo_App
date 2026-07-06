export function getFirestoreErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const code = (error as Error & { code?: string }).code;

    switch (code) {
      case "permission-denied":
        return "Không có quyền truy cập. Kiểm tra Firestore Security Rules.";
      case "unavailable":
        return "Không thể kết nối Firestore. Kiểm tra mạng và thử lại.";
      case "not-found":
        return "Dữ liệu không tồn tại hoặc đã bị xóa.";
      case "failed-precondition":
        return "Thao tác không hợp lệ. Thử tải lại trang.";
      default:
        if (error.message.includes("network")) {
          return "Lỗi mạng. Kiểm tra kết nối internet.";
        }
        return error.message || "Đã xảy ra lỗi. Vui lòng thử lại.";
    }
  }

  return "Đã xảy ra lỗi không xác định. Vui lòng thử lại.";
}
