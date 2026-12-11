# Gymate

Sổ tập gym và chạy bộ / đi bộ, giao diện kiểu app điện thoại, có đăng nhập và bảng xếp hạng cùng bạn bè.
Xây bằng **React + Vite**, dữ liệu lưu trên **Supabase**.

## Tính năng

- Đăng ký / đăng nhập bằng email, quên mật khẩu, tên hiển thị
- Lịch tháng đánh dấu ngày tập; buổi ở ngày tương lai là kế hoạch, chưa tính chuỗi
- Tên buổi tập chọn nhiều nhóm cơ (Ngực, Lưng, Vai, Tay trước, Tay sau, Chân, Mông, Bụng) và Chạy / Đi bộ
- Danh sách bài tập lọc theo nhóm cơ đã chọn; nút **i** mở trang hình nhóm cơ chính / phụ
- Mỗi mức tạ một dòng (số hiệp × kg × số lần); Treadmill (phút, tốc độ, độ dốc); chạy / đi bộ tự do (phút)
- Kỷ lục cá nhân, 1RM ước tính (Epley), máy tính 1RM, lịch sử, chuỗi ngày tập liên tiếp
- Bảng xếp hạng theo số ngày tập trong tháng (không lộ chi tiết buổi tập của người khác)
- Câu chào theo buổi sáng / chiều / tối
- Trang quản trị cho admin: xem người dùng, cấp / bỏ quyền admin, khoá / mở khoá, xoá tài khoản
- Cài lên màn hình chính điện thoại như app (PWA)

## Cài đặt lần đầu

### 1. Tạo cơ sở dữ liệu trên Supabase

1. Mở project trên https://supabase.com → **SQL Editor** → **New query**.
2. Dán toàn bộ nội dung file [`supabase/schema.sql`](supabase/schema.sql) → bấm **Run**.
   (Chạy lại nhiều lần vẫn an toàn.)

### 2. Cấu hình đăng nhập

Trong Supabase → **Authentication** → **URL Configuration**:

- **Site URL**: địa chỉ app sau khi đưa lên mạng (ví dụ `https://gymate.vercel.app`).
- **Redirect URLs**: thêm cả địa chỉ đó và `http://localhost:5173` (để chạy thử trên máy).

Tuỳ chọn: **Authentication → Sign In / Providers → Email**, tắt **Confirm email** nếu không muốn bạn bè phải
xác nhận email khi đăng ký.

### 3. Tự cấp quyền admin

Đăng ký tài khoản của bạn trên app, rồi vào **SQL Editor** chạy (thay email):

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'email-cua-ban@example.com');
```

Tải lại app → bấm vào vòng tròn tên ở góc phải → **Trang quản trị**.

## Chạy trên máy tính

Cần [Node.js](https://nodejs.org) bản 18 trở lên.

```bash
npm install
npm run dev
```

Mở http://localhost:5173.

## Đưa lên mạng bằng Vercel

1. Đăng nhập https://vercel.com bằng GitHub → **Add New → Project** → chọn repo **Gymate** → **Deploy**
   (Vercel tự nhận ra Vite, không cần chỉnh gì).
2. Lấy địa chỉ Vercel cấp, điền vào **Site URL** / **Redirect URLs** ở bước 2 phía trên.

Mỗi lần code trên nhánh `main` thay đổi, Vercel tự cập nhật app.

## Cấu trúc thư mục

```
supabase/schema.sql      Bảng, phân quyền (Row Level Security), bảng xếp hạng, hàm admin
src/config.js            Địa chỉ Supabase + publishable key
src/lib/                 api.js (gọi Supabase), date.js, exercises.js (thư viện bài tập), stats.js (PR, streak)
src/components/          Màn hình ghi buổi tập, trang nhóm cơ, thẻ buổi tập, thanh tab…
src/pages/               Lịch, Lịch sử, Kỷ lục, Xếp hạng, Quản trị, Đăng nhập
legacy/index.html        Bản HTML đầu tiên (chạy trên claude.ai), giữ lại để tham khảo
```

## Bảo mật

- `src/config.js` chỉ chứa **publishable key**, được thiết kế để công khai. Dữ liệu được bảo vệ bằng Row Level
  Security: mỗi người chỉ đọc / sửa được buổi tập của mình.
- **Không bao giờ** đưa `service_role key` hay mật khẩu database vào repo.
