# Test — Story #1: Ngày họp hiển thị lệch 1 ngày

> Hướng dẫn để **bạn tự kiểm chứng** thay đổi đã làm cho user story #1. Không cần công cụ test tự động — app này verify thủ công.

## Tóm tắt vấn đề
Họp buổi sáng sớm theo giờ JST (07:00–09:00) bị hiển thị **tụt 1 ngày** ở cả list view và detail view. Dữ liệu trong DB vẫn đúng — lỗi nằm ở **đường hiển thị**.

**Nguyên nhân gốc:** `formatDate` trong `app/web/lib/api.ts` cũ dùng `new Date(iso).toISOString().slice(0, 10)`. `toISOString()` ép timestamp về UTC. Họp 08:00 JST được lưu là `23:00 UTC ngày hôm trước`, nên ngày bị tụt về hôm trước.

## Thay đổi đã làm
- File: `app/web/lib/api.ts`, hàm `formatDate` (dòng ~51).
- Cũ: `new Date(isoString).toISOString().slice(0, 10)`
- Mới: dùng `Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', ... })` → render cố định theo **JST (Asia/Tokyo)**, không theo timezone trình duyệt. Format đầu ra giữ nguyên `YYYY-MM-DD`.
- Phạm vi: chỉ 1 hàm. Cả list view (`app/web/app/page.tsx`) và detail view (`app/web/app/meetings/[id]/page.tsx`) dùng chung hàm này nên được sửa cùng lúc. **Không** đổi schema, **không** `db push`, **không** thêm dependency.

## Quyết định đánh đổi đã chốt
Ngày luôn render theo **JST cố định**, không theo múi giờ của người xem — vì đội Customer Success share màn hình cho khách ở nhiều múi giờ và cần ngày nhất quán đúng như lúc tạo họp.

---

## Chuẩn bị
App đang chạy qua Docker Compose (web :3000, api :4000, db :5433). Kiểm tra:
```bash
docker compose -f app/docker-compose.yml ps          # cả 3 service Up
curl -s http://localhost:4000/health                 # {"status":"ok"}
```
> Thay đổi là frontend code — Next.js hot-reload, **không cần restart hay db push**.

---

## Test 1 — Trường hợp gây bug (quan trọng nhất): họp sáng sớm JST

12 meeting seed sẵn vô tình có ngày UTC/JST trùng nhau, nên **nhìn list mặc định sẽ không thấy khác biệt**. Phải tự tạo một note giờ sáng sớm JST.

### 1a. Qua API (nhanh, chắc chắn)
```bash
# Tạo note họp 08:00 JST ngày 2026-06-01 (lưu trong DB là 2026-05-31T23:00:00Z)
curl -s -X POST http://localhost:4000/api/meetings \
  -H 'Content-Type: application/json' \
  -d '{"title":"TEST early-morning JST","body":"kiểm tra ngày","meetingDate":"2026-06-01T08:00:00+09:00"}' | jq

# Ghi lại "id" trả về, rồi xem DB lưu gì (phải là 2026-05-31 ... Z):
docker compose -f app/docker-compose.yml exec db \
  psql -U app meetings -c "SELECT title, \"meetingDate\" FROM \"Meeting\" WHERE title LIKE 'TEST%';"
```
- **Kỳ vọng:** DB lưu `2026-05-31 23:00:00` (UTC) — dữ liệu đúng.

### 1b. Xem hiển thị trên web
- Mở http://localhost:3000 → tìm **card** "TEST early-morning JST" (list view là lưới card).
- ✅ **ĐẠT:** ngày trên card là **`2026-06-01`** (đúng ngày họp theo JST).
- ❌ **HỎNG (bug cũ):** ngày hiển thị là `2026-05-31`.
- Click vào card → trang detail, dòng **"Ngày họp: 2026-06-01"** cũng phải đúng.

### 1c. Dọn dẹp
```bash
# Thay <ID> bằng id ở bước 1a
curl -s -X DELETE http://localhost:4000/api/meetings/<ID> -o /dev/null -w "%{http_code}\n"   # 204
```

---

## Test 2 — Không phụ thuộc timezone trình duyệt
- Mục tiêu: chứng minh ngày render theo JST dù máy/trình duyệt ở múi giờ khác.
- Cách đơn giản trên trình duyệt: mở DevTools → tab **Sensors** (Chrome: More tools → Sensors) → đổi **Location/timezone** sang ví dụ `America/New_York`, reload trang.
  - ✅ **ĐẠT:** ngày của note ở Test 1 vẫn là `2026-06-01`, không đổi.
- (Tùy chọn) kiểm logic thuần không cần app — chạy trong container web:
```bash
docker compose -f app/docker-compose.yml exec -e TZ=America/New_York web \
  node -e "console.log(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date('2026-06-01T08:00:00+09:00')))"
# Kỳ vọng in ra: 2026-06-01
```

---

## Test 3 — Không hồi quy: các note hiện có vẫn đúng
- Mở http://localhost:3000, đối chiếu vài note seed với DB:
```bash
docker compose -f app/docker-compose.yml exec db \
  psql -U app meetings -c "SELECT title, \"meetingDate\" FROM \"Meeting\" ORDER BY \"meetingDate\" DESC LIMIT 5;"
```
- ✅ **ĐẠT:** ngày trên list khớp ngày (theo JST) của `meetingDate` trong DB. Vd `2026-04-15T10:00:00+09:00` → hiển thị `2026-04-15`.
- Format vẫn là `YYYY-MM-DD` như trước (không vỡ giao diện).

---

## Test 4 — Biên (tùy chọn)
- Họp đúng **00:00 JST** (`2026-06-01T00:00:00+09:00`, = `2026-05-31T15:00:00Z`): kỳ vọng hiển thị `2026-06-01`.
- Họp **23:59 JST** (`2026-06-01T23:59:00+09:00`): kỳ vọng vẫn `2026-06-01`.

---

## Bảng kết luận
| Test | Kỳ vọng | Kết quả |
|---|---|---|
| 1 Họp sáng sớm JST (list + detail) | `2026-06-01` | ☐ |
| 2 Đổi timezone trình duyệt | Không đổi (`2026-06-01`) | ☐ |
| 3 Note seed không hồi quy | Ngày khớp DB theo JST | ☐ |
| 4 Biên 00:00 / 23:59 JST | Đúng ngày | ☐ |

> Nếu có ô nào ❌, ghi lại triệu chứng và báo lại để sửa trước khi sang story khác.
