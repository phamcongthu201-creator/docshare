-- Chạy toàn bộ script này trong Supabase > SQL Editor

-- Bảng documents: lưu thông tin tài liệu
create table if not exists documents (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  file_url    text not null,
  file_path   text not null,
  file_type   text,
  file_size   bigint,
  owner_id    uuid references auth.users(id) on delete cascade not null,
  is_public   boolean default false,
  created_at  timestamptz default now()
);

-- Bật Row Level Security (RLS)
alter table documents enable row level security;

-- Policy: chủ sở hữu có toàn quyền
create policy "owner full access"
  on documents for all
  using (auth.uid() = owner_id);

-- Policy: mọi người có thể xem tài liệu công khai
create policy "anyone can view public docs"
  on documents for select
  using (is_public = true);

-- Storage bucket: tạo bucket tên 'documents'
-- (Làm thủ công trong Supabase > Storage > New bucket, đặt tên "documents", bỏ tích Public)

-- Storage policy: người dùng upload vào thư mục của mình
create policy "user upload own folder"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);

-- Storage policy: chủ sở hữu đọc/xoá file của mình
create policy "user manage own files"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);

-- Storage policy: ai cũng đọc được file (URL công khai)
create policy "public read files"
  on storage.objects for select
  using (bucket_id = 'documents');
