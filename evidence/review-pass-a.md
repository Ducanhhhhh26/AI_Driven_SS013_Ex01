# Kết quả Review — Lượt A (cùng hội thoại lập trình)

- **Commit được review**: `31f822241a088d7e0943b0759a4148438cd6f2e6` (`31f8222`)
- **Thời gian bắt đầu**: `2026-12-30 10:24:59+07:00`
- **Thời gian kết thúc**: `2026-12-30 10:25:52+07:00`
- **Tổng thời gian**: **53 giây**
- **Sửa file trong quá trình review**: Không (đã xác nhận bằng `git status`)

---

## Tóm tắt kết quả agent Lượt A trả về

1. **Phát hiện 1 (Trung bình)** — Thiếu kiểm thử tự động cho tính năng lọc phòng theo sức chứa (`tests/booking.api.test.js`, `tests/safety.api.test.js`).
   - Tự kiểm chứng: Đọc code + `git show 31f8222` (sandbox chặn `node --test`).
2. **Phát hiện 2 (Thấp)** — Trộn lỗi validation đồng bộ vào state `error` trong `useEffect` gây 1 frame render cũ (`src/RoomsView.jsx:26-33, 98-110`).
   - Tự kiểm chứng: Đọc code & suy luận React lifecycle.
3. **Phát hiện 3 (Thấp)** — Mỗi lần gõ phím đều gọi `fetch` ngay lập tức và không dùng `AbortController` (`src/RoomsView.jsx:28-68`).
   - Tự kiểm chứng: Đọc code `src/RoomsView.jsx:28-68`.
4. **Phát hiện 4 (Thấp)** — Thông báo trạng thái rỗng luôn nói về "số người dự họp đã chọn" ngay cả khi không nhập bộ lọc (`src/RoomsView.jsx:106-108`).
   - Tự kiểm chứng: Đọc code `src/RoomsView.jsx:106-108`.
5. **Phát hiện 5 (Thấp)** — Chênh lệch nhẹ chiều cao (~4px) giữa `.date-pill` và `.capacity-filter` trên cùng hàng lọc (`src/styles.css:92-145`).
   - Tự kiểm chứng: Đọc code CSS và tính box-model.

**Các đường sai (negative paths) Lượt A ghi nhận đã kiểm tra (10 nhóm)**: số âm (`-1`, `-5`, `-0`), chữ & ký tự đặc biệt (`abc`, `8a`, `1e2`, `+8`, `8.5`, `--`), giá trị `0`, chuỗi rỗng/khoảng trắng, số nguyên quá lớn (`50`, `99999999999999999999`), khoảng trắng/số 0 đầu (`" 8 "`, `"08"`), query params bất thường (`?capacity=8`, `?minCapacity=&capacity=8`, `?minCapacity=8&minCapacity=abc` — *tự coi là hành vi ưu tiên bình thường, không xếp thành lỗi*), lỗi API 400/500 & JSON hỏng, race condition (`cancelled`), responsive điện thoại.
