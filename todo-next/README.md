# Todo List

Ứng dụng quản lý công việc được xây dựng bằng Next.js và Firebase Firestore cho bài test Intern Developer.

## Tính năng

- Đăng ký và đăng nhập nhanh bằng tên tài khoản + mật khẩu.
- Lưu dữ liệu riêng theo từng tài khoản.
- Hiển thị danh sách công việc.
- Thêm công việc mới với tiêu đề, độ ưu tiên và ngày hết hạn.
- Chỉnh sửa công việc.
- Xoá công việc.
- Đánh dấu hoàn thành/chưa hoàn thành.
- Tìm kiếm công việc theo tiêu đề.
- Lọc công việc theo trạng thái: tất cả, đang làm, đã xong.
- Tạo và xoá dự án.
- Mở/thu gọn danh sách dự án ở sidebar.
- Giao diện responsive cho desktop và mobile.
- Xử lý dữ liệu không hợp lệ ở form.

## Công nghệ sử dụng

- Next.js
- React
- TypeScript
- Tailwind CSS
- Firebase Firestore
- Vercel

## Yêu cầu môi trường

- Node.js 20 trở lên
- npm
- Firebase project có bật Firestore Database

## Cài đặt

Clone source code và cài dependencies:

```bash
npm install
```

Tạo file `.env.local` trong thư mục gốc project `todo-next`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

Các giá trị này lấy tại:

```text
Firebase Console -> Project settings -> General -> Your apps -> Web app
```

## Chạy local

```bash
npm run dev
```

Mở trình duyệt tại:

```text
http://localhost:3000
```

## Build production

```bash
npm run build
npm run start
```

## Kiểm tra code

```bash
npm run lint
```

## Cấu hình Firestore Rules

Ứng dụng dùng cơ chế đăng ký nhanh bằng username/password demo và lưu tài khoản trong Firestore collection `accounts`.

Rules dùng cho demo nằm trong file:

```text
firestore.rules
```

Cần cập nhật rules này lên Firebase Console:

```text
Firebase Console -> Firestore Database -> Rules
```

## Deploy Vercel

Khi deploy lên Vercel, cấu hình project như sau:

```text
Framework Preset: Next.js
Root Directory: todo-next
Build Command: npm run build
Output Directory: để trống
```

Thêm các biến môi trường Firebase trong:

```text
Vercel -> Project Settings -> Environment Variables
```

Nếu dùng cả preview deployment, hãy bật biến môi trường cho:

```text
Production
Preview
Development
```

Sau khi thêm hoặc sửa biến môi trường, cần redeploy để Next.js nhận cấu hình mới.

## Ghi chú

Đây là project demo cho bài test tuyển dụng. Cơ chế đăng nhập nhanh hiện dùng Firestore và hash mật khẩu ở phía client để đơn giản hoá luồng demo.
