// Thông tin kết nối Supabase.
// Publishable key được thiết kế để nằm trong code chạy trên trình duyệt: dữ liệu vẫn được bảo vệ
// bằng Row Level Security trong supabase/schema.sql. KHÔNG bao giờ đặt service_role key hay
// mật khẩu database vào đây.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://zjcnmwwbmeazheesejhi.supabase.co'
export const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_Y_Nt0uY9D04-A34ZdT_qEg_0bBi1U0i'
