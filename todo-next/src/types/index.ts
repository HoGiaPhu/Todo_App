// 1. Collection: 'users'
// Lưu trữ thông tin người dùng khi họ đăng nhập qua Firebase Auth
export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date; // Trong Firestore sẽ lưu dạng Timestamp
}

// 2. Collection: 'projects'
// Gom nhóm các công việc (Ví dụ: "Học tập", "Công việc công ty")
export interface Project {
  id: string;
  name: string;
  userId: string; // Thuộc về người dùng nào (Bảo mật)
  color?: string; // Mã màu hex (vd: #8b7355) để ăn khớp với tone Minimalism
  createdAt: Date;
}

// 3. Collection: 'tasks'
// Bảng cốt lõi chứa các công việc
export interface Task {
  id: string;
  title: string;
  description?: string; // Ghi chú thêm
  completed: boolean; // Trạng thái hoàn thành
  priority: 1 | 2 | 3 | 4; // Giống Todoist: 1 (Đỏ - Cao nhất) đến 4 (Bình thường)
  dueDate?: Date | null; // Ngày đến hạn
  projectId?: string; // ID của project chứa nó. Nếu null thì nằm ở mục "Inbox" mặc định
  userId: string; // Chỉ người tạo mới được xem/sửa task của mình
  createdAt: Date;
}
