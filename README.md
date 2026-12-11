# Sổ tập – Lịch tập luyện

Web app ghi lịch tập gym và chạy bộ / đi bộ, giao diện kiểu app điện thoại.

## Tính năng

- Lịch tháng, đánh dấu ngày tập; buổi ở ngày tương lai là kế hoạch
- Tên buổi tập chọn nhiều nhóm cơ (Ngực, Lưng, Vai, Tay trước, Tay sau, Chân, Mông, Bụng) và Chạy / Đi bộ
- Danh sách bài tập lọc theo nhóm cơ đã chọn; nút "i" mở trang hình nhóm cơ chính / phụ
- Mỗi mức tạ một dòng (số hiệp × kg × số lần); Treadmill (phút, tốc độ, độ dốc) và chạy / đi bộ tự do (phút)
- Kỷ lục cá nhân, 1RM ước tính (Epley), lịch sử, chuỗi ngày tập liên tiếp
- Bảng xếp hạng theo số ngày tập trong tháng
- Câu chào theo buổi sáng / chiều / tối

## Chạy thử

Chỉ có một file `index.html`, không cần cài đặt: mở trực tiếp bằng trình duyệt.

## Lưu ý về dữ liệu

Bản này được viết để chạy trên claude.ai (Claude Artifacts): ở đó dữ liệu được lưu trên máy chủ
và bảng xếp hạng dùng chung giữa các thành viên.

Khi mở ở nơi khác (máy tính, GitHub Pages…), app tự chuyển sang chế độ **lưu trên máy này**
(localStorage của trình duyệt): ghi chép vẫn dùng được, nhưng không đồng bộ giữa các thiết bị
và bảng xếp hạng chỉ có dữ liệu của bạn.

## Hướng phát triển

- Chuyển sang React + Supabase (đăng nhập, cơ sở dữ liệu riêng)
- Trang admin quản lý người dùng
