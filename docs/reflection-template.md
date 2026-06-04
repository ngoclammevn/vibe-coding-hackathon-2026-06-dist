# Reflection Template (5 minutes)

> Languages: **English** | [日本語](reflection-template.ja.md) | [Tiếng Việt](reflection-template.vi.md)

After the hackathon, spend 5 minutes filling this out.
**Append it to the end of your PR description as a required submission item** (see "How to submit this" below). If you couldn't open a PR, Slack DM is the fallback channel.

You do not need to be exhaustive. **Be specific about what you remember**: that is what feeds the organization-level analysis.

---

## 1. Task order and timing

List the tasks you actually worked on, in order. Include "skipped" and "interrupted" as well.

| Order | Task # | Approx. time spent | Status (done / partial / not attempted) |
|---|---|---|---|
| 1 | #1 Ngày lệch (UTC→JST) | rẻ, 1 hàm | Xong |
| 2 | #2 Xác nhận khi xóa | nhanh | Xong (dùng modal thay `window.confirm()`) |
| 3 | #6 Tiêu đề dài vỡ layout | nhanh, thuần CSS | Xong (card grid + `line-clamp-2`) |
| 4 | #4 Tìm kiếm trong body | vừa | Xong (lọc title+body, đồng bộ URL `?q=`) |
| 5 | #3 Tags | đắt nhất | Xong đầy đủ (persisted `String[]` + API `?tag=` + UI + URL) |
| 6 | #5 Export Markdown | vừa | Xong (tải `.md` + copy clipboard) |

> _Ghi chú: thời gian là tương đối (phiên này không tính giờ thật). Nếu nhớ con số cụ thể, hãy thay lại._

## 2. AI delegation vs. your own judgement

**Where you delegated** (2–3 concrete examples):

- Để `story-analyst` (sub-agent tự viết) đọc toàn bộ 6 user story + spec và xếp ưu tiên theo impact/cost — tôi dùng kết quả đó làm điểm bắt đầu thay vì tự đọc từng story.
- Để `story-implementer` tìm nguyên nhân gốc bug #1 và viết code: nó xác định `formatDate` dùng `toISOString()` ép về UTC nên họp sáng sớm JST tụt 1 ngày, rồi tự sửa bằng `Intl.DateTimeFormat({ timeZone: 'Asia/Tokyo' })`.
- Để AI viết toàn bộ tầng tags #3 (schema `String[]` + Prisma `tags: { has }` + chip-input `TagInput` + đồng bộ URL `?tag=`) — tôi không phải nhớ cú pháp Prisma array.

**Where you decided yourself** (2–3 concrete examples):

- Các đánh đổi sản phẩm: ngày render **JST cố định** (không theo timezone browser), xác nhận xóa, search **không highlight**, tags dùng **`String[]`** thay vì bảng Tag riêng. AI nêu lựa chọn + trade-off, tôi chốt.
- Thứ tự xử lý: làm phần rẻ/chắc-tay (#1/#2/#6) trước, rồi #4 (impact cao), để #3 (đắt nhất) sau cùng.
- Quyết định **nâng #3 từ "tag suy ra" lên "tag lưu DB đầy đủ"** sau khi nhận ra cách derived chưa đạt acceptance của spec-3 (thêm/xóa tag rồi lưu).

## 3. Sticking points

Where you got stuck and how you got out:

- **Báo cáo của AI không khớp code thật:** một agent báo đã làm search bằng `fetchMeetings(q)` + debounce gọi API, nhưng code thật trong repo lại là **lọc client-side** (`useMemo`). Phát hiện khi tự đọc lại file thay vì tin báo cáo → từ đó luôn tự verify bằng đọc code/curl.
- **Hai luồng công việc chồng nhau:** có một commit (`74a1970`) viết lại toàn bộ frontend và tự giải quyết các story, ghi đè phần lớn việc các agent của tôi làm. Phải dừng lại, đối chiếu code thật vs spec, rồi chọn commit đó làm nền và bổ sung chỗ thiếu (#3 persisted, #4 đồng bộ URL).
- **`next lint` hỏng** trong repo (deprecated, rơi vào prompt tương tác) → không có lệnh lint chạy được; verify dựa trên TypeScript + thủ công. Đã ghi chú trong `CLAUDE.md`.
- **`gh` chọn nhầm tài khoản** khi mở PR (`hoangngoclam` thay vì owner fork `ngoclammevn`) → lỗi "must be a collaborator"; xử lý bằng `gh auth switch`.

> _Bổ sung theo cảm nhận thật: AI giúp ích hay làm rối ở những chỗ này?_

## 4. What you would change

If you ran the same 1.5 hours again:

- What would you do first?
  - _Gợi ý từ phiên này:_ thống nhất **một nguồn sự thật về trạng thái repo ngay từ đầu** (tránh hai luồng công việc/commit chồng nhau), và yêu cầu agent luôn verify bằng đọc code/curl thay vì tin báo cáo của chính nó.
- Where did you spend too much time / make a decision too slowly?
  - _Gợi ý:_ thời gian phải dừng để đối chiếu code thật vs báo cáo agent (do báo cáo lệch). Cân nhắc verify sớm hơn sau mỗi story.

> _Đây là phần của bạn — viết lại theo điều bạn thực sự nghĩ._

## 5. Tool feedback

For each tool you used, jot down what worked and what did not.

### Tool A: Claude Code (Opus 4.8)

- What worked:
  - _Gợi ý:_ tự viết được **sub-agent chuyên trách** (analyst/implementer/verifier) khớp workflow của bài; agent tự đọc code, sửa, verify bằng curl/psql; tự dừng xin xác nhận trước bước rủi ro (đổi schema, push/PR).
- What didn't:
  - _Gợi ý:_ có lúc **báo cáo không khớp code thật** → buộc phải tự kiểm; thao tác git/commit đôi lúc xảy ra ngoài tầm quan sát, khó theo dõi trạng thái nhánh.
- "Without this, I would have spent N more minutes": _bạn tự ước lượng_ (gợi ý: phần tags #3 — schema + API + UI + URL — nếu tự viết tay sẽ tốn đáng kể).

### Other tools (if any)

- _Điền nếu có dùng thêm; phiên này chỉ dùng Claude Code._

> _Toàn bộ mục này là cảm nhận của bạn — thay các gợi ý bằng đánh giá thật._

## 6. Your own tier self-assessment (optional)

Looking at your own work today through the **vibe coding hierarchy** lens, which tier do you think it falls into? Pick one and add a one-line reason. **Self-honesty matters more than choosing high** — the grading AI observes the gap between judged tier and self-assessed tier as a metacognition signal.

- [ ] **T0 — Instinctive**: I mostly went on intuition with what the AI gave me.
- [ ] **T1 — Reactive**: I worked from error messages and "it didn't run, try again."
- [ ] **T2 — Iterative**: I drove a spec → implement → verify loop deliberately.
- [ ] **T3 — Orchestrative**: I combined multiple AI / tools / contexts and held the priority calls.

> _Bạn tự tick — đừng để tôi chọn thay. Quan sát khách quan để tham khảo: phiên này dùng nhiều sub-agent chuyên trách + CLAUDE.md, chạy vòng lặp spec→implement→verify, và bạn tự quyết các đánh đổi/ưu tiên (nghiêng T2–T3). Hãy trung thực với phần bạn thực sự tự làm vs phần AI làm hộ._

One-line reason:

> 

## 7. Free-form (optional)

Anything for the organizers — was the difficulty calibrated right, was the volume of tasks reasonable, are the evaluation axes meaningful, etc.

---

## How to submit this

Append this filled-out template **to the end of your PR description as a required submission item**. The PR is the primary data source for the org-level analysis, and reflection captures information that cannot be inferred from code (tool perception, where you delegated vs decided, where you got stuck), so it is required.

**Write in your native language (Japanese / English / Tiếng Việt) — pick whichever you write fastest.** Don't aim for perfection; specificity within what you can recall matters more.

If you couldn't open a PR within the time limit, send the same content to the staff via Slack DM as a fallback.
