# Todo Dashboard

Đây là ứng dụng quản lý công việc cá nhân dạng dashboard, cho phép người dùng theo dõi task theo nhóm (Dự kiến, Công việc, Cá nhân, Dự án), quản lý sự kiện, lưu ghi chú nhanh và xem tổng quan tiến độ. 

Hệ thống được xây dựng bằng **Node.js (Express), MySQL** và **React (Vite, TailwindCSS)**.

## Hướng dẫn cài đặt và chạy dự án trên VSCode

### Yêu cầu trước khi cài đặt:
1. Đã cài đặt **Node.js** (phiên bản 18+).
2. Đã cài đặt **MySQL Server** và công cụ quản lý CSDL (như MySQL Workbench, XAMPP, hoặc sử dụng terminal).
3. Đã cài đặt **Visual Studio Code (VSCode)**.

---

### Bước 1: Thiết lập Database (MySQL)
1. Mở terminal hoặc MySQL Workbench, đăng nhập vào MySQL với quyền root.
2. Mở file `backend/schema.sql` trong VSCode, copy nội dung và chạy script SQL đó để tạo database, user (`todo_user`), các bảng, hoặc chạy lệnh sau nếu bạn có mysql command line:
   ```bash
   mysql -u root -p < backend/schema.sql
   ```
   *(Lưu ý: Nếu sử dụng user/password khác, hãy cập nhật trong file `.env` ở Bước 2).*

---

### Bước 2: Thiết lập Backend (Node.js/Express)
1. Trong VSCode, mở **Terminal mới** (Ctrl + \`) và di chuyển vào thư mục backend:
   ```bash
   cd backend
   ```
2. Cài đặt các gói thư viện (dependencies):
   ```bash
   npm install
   ```
3. Cấu hình biến môi trường:
   - Trong thư mục `backend`, copy file `.env.example` thành `.env`:
     ```bash
     cp .env.example .env
     ```
   - Mở file `.env` và kiểm tra cấu hình DB cho khớp với máy của bạn:
     ```env
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=admin
     DB_NAME=todo_app
     JWT_SECRET=super_secret_jwt_key_12345
     ```
4. Khởi động server backend:
   ```bash
   node server.js
   ```
   *Terminal sẽ hiện dòng chữ: `Backend server running on http://localhost:3000`*

---

### Bước 3: Thiết lập Frontend (React/Vite)
1. Mở một **Terminal thứ hai** (giữ nguyên terminal backend đang chạy) và di chuyển vào thư mục frontend:
   ```bash
   cd frontend
   ```
2. Cài đặt các gói thư viện (dependencies):
   ```bash
   npm install
   ```
3. Khởi động ứng dụng frontend:
   ```bash
   npm run dev
   ```
4. Giữ phím `Ctrl` (hoặc `Cmd` trên Mac) và click vào đường link hiển thị trong terminal (thường là `http://localhost:5173`) để mở ứng dụng trên trình duyệt.

---

### Bước 4: Sử dụng ứng dụng
1. Tại trang đăng nhập, nhấp vào **"Need an account? Register"** để tạo tài khoản mới.
2. Nhập `username` và `password`, sau đó nhấn **Register**. (Sondemo - admin)
3. Đăng nhập với tài khoản vừa tạo để truy cập vào bảng điều khiển (Dashboard).
4. Khám phá các tính năng:
   - Thêm task mới vào các cột.
   - Kéo thả (Drag & Drop) task giữa các cột.
   - Click vào task để thêm chi tiết (mô tả, ưu tiên) hoặc upload ảnh đính kèm.
   - Bấm nút "+ Sự kiện" để thêm sự kiện hiển thị trên thanh ribbon.
   - Thêm ghi chú nhanh ở cột bên trái.
   - Thay đổi chế độ Sáng/Tối với nút Theme góc trên cùng.
   - Lọc task theo từ khóa và trạng thái.
   - Bấm "Export JSON" để tải về toàn bộ dữ liệu.