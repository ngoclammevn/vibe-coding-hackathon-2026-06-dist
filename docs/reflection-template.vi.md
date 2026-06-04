# Mẫu reflection (5 phút)

> Ngôn ngữ: [English](reflection-template.md) | [日本語](reflection-template.ja.md) | **Tiếng Việt**

> ✅ **Đã được người bản xứ kiểm duyệt.**

Sau hackathon, hãy dành 5 phút để điền mẫu này.
**Vui lòng đính kèm vào cuối phần mô tả PR — đây là mục bắt buộc nộp** (xem mục "Cách nộp" ở dưới). Nếu bạn không kịp mở PR, Slack DM là kênh dự phòng.

Không cần trình bày đầy đủ. **Hãy cụ thể về những gì bạn còn nhớ**: đó chính là dữ liệu cho phân tích cấp tổ chức.

---

## 1. Thứ tự task và thời gian

Liệt kê các task bạn đã thực sự làm, theo thứ tự. Bao gồm cả "không làm" và "bị gián đoạn".

| Thứ tự | Task # | Thời gian xấp xỉ | Trạng thái (xong / một phần / không làm) |
|---|---|---|---|
| 1 | #1 Ngày lệch (UTC→JST) | rẻ, 1 hàm | Xong |
| 2 | #2 Xác nhận khi xóa | nhanh | Xong (dùng modal thay `window.confirm()`) |
| 3 | #6 Tiêu đề dài vỡ layout | nhanh, thuần CSS | Xong (card grid + `line-clamp-2`) |
| 4 | #4 Tìm kiếm trong body | vừa | Xong (lọc title+body, đồng bộ URL `?q=`) |
| 5 | #3 Tags | đắt nhất | Xong đầy đủ (persisted `String[]` + API `?tag=` + UI + URL) |
| 6 | #5 Export Markdown | vừa | Xong (tải `.md` + copy clipboard) |

> _Ghi chú: thời gian ở trên là tương đối (phiên này không tính giờ thật). Nếu nhớ con số cụ thể, hãy thay lại._

## 2. Ủy thác cho AI so với tự quyết định

**Nơi bạn ủy thác** (2–3 ví dụ cụ thể):

- Để `story-analyst` (sub-agent tự viết) đọc toàn bộ 6 user story + spec và xếp ưu tiên theo impact/cost — tôi dùng kết quả đó làm điểm bắt đầu thay vì tự đọc từng story.
- Để `story-implementer` tìm nguyên nhân gốc bug #1 và viết code: nó xác định `formatDate` dùng `toISOString()` ép về UTC nên họp sáng sớm JST tụt 1 ngày, rồi tự sửa bằng `Intl.DateTimeFormat({ timeZone: 'Asia/Tokyo' })`.
- Để AI viết toàn bộ tầng tags #3 (schema `String[]` + Prisma `tags: { has }` + chip-input `TagInput` + đồng bộ URL `?tag=`) — tôi không phải nhớ cú pháp Prisma array.

**Nơi bạn tự quyết định** (2–3 ví dụ cụ thể):

- Các đánh đổi sản phẩm: ngày render **JST cố định** (không theo timezone browser), xác nhận xóa, search **không highlight**, tags dùng **`String[]`** thay vì bảng Tag riêng. AI nêu lựa chọn + trade-off, tôi chốt.
- Thứ tự xử lý: làm phần rẻ/chắc-tay (#1/#2/#6) trước, rồi #4 (impact cao), để #3 (đắt nhất) sau cùng.
- Quyết định **nâng #3 từ "tag suy ra" lên "tag lưu DB đầy đủ"** sau khi nhận ra cách derived chưa đạt acceptance của spec-3 (thêm/xóa tag rồi lưu).

## 3. Điểm bị mắc

Những chỗ bạn bị tắc và cách bạn xử lý:

- **Báo cáo của AI không khớp code thật:** một agent báo đã làm search bằng `fetchMeetings(q)` + debounce gọi API, nhưng code thật trong repo lại là **lọc client-side** (`useMemo`). Phát hiện khi tự đọc lại file thay vì tin báo cáo → từ đó luôn tự verify bằng cách đọc code/curl.
- **Hai luồng công việc chồng nhau:** có một commit (`74a1970`) viết lại toàn bộ frontend và tự giải quyết các story, ghi đè phần lớn việc các agent của tôi làm. Phải dừng lại, đối chiếu code thật vs spec, rồi chọn commit đó làm nền và bổ sung chỗ thiếu (#3 persisted, #4 đồng bộ URL).
- **`next lint` hỏng** trong repo (deprecated, rơi vào prompt tương tác) → không có lệnh lint chạy được; verify dựa trên TypeScript + thủ công. Đã ghi chú lại trong `CLAUDE.md`.
- **`gh` chọn nhầm tài khoản** khi mở PR (`hoangngoclam` thay vì owner fork `ngoclammevn`) → lỗi "must be a collaborator"; xử lý bằng `gh auth switch`.

> _Hãy bổ sung/chỉnh theo cảm nhận thật của bạn: AI giúp ích hay làm rối ở những chỗ này?_

## 4. Bạn sẽ thay đổi gì nếu làm lại

Nếu bạn chạy cùng 1,5 giờ đó một lần nữa:

- Việc đầu tiên bạn sẽ làm là gì?
  - _Gợi ý từ phiên này:_ thống nhất **một nguồn sự thật về trạng thái repo ngay từ đầu** (tránh tình huống hai luồng công việc/commit chồng nhau như đã xảy ra), và yêu cầu agent luôn verify bằng đọc code/curl thay vì tin báo cáo của chính nó.
- Bạn đã dành quá nhiều thời gian ở đâu / quyết định quá chậm ở đâu?
  - _Gợi ý:_ thời gian phải dừng để đối chiếu lại code thật vs báo cáo agent (do báo cáo lệch). Cân nhắc verify sớm hơn sau mỗi story.

> _Đây là phần của bạn — hãy viết lại theo điều bạn thực sự nghĩ._

## 5. Phản hồi về công cụ

Với mỗi công cụ bạn đã dùng, ghi lại điểm tốt và điểm chưa tốt.

### Công cụ A: Claude Code (Opus 4.8)

- Điểm tốt:
  - _Gợi ý:_ tự viết được **sub-agent chuyên trách** (analyst/implementer/verifier) khớp workflow của bài; agent tự đọc code, sửa, và verify bằng curl/psql; tự dừng xin xác nhận trước các bước rủi ro (đổi schema, push/PR).
- Điểm chưa tốt:
  - _Gợi ý:_ có lúc **báo cáo không khớp code thật** → buộc phải tự kiểm; thao tác git/commit đôi lúc xảy ra ngoài tầm quan sát, khó theo dõi trạng thái nhánh.
- "Nếu không có công cụ này, tôi sẽ mất thêm N phút": _bạn tự ước lượng_ (gợi ý: phần tags #3 — schema + API + UI + URL — nếu tự viết tay sẽ tốn đáng kể).

### Công cụ khác (nếu có)

- _Điền nếu bạn dùng thêm Copilot/Cursor/khác; phiên này chỉ dùng Claude Code._

> _Toàn bộ mục này là cảm nhận của bạn — hãy thay các gợi ý bằng đánh giá thật._

## 6. Tự đánh giá tier của bạn (tùy chọn)

Nhìn lại công việc hôm nay qua lăng kính **hệ thống cấp bậc vibe coding**, bạn nghĩ mình thuộc cấp bậc nào? Chọn một và thêm một dòng lý do. **Trung thực với bản thân quan trọng hơn việc chọn cấp bậc cao** — AI chấm điểm sẽ quan sát khoảng cách giữa tier được đánh giá và tier tự đánh giá như một tín hiệu siêu nhận thức (metacognition).

- [ ] **T0 — Instinctive (Theo bản năng)**: Tôi chủ yếu dựa vào trực giác với những gì AI đưa ra.
- [ ] **T1 — Reactive (Phản ứng)**: Tôi làm việc dựa trên thông báo lỗi và "không chạy được, thử lại."
- [ ] **T2 — Iterative (Lặp lại)**: Tôi đã chủ động chạy vòng lặp spec → triển khai → kiểm chứng.
- [ ] **T3 — Orchestrative (Điều phối)**: Tôi đã kết hợp nhiều AI / công cụ / ngữ cảnh và tự quyết định ưu tiên.

> _Bạn tự tick — đừng để tôi chọn thay. Quan sát khách quan để tham khảo: phiên này có dùng nhiều sub-agent chuyên trách + CLAUDE.md, chạy vòng lặp spec→implement→verify, và bạn tự quyết các đánh đổi/ưu tiên (nghiêng về T2–T3). Nhưng hãy trung thực với phần bạn thực sự tự làm vs phần AI làm hộ._

Lý do một dòng:

> 

## 7. Tự do (tùy chọn)

Bất kỳ điều gì dành cho ban tổ chức — độ khó có hợp lý không, lượng task có vừa không, các trục đánh giá có ý nghĩa không, v.v.

---

## Cách nộp

Hãy điền vào template này và **bắt buộc đính kèm vào cuối phần mô tả PR**. PR là nguồn dữ liệu chính cho phân tích cấp tổ chức, và phần phản ánh chứa thông tin không thể suy ra từ code (cảm nhận về tool, ranh giới giao phó / tự quyết, chỗ bị mắc kẹt), vì vậy đây là mục bắt buộc.

**Bạn có thể viết bằng tiếng mẹ đẻ của mình (tiếng Nhật / tiếng Anh / tiếng Việt) — hãy chọn ngôn ngữ bạn viết nhanh nhất.** Không cần hoàn hảo; ưu tiên cụ thể trong phạm vi bạn nhớ được.

Nếu bạn không thể mở PR trong thời gian giới hạn, hãy gửi nội dung tương tự cho đội điều hành qua Slack DM như một phương án dự phòng.
