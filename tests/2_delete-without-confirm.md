# Test — Story #2: Nút Delete xóa note không hỏi xác nhận

> Cập nhật theo code thật (commit nền `74a1970`). Verify thủ công.

## Tóm tắt vấn đề
Trên trang detail, nút **Xóa** nằm sát nút **Sửa**. Trước đây bấm là xóa ngay, không hỏi, không khôi phục được.

## Code thật làm gì (khác giả định ban đầu)
- File: `app/web/app/meetings/[id]/page.tsx` + component `app/web/components/ConfirmationModal.tsx`.
- **Không** dùng `window.confirm()` — dùng **modal tùy biến** (`ConfirmationModal`):
  - Bấm "Xóa" → mở modal "Xóa ghi chú cuộc họp?" với nội dung cảnh báo "không thể hoàn tác".
  - Nút **"Có, xóa ngay"** (đỏ) và **"Không, giữ lại"**.
  - Khi đang xóa hiện "Đang xóa...".
  - Đóng modal được bằng: bấm "Không, giữ lại", bấm nền mờ (backdrop), hoặc phím **Escape**.
- Verify acceptance spec #2: có bước xác nhận trước khi xóa. ✅ (vượt mức — modal tốt hơn confirm).

## Chuẩn bị
```bash
docker compose -f app/docker-compose.yml ps          # cả 3 service Up
# Tạo note để test xóa (khỏi phá seed):
curl -s -X POST http://localhost:4000/api/meetings \
  -H 'Content-Type: application/json' \
  -d '{"title":"TEST delete-confirm","body":"note de test","meetingDate":"2026-06-04T10:00:00+09:00"}' | jq .id
```

## Test 1 — Hủy / đóng modal thì KHÔNG xóa (quan trọng nhất)
1. http://localhost:3000 → mở note "TEST delete-confirm".
2. Bấm **Xóa**. ✅ Modal hiện ra với tiêu đề "Xóa ghi chú cuộc họp?" và tên note trong nội dung.
3. Thử cả 3 cách đóng (mỗi lần mở lại modal để thử): bấm **"Không, giữ lại"**, bấm **nền mờ**, nhấn **Escape**.
4. ✅ **ĐẠT:** sau mỗi lần, vẫn ở trang detail, note chưa bị xóa. Kiểm chứng:
```bash
curl -s http://localhost:4000/api/meetings/<ID> | jq .title    # vẫn "TEST delete-confirm"
```

## Test 2 — Xác nhận thì xóa và về list
1. Bấm **Xóa** → trên modal bấm **"Có, xóa ngay"**.
2. ✅ **ĐẠT:** nút đổi "Đang xóa...", note bị xóa, chuyển về `/`. Kiểm chứng:
```bash
curl -s http://localhost:4000/api/meetings/<ID> -o /dev/null -w "%{http_code}\n"   # 404
```

## Test 3 — Không hồi quy: nút Sửa
- Nút **Sửa** (cạnh Xóa) vẫn vào được trang edit, không bật modal.

## Dọn dẹp (nếu chưa xóa ở Test 2)
```bash
curl -s -X DELETE http://localhost:4000/api/meetings/<ID> -o /dev/null -w "%{http_code}\n"   # 204
```

## Bảng kết luận
| Test | Kỳ vọng | Kết quả |
|---|---|---|
| 1 Hủy/backdrop/Escape | Modal hiện; note KHÔNG bị xóa | ☐ |
| 2 "Có, xóa ngay" | Xóa + về list; API 404 | ☐ |
| 3 Sửa không hồi quy | Vào trang edit bình thường | ☐ |
