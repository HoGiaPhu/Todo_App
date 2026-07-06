export function getFirestoreErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const code = (error as Error & { code?: string }).code;

    switch (code) {
      case "permission-denied":
        return "Không có quyền truy cập. Vui lòng kiểm tra Firestore Security Rules.";
      case "unavailable":
        return "Không thể kết nối Firestore. Kiểm tra mạng và thử lại.";
      case "not-found":
        return "Dữ liệu không tồn tại hoặc đã bị xoá.";
      case "failed-precondition":
        return "Thao tác không hợp lệ. Vui lòng tải lại trang và thử lại.";
      case "invalid-argument":
        return "Dữ liệu gửi lên không hợp lệ. Vui lòng kiểm tra lại.";
      case "resource-exhausted":
        return "Hệ thống đang quá tải. Vui lòng thử lại sau.";
      default:
        if (error.message.toLowerCase().includes("network")) {
          return "Lỗi mạng. Kiểm tra kết nối internet và thử lại.";
        }
        return error.message || "Đã xảy ra lỗi. Vui lòng thử lại.";
    }
  }

  return "Đã xảy ra lỗi không xác định. Vui lòng thử lại.";
}
