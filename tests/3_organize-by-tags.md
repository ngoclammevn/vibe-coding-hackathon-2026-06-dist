# Test — Story #3: Tổ chức meeting notes theo tag (project / customer)

> Cập nhật theo code thật sau khi làm #3 ĐẦY ĐỦ (persisted tags, mô hình `String[]`). Verify trên trình duyệt + curl.

## Tóm tắt vấn đề
Người dùng muốn gắn tag (theo dự án/khách hàng), lọc danh sách theo tag, và chia sẻ link đã lọc.

## Code thật làm gì
- **Schema** `app/api/prisma/schema.prisma`: `tags String[] @default([])` (đã `prisma db push`).
- **Type** `app/web/lib/types.ts`: `tags: string[]`.
- **API** `app/api/src/routes/meetings.ts`:
  - `GET /?tag=Acme` lọc bằng `tags: { has: tag }`. Kết hợp `?q=` → **AND**.
  - `POST`/`PUT` nhận `tags: string[]`, chuẩn hoá: trim, bỏ rỗng, bỏ trùng (case-insensitive, giữ casing lần đầu). PUT chỉ đụng tags khi field được gửi.
- **lib** `app/web/lib/api.ts`: `fetchMeetings({ q?, tag? })`; `createMeeting`/`updateMeeting` nhận `tags`.
- **utils** `app/web/lib/utils.ts`: `getMeetingTags(meeting)` → ưu tiên `meeting.tags` (persisted), **fallback** `extractTags` (hashtag/keyword) cho note chưa có tag.
- **UI tạo/sửa**: component mới `app/web/components/TagInput.tsx` — chip input (Enter/comma thêm, × xóa, Backspace xóa chip cuối). Trang `new`/`edit` gửi `tags` khi lưu; `edit` nạp `m.tags` sẵn.
- **List** `app/web/app/page.tsx`: nguồn tag dùng `getMeetingTags`; `selectedTag` khởi tạo từ `?tag=` và đồng bộ vào URL (cùng cơ chế `?q=`). Reload/chia sẻ link giữ filter.
- **Detail**: hiển thị tag (persisted, fallback derived).
- **Seed**: 12 note seed **không có tag** (`tags: []`) — đúng quyết định đã chốt.

## Chuẩn bị
```bash
docker compose -f app/docker-compose.yml ps
# Tạo 3 note có tag qua API:
A=$(curl -s -X POST http://localhost:4000/api/meetings -H 'Content-Type: application/json' \
  -d '{"title":"TEST Acme Kickoff","body":"x","meetingDate":"2026-06-04T10:00:00+09:00","tags":["Acme","kickoff"]}' | jq -r .id)
B=$(curl -s -X POST http://localhost:4000/api/meetings -H 'Content-Type: application/json' \
  -d '{"title":"TEST BizCo Sync","body":"x","meetingDate":"2026-06-03T10:00:00+09:00","tags":["BizCo"]}' | jq -r .id)
C=$(curl -s -X POST http://localhost:4000/api/meetings -H 'Content-Type: application/json' \
  -d '{"title":"TEST Acme Retro","body":"x","meetingDate":"2026-06-02T10:00:00+09:00","tags":["Acme","retrospective","  Acme  ",""]}' | jq -r .id)
echo "A=$A B=$B C=$C"
```

## Test 1 — Lưu tag + chuẩn hoá (acceptance: tag persist)
```bash
curl -s http://localhost:4000/api/meetings/$C | jq .tags
```
- ✅ **ĐẠT:** trả `["Acme","retrospective"]` — đã trim/bỏ rỗng/bỏ trùng ("  Acme  " và "" bị loại).

## Test 2 — Lọc theo tag qua API (quan trọng nhất)
```bash
curl -s 'http://localhost:4000/api/meetings?tag=Acme'  | jq 'length'      # kỳ vọng 2 (A, C)
curl -s 'http://localhost:4000/api/meetings?tag=BizCo' | jq 'length'      # kỳ vọng 1 (B)
curl -s 'http://localhost:4000/api/meetings?tag=Acme&q=retro' | jq '[.[].title]'  # kỳ vọng chỉ "TEST Acme Retro" (AND)
```
- ✅ **ĐẠT:** đúng số lượng; kết hợp `?tag=` + `?q=` cho AND.

## Test 3 — Sửa tag rồi persist (acceptance: edit + save)
```bash
curl -s -X PUT http://localhost:4000/api/meetings/$B -H 'Content-Type: application/json' \
  -d '{"title":"TEST BizCo Sync","body":"x","meetingDate":"2026-06-03T10:00:00+09:00","tags":["BizCo","Q2 planning"]}' > /dev/null
curl -s http://localhost:4000/api/meetings/$B | jq .tags                  # ["BizCo","Q2 planning"]
curl -s 'http://localhost:4000/api/meetings?tag=Q2%20planning' | jq 'length'   # 1
```
- ✅ **ĐẠT:** tag mới được lưu và lọc được.

## Test 4 — UI tạo note có tag
1. http://localhost:3000 → "Tạo cuộc họp mới".
2. Ở ô nhập tag (chip input): gõ `Acme` Enter, gõ `kickoff` Enter, thử `×` xóa một chip, Backspace xóa chip cuối.
3. Lưu → về list. ✅ Card mới hiện đúng các chip tag đã nhập.

## Test 5 — UI sửa tag
1. Mở một note có tag → "Sửa". ✅ Ô tag đã nạp sẵn các tag hiện có.
2. Thêm/xóa tag, lưu → trang detail phản ánh tag mới.

## Test 6 — Lọc tag trên list + đồng bộ URL (acceptance: shareable filter)
1. http://localhost:3000 → bấm chip **`#Acme`** ở khu "Lọc theo thẻ".
2. ✅ Danh sách chỉ còn note có Acme; thanh địa chỉ đổi thành `.../?tag=Acme`.
3. **Reload** (F5) → ✅ filter vẫn giữ (chip Acme active, list đã lọc).
4. Mở tab mới http://localhost:3000/?tag=Acme → ✅ list đã lọc sẵn.
5. Bấm "Tất cả" → bỏ filter, URL bỏ `?tag=`.

## Test 7 — Note seed không có tag (fallback derived vẫn chạy)
- Các note seed (`tags: []`) vẫn hiện chip tag **suy ra** (planning/customer/...) nhờ fallback `getMeetingTags` → không mất tính năng cũ.

## Giới hạn đã biết (kỳ vọng = ĐÚNG NHƯ VẬY)
- Server `?tag=` là **exact-match có phân biệt hoa/thường** (`?tag=acme` ≠ tag `Acme`). UI luôn dùng đúng casing nên không gặp; chỉ lộ nếu gõ tay URL sai hoa/thường. Spec-3 coi chuẩn hoá nghiêm ngặt là tùy chọn → chấp nhận.

## Dọn dẹp
```bash
for id in $A $B $C; do curl -s -X DELETE http://localhost:4000/api/meetings/$id -o /dev/null -w "%{http_code}\n"; done   # 204 x3
```

## Bảng kết luận
| Test | Kỳ vọng | Kết quả |
|---|---|---|
| 1 Lưu + chuẩn hoá tag | C → ["Acme","retrospective"] | ☐ |
| 2 Lọc API ?tag= / AND ?q= | Acme=2, BizCo=1, AND=1 | ☐ |
| 3 Sửa tag persist | PUT đổi tag, lọc được | ☐ |
| 4 UI tạo có tag | Chip input hoạt động, card hiện tag | ☐ |
| 5 UI sửa tag | Nạp sẵn, sửa, lưu | ☐ |
| 6 Lọc list + URL ?tag= | Lọc đúng; reload/link giữ filter | ☐ |
| 7 Seed fallback derived | Note seed vẫn có tag suy ra | ☐ |
