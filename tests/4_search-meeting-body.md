# Test — Story #4: Tìm kiếm trong nội dung (body) meeting notes

> Cập nhật theo code thật (commit nền `74a1970` + bản vá URL-sync). Verify trên trình duyệt.

## Tóm tắt vấn đề
Trước đây chỉ có danh sách theo thời gian, không tìm được theo từ khóa trong body.

## Code thật làm gì (khác giả định ban đầu)
- File: `app/web/app/page.tsx`.
- Search là **client-side**: trang load toàn bộ meetings một lần (`fetchMeetings()`), rồi lọc bằng `useMemo` theo `searchTerm` — khớp nếu **title HOẶC body** chứa từ khóa, **case-insensitive** (`toLowerCase().includes()`).
  - ⚠️ Lưu ý: KHÔNG gọi API `?q=` cho mỗi lần gõ (API vẫn hỗ trợ `?q=` nhưng UI không dùng). Lọc nằm hết ở client.
- **Đồng bộ URL:** ô search ↔ querystring `?q=...` (dùng `useSearchParams` + `router.replace`). Reload / mở link `?q=acme` → ô search điền sẵn và list đã lọc. Khớp acceptance "preserve search state on reload" của spec-4. ✅
- Empty state khi không khớp: "Không tìm thấy ghi chú cuộc họp nào" + nút "Xóa bộ lọc".
- Có nút **×** trong ô search để xóa nhanh.

## Chuẩn bị
```bash
docker compose -f app/docker-compose.yml ps
```

## Test 1 — Khớp trong BODY (quan trọng nhất)
1. http://localhost:3000 → gõ `sprint` vào ô search.
2. ✅ **ĐẠT:** kết quả có cả note khớp nhờ **body**, ví dụ **"Customer Feedback Discussion"** (body chứa "next sprint", title không có "sprint").
- ❌ **HỎNG:** chỉ ra note có "sprint" trong title.

## Test 2 — Case-insensitive
- Gõ `ACME` rồi `acme` (nếu seed không có "acme", thử `SPRINT` vs `sprint`).
- ✅ **ĐẠT:** số kết quả như nhau bất kể hoa/thường.

## Test 3 — Rỗng trả toàn bộ + nút xóa
- Xóa hết chữ (hoặc bấm nút **×**). ✅ **ĐẠT:** hiện lại toàn bộ note; URL về `/` (không còn `?q=`).

## Test 4 — Không khớp → empty state
- Gõ `zzzznotfound`. ✅ **ĐẠT:** hiện "Không tìm thấy ghi chú cuộc họp nào" + nút "Xóa bộ lọc". Bấm nút → về danh sách đầy đủ.

## Test 5 — Đồng bộ URL + giữ trạng thái khi reload (acceptance spec-4)
1. Gõ `planning` → quan sát thanh địa chỉ đổi thành `.../?q=planning`.
2. **Reload** trang (F5).
3. ✅ **ĐẠT:** ô search vẫn điền sẵn "planning" và danh sách đã lọc sẵn.
4. Mở trực tiếp http://localhost:3000/?q=sprint trong tab mới → list đã lọc theo "sprint".

## Bảng kết luận
| Test | Kỳ vọng | Kết quả |
|---|---|---|
| 1 Khớp trong body | "Customer Feedback Discussion" xuất hiện với "sprint" | ☐ |
| 2 Case-insensitive | Hoa/thường ra như nhau | ☐ |
| 3 Rỗng / nút × | Trả toàn bộ, URL về `/` | ☐ |
| 4 Không khớp | Empty state + nút xóa bộ lọc | ☐ |
| 5 URL sync + reload | `?q=` đổi theo; reload giữ trạng thái | ☐ |
