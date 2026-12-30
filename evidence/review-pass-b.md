# Kết quả Review — Lượt B (hội thoại mới hoàn toàn)

- **Commit được review**: `31f822241a088d7e0943b0759a4148438cd6f2e6` (`31f8222`)
- **Thời gian bắt đầu**: `2026-12-30 10:24:59+07:00`
- **Thời gian kết thúc**: `2026-12-30 10:26:53+07:00`
- **Tổng thời gian**: **114 giây (1 phút 54 giây)**
- **Sửa file trong quá trình review**: Không (đã xác nhận bằng `git status`)

---

## Tóm tắt kết quả agent Lượt B trả về

1. **Phát hiện 1 (Trung bình)** — Thiếu hoàn toàn automated tests cho tính năng lọc theo sức chứa (`git show --stat 31f8222`; không có cập nhật trong `tests/booking.api.test.js` hay `tests/safety.api.test.js`).
   - Tự kiểm chứng: Chạy `git show --stat 31f8222` và đọc toàn bộ file test (sandbox chặn `node --test`).
2. **Phát hiện 2 (Thấp)** — Thông báo trạng thái rỗng (`rooms.length === 0`) không phân biệt trường hợp đang lọc và trường hợp không lọc (`src/RoomsView.jsx:108-110`).
   - Tự kiểm chứng: Đọc code & suy luận.
3. **Phát hiện 3 (Trung bình)** — Gọi API ngay trên từng phím bấm (không debounce, không `AbortController`) và ẩn toàn bộ danh sách phòng khi đang tải gây giật/nhấp nháy layout (`src/RoomsView.jsx:28-68, 106-112`).
   - Tự kiểm chứng: Đọc code & suy luận.
4. **Phát hiện 4 (Thấp)** — Xử lý tham số query fallback `minCapacity` / `capacity` khi `minCapacity` có mặt nhưng rỗng (`?minCapacity=&capacity=8`, `?minCapacity=&capacity=abc`) và trùng key (`?minCapacity=8&minCapacity=abc`) (`server/index.js:83-85`).
   - Tự kiểm chứng: Đọc code `server/index.js:83-94` & suy luận.
5. **Phát hiện 5 (Thấp)** — Cập nhật lỗi validation trong `useEffect` gây thêm 1 lượt re-render và 1 frame trạng thái cũ (`src/RoomsView.jsx:26-34`).
   - Tự kiểm chứng: Đọc code & suy luận.
6. **Phát hiện 6 (Thấp)** — Thiếu liên kết accessibility `aria-describedby` và style `:focus`/`:focus-visible` cho ô nhập lỗi khiến viền focus mặc định che mất viền đỏ báo lỗi (`src/RoomsView.jsx:82-104`, `src/styles.css:113-126`).
   - Tự kiểm chứng: Đọc code JSX & CSS.

**Các đường sai (negative paths) Lượt B ghi nhận đã kiểm tra (14 nhóm)**: số âm, `0`, chữ/ký tự đặc biệt, số thập phân, số vượt `MAX_SAFE_INTEGER`, chuỗi khoảng trắng/rỗng, số 0 đứng đầu, giá trị biên (`6`, `10`, `20`), số vượt mọi phòng (`21`, `100`), race condition, lỗi server/JSON hỏng/không phải mảng, SQL injection, query params bất thường (bắt được lỗi #4), CSS/responsive điện thoại (`<= 600px` và `320px`).
