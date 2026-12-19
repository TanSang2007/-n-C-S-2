# Shop QR Payment — Toàn bộ Mã nguồn Hoàn chỉnh (Phần 1 → Phần 4)

## Cách cài đặt & chạy nhanh trên Windows PowerShell

1. Giải nén toàn bộ thư mục và tệp này vào thư mục dự án của bạn (ví dụ `E:\Vs\`), chọn **Ghi đè (Replace)** tất cả.
2. Tạo tệp `.env` từ `.env.example` và điền mật khẩu PostgreSQL của bạn trong `DATABASE_URL`.
3. Chạy lần lượt các lệnh sau trong Terminal PowerShell:
   ```powershell
   npm install --legacy-peer-deps
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   npm run arch:check
   npm test
   npm run dev
   ```
4. Mở trình duyệt tại `http://localhost:3000` (Storefront) và `http://localhost:3000/admin` (Quản trị Bento Grid).
