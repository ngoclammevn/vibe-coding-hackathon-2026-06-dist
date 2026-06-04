# Test — Story #6: Tiêu đề dài làm vỡ layout list view

> Cập nhật theo code thật (commit nền `74a1970`). Verify chủ yếu bằng mắt trên trình duyệt.

## Tóm tắt vấn đề
List view trước đây để tiêu đề dài đẩy lệch cả layout, kể cả cột ngày bên phải.

## Code thật làm gì (khác giả định ban đầu)
- File: `app/web/app/page.tsx`. List view giờ là **lưới card (grid)**, mỗi note là một card, không còn là hàng flex title-trái/ngày-phải.
- Tiêu đề card dùng **`line-clamp-2`** (giới hạn 2 dòng, dư thì cắt + `…`) thay vì truncate 1 dòng, kèm `title={m.title}` (tooltip hover).
- Body có `getSnippet` + `line-clamp-3`. Card có chiều cao ổn định nên tiêu đề dài không phá layout các card khác.
- Spec #6 cho phép cả `line-clamp-2` lẫn truncate — cách này hợp lệ. ✅

## Chuẩn bị
```bash
docker compose -f app/docker-compose.yml ps
```
Seed có sẵn title dài (113 ký tự): "Detailed Quarterly Business Review with Multiple Stakeholders Including Executive Leadership and Department Heads". Muốn cực dài (>130) thì tạo thêm:
```bash
curl -s -X POST http://localhost:4000/api/meetings \
  -H 'Content-Type: application/json' \
  -d '{"title":"TEST very long '"$(printf 'A%.0s' {1..150})"'","body":"x","meetingDate":"2026-06-04T10:00:00+09:00"}' | jq .id
```

## Test 1 — Tiêu đề dài không phá layout (quan trọng nhất)
1. http://localhost:3000 → tìm card tiêu đề dài.
2. ✅ **ĐẠT:**
   - Tiêu đề hiển thị tối đa **2 dòng**, dư bị cắt bằng `…`.
   - Card đó **không cao/rộng bất thường** so với các card khác; lưới không vỡ.
   - Toàn trang **không** có cuộn ngang.
- ❌ **HỎNG:** tiêu đề tràn, card méo, hoặc xuất hiện cuộn ngang.

## Test 2 — Xem full tiêu đề
- Hover lên tiêu đề card → tooltip hiện full. Hoặc click vào card → trang detail hiển thị **đầy đủ** tiêu đề (detail cho wrap tự do).

## Test 3 — Không hồi quy với tiêu đề ngắn
- Các card tiêu đề ngắn hiển thị bình thường, không bị cắt.

## Test 4 — Responsive
- Thu hẹp cửa sổ: lưới chuyển từ 2 cột (`md:grid-cols-2`) về 1 cột, tiêu đề vẫn clamp 2 dòng, không cuộn ngang.

## Dọn dẹp (nếu tạo note TEST)
```bash
curl -s -X DELETE http://localhost:4000/api/meetings/<ID> -o /dev/null -w "%{http_code}\n"   # 204
```

## Bảng kết luận
| Test | Kỳ vọng | Kết quả |
|---|---|---|
| 1 Tiêu đề dài | Clamp 2 dòng, lưới không vỡ, không cuộn ngang | ☐ |
| 2 Xem full | Tooltip hover / full ở detail | ☐ |
| 3 Tiêu đề ngắn | Bình thường, không hồi quy | ☐ |
| 4 Responsive | Co cột gọn gàng | ☐ |
