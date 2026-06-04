# Test — Story #5: Xuất meeting note ra Markdown

> Cập nhật theo code thật (commit nền `74a1970`). Verify trên trình duyệt.

## Tóm tắt vấn đề
Quang muốn export note ra Markdown để đưa vào Obsidian (story này impact thấp — "nice to have").

## Code thật làm gì
- File: `app/web/app/meetings/[id]/page.tsx` — trang detail có thanh "Hành động nhanh" với 2 nút:
  - **"Tải file Markdown (.md)"** (`handleExportMarkdown`): dựng nội dung `.md` gồm **frontmatter** (`title`, `date`, `tags`) + tiêu đề + ngày họp + thời gian đọc + body, tạo `Blob` và tải xuống file `meeting-<slug>.md`. Slug bỏ dấu tiếng Việt, thay ký tự đặc biệt bằng `-`.
  - **"Sao chép ghi chú"** (`handleCopyToClipboard`): copy dạng `# title\nNgày họp: ...\n\nbody` vào clipboard, hiện "Đã sao chép!" 2 giây.
- Không đụng backend.

## Chuẩn bị
```bash
docker compose -f app/docker-compose.yml ps
```

## Test 1 — Tải file Markdown (quan trọng nhất)
1. http://localhost:3000 → mở một note bất kỳ (vd "Sprint Planning - Q2 Goals").
2. Ở thanh "Hành động nhanh", bấm **"Tải file Markdown (.md)"**.
3. ✅ **ĐẠT:** trình duyệt tải file tên dạng `meeting-sprint-planning-q2-goals.md`.
4. Mở file, kiểm nội dung:
   - Có khối frontmatter `---` đầu file với `title:`, `date:` (định dạng `YYYY-MM-DD` theo JST), `tags: [...]`.
   - Có `# <tiêu đề>`, dòng `**Ngày họp:**`, `**Thời gian đọc:**`, và toàn bộ body.

## Test 2 — Slug bỏ dấu tiếng Việt
1. Tạo note tiêu đề có dấu rồi mở nó:
```bash
curl -s -X POST http://localhost:4000/api/meetings \
  -H 'Content-Type: application/json' \
  -d '{"title":"Cuộc họp Đánh giá Quý","body":"nội dung #acme","meetingDate":"2026-06-04T10:00:00+09:00"}' | jq .id
```
2. Mở note đó → "Tải file Markdown (.md)".
3. ✅ **ĐẠT:** tên file không dấu, kiểu `meeting-cuoc-hop-danh-gia-quy.md`. Frontmatter `tags:` có `#acme`.

## Test 3 — Sao chép ghi chú
1. Ở trang detail, bấm **"Sao chép ghi chú"**.
2. ✅ **ĐẠT:** nút hiện "Đã sao chép!" ~2 giây. Dán (Cmd+V) vào đâu đó → có `# tiêu đề`, dòng "Ngày họp:", và body.
> Lưu ý: clipboard cần ngữ cảnh bảo mật. `localhost` thường OK; nếu trình duyệt chặn thì thử lại trên http://localhost:3000 (không phải IP).

## Dọn dẹp
```bash
curl -s -X DELETE http://localhost:4000/api/meetings/<ID> -o /dev/null -w "%{http_code}\n"   # 204
```

## Bảng kết luận
| Test | Kỳ vọng | Kết quả |
|---|---|---|
| 1 Tải .md | File tải về, có frontmatter + body | ☐ |
| 2 Slug bỏ dấu | Tên file không dấu | ☐ |
| 3 Sao chép | "Đã sao chép!" + dán ra đúng nội dung | ☐ |
