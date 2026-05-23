# DocShare — Hướng dẫn cài đặt

## Yêu cầu
- Node.js 18+
- Tài khoản Supabase (miễn phí tại supabase.com)

---

## Bước 1 — Cài Node.js

Tải tại: https://nodejs.org (chọn LTS)

Kiểm tra: `node -v` và `npm -v`

---

## Bước 2 — Tạo project Supabase

1. Vào https://supabase.com → Sign up miễn phí
2. Click **New project** → đặt tên, mật khẩu database, chọn region **Southeast Asia (Singapore)**
3. Đợi ~2 phút để project khởi tạo

---

## Bước 3 — Tạo database và storage

1. Vào **SQL Editor** (thanh bên trái)
2. Dán toàn bộ nội dung file `supabase-schema.sql` vào editor
3. Click **Run**

Tạo storage bucket thủ công:
1. Vào **Storage** → **New bucket**
2. Tên bucket: `documents`
3. **Bỏ tích** "Public bucket" → click Save

---

## Bước 4 — Lấy API keys

1. Vào **Project Settings** (icon bánh răng) → **API**
2. Copy **Project URL** và **anon public** key

---

## Bước 5 — Cấu hình project

```bash
# Clone hoặc copy thư mục docshare về máy
cd docshare

# Tạo file .env
cp .env.example .env
```

Mở file `.env` và điền:
```
VITE_SUPABASE_URL=https://abc123.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...
```

---

## Bước 6 — Chạy ứng dụng

```bash
npm install
npm run dev
```

Mở trình duyệt tại: http://localhost:5173

---

## Bước 7 — Deploy lên Vercel (tùy chọn)

1. Đẩy code lên GitHub
2. Vào https://vercel.com → Import project từ GitHub
3. Thêm Environment Variables: `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY`
4. Click Deploy

---

## Tính năng

- ✅ Đăng ký / Đăng nhập bằng email
- ✅ Upload file (PDF, Word, ảnh, text — tối đa 20MB)
- ✅ Kéo thả file để upload
- ✅ Xem PDF và ảnh trực tiếp trong trình duyệt
- ✅ Tải xuống tài liệu
- ✅ Chuyển đổi công khai / riêng tư
- ✅ Xoá tài liệu
- ✅ Tìm kiếm tài liệu
- ✅ Xem tài liệu công khai của người khác
